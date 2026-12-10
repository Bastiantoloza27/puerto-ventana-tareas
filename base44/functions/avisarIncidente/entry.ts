import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Aviso interno al recibir un reporte. Lo llama la automatización "Aviso de nuevo incidente".
// Destinatarios: casilla de incidentes, área de Prevención de Riesgos, coordinadores y Jefatura.
// No notifica a ninguna autoridad externa.
const FIJOS = ['incidentes@pvsa.cl', 'prevencion.riesgos@pvsa.cl'];
const TIPOS = {
  cuasi: 'Cuasi accidente', stp: 'Accidente sin tiempo perdido', ctp: 'Accidente con tiempo perdido',
  grave: 'Accidente grave', fatal: 'Accidente fatal', trayecto: 'Accidente de trayecto',
  danio: 'Daño a la propiedad', ambiental: 'Incidente ambiental', falla: 'Falla operacional',
};

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const { incidente_id } = await req.json().catch(() => ({}));
    if (!incidente_id) return Response.json({ error: 'Falta el reporte' }, { status: 400 });

    const svc = base44.asServiceRole.entities;
    const r = await svc.ReporteIncidente.get(incidente_id).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!r || r.anulado) return Response.json({ ok: true, enviados: [] });

    const usuarios = await svc.User.list();
    const destinos = [...new Set([
      ...FIJOS,
      ...usuarios.filter((u) => u.coordinador || u.role === 'admin').map((u) => (u.email || '').toLowerCase()).filter(Boolean),
    ])].slice(0, 12);

    const variables = {
      folio: r.folio || '',
      tipo: TIPOS[r.tipo] || 'Incidente',
      fecha: r.fecha || '',
      hora: r.hora || '',
      lugar: r.lugar || '',
      descripcion: r.descripcion || '',
      reportante: r.reportante || '',
      alerta: r.alto_potencial ? 'Marcado como de alto potencial.' : '',
    };

    const enviados = [];
    for (const to of destinos) {
      const res = await base44.asServiceRole.integrations.Core.SendEmail({
        to, template_name: 'NuevoIncidente', variables, category: 'transactional',
      }).catch(() => null);
      if (res && res.success !== false) enviados.push(to);
    }
    return Response.json({ ok: true, enviados });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}