import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Crea el reporte en el servidor: folio único, clave de envío para evitar duplicados y datos acotados.
const TIPOS = ['cuasi', 'stp', 'ctp', 'grave', 'fatal', 'trayecto', 'danio', 'ambiental', 'falla'];
const txt = (v, n) => String(v ?? '').slice(0, n);

function fechaLocal(d) {
  return d.toLocaleDateString('en-CA', { timeZone: 'America/Santiago' });
}
function horaLocal(d) {
  return d.toLocaleTimeString('en-GB', { timeZone: 'America/Santiago', hour: '2-digit', minute: '2-digit' });
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Debes iniciar sesión' }, { status: 401 });
    const admin = user.role === 'admin';
    if (!admin && user.perfil !== 'asesor' && !user.coordinador) {
      return Response.json({ error: 'Tu perfil no puede reportar incidentes' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const clave = txt(body.idempotencia, 80).trim();
    if (!clave) return Response.json({ error: 'Falta la clave del reporte' }, { status: 400 });

    // Si el envío se reintentó, devuelve el reporte que ya existe en vez de crear otro.
    const previo = (await base44.entities.ReporteIncidente.filter({ idempotencia: clave }, { limit: 1 })).items[0];
    if (previo) return Response.json({ ok: true, id: previo.id, folio: previo.folio, repetido: true });

    if (!TIPOS.includes(body.tipo)) return Response.json({ error: 'Falta clasificar el incidente' }, { status: 400 });
    for (const k of ['fecha', 'hora', 'lugar', 'descripcion']) {
      if (!txt(body[k], 4000).trim()) return Response.json({ error: 'Faltan datos del reporte' }, { status: 400 });
    }

    const ahora = new Date();
    const f = fechaLocal(ahora);
    const h = horaLocal(ahora);
    const autor = txt(user.full_name || user.email, 200);
    // Folio emitido por el servidor: la fecha del evento más un sufijo aleatorio irrepetible.
    const folio = 'INC-' + f.replace(/-/g, '') + '-' + crypto.randomUUID().replace(/-/g, '').slice(0, 6).toUpperCase();

    const rec = await base44.entities.ReporteIncidente.create({
      folio,
      fecha: txt(body.fecha, 10),
      hora: txt(body.hora, 5),
      turno: txt(body.turno, 4),
      lugar: txt(body.lugar, 200),
      proceso: txt(body.proceso, 200),
      descripcion: txt(body.descripcion, 4000),
      tipo: body.tipo,
      alto_potencial: !!body.alto_potencial,
      jurisdiccion_maritima: !!body.jurisdiccion_maritima,
      criterios_grave: (Array.isArray(body.criterios_grave) ? body.criterios_grave : []).slice(0, 10).map((c) => txt(c, 40)),
      afectados_tipo: txt(body.afectados_tipo, 20),
      empresa: txt(body.empresa, 200),
      supervisor: txt(body.supervisor, 200),
      involucrados: txt(body.involucrados, 500),
      atencion_medica: txt(body.atencion_medica, 30),
      acciones_inmediatas: txt(body.acciones_inmediatas, 4000),
      evidencias: (Array.isArray(body.evidencias) ? body.evidencias : []).slice(0, 30)
        .map((e) => ({ name: txt(e?.name, 200), uri: txt(e?.uri, 500), is_img: !!e?.is_img })),
      reportante: autor,
      reportante_email: (user.email || '').toLowerCase(),
      idempotencia: clave,
      anulado: false,
      estado: 'recibido',
      seguimiento: [{ fecha: f, hora: h, texto: 'Reporte enviado', autor, estado: 'recibido' }],
    });

    return Response.json({ ok: true, id: rec.id, folio });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}