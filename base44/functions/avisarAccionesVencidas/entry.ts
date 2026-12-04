import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Aviso diario de acciones correctivas vencidas: a cada fiscalizador las suyas y a Coordinación/Jefatura todas.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Debes iniciar sesión' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Solo administradores' }, { status: 403 });

    const hoy = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Santiago' });
    const fecha = (d) => (d ? d.split('-').reverse().join('-') : '—');
    const { items } = await base44.asServiceRole.entities.Fiscalizacion.filter(
      { estado: 'finalizada', acciones_pendientes: { $gt: 0 }, eliminada: { $ne: true } }, { sort: 'fecha', limit: 500 });
    const vencidas = items.flatMap((f) => (f.acciones || [])
      .filter((a) => a.estado !== 'cumplida' && a.plazo && a.plazo < hoy)
      .map((a) => ({ email: String(f.fiscalizador_email || '').toLowerCase(), linea: `• ${f.empresa || 'Contratista'} (${f.folio}): ${a.accion} · Responsable: ${a.responsable || '—'} · Plazo ${fecha(a.plazo)}` })));
    if (!vencidas.length) return Response.json({ enviados: 0, vencidas: 0 });

    const usuarios = await base44.asServiceRole.entities.User.list();
    const nombres = Object.fromEntries(usuarios.map((u) => [String(u.email || '').toLowerCase(), u.full_name || u.email]));
    const envios = {};
    vencidas.forEach((v) => { if (nombres[v.email]) (envios[v.email] ||= []).push(v.linea); });
    usuarios.filter((u) => u.coordinador || u.perfil === 'jefatura')
      .forEach((u) => { envios[String(u.email).toLowerCase()] = vencidas.map((v) => v.linea); });

    const lista = Object.entries(envios);
    let enviados = 0;
    for (let i = 0; i < lista.length; i += 6) {
      const res = await Promise.allSettled(lista.slice(i, i + 6).map(([to, lineas]) => base44.asServiceRole.integrations.Core.SendEmail({
        to, template_name: 'AccionesVencidas', category: 'transactional',
        variables: { nombre: nombres[to] || to, total: String(lineas.length), listado: lineas.join('\n') },
      })));
      enviados += res.filter((r) => r.status === 'fulfilled' && r.value?.success !== false).length;
    }
    return Response.json({ enviados, vencidas: vencidas.length });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}