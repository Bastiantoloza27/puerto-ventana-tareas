import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { waitUntil } from 'base44:runtime';
import { txt, json, no404, fechaOk } from '../../shared/registros.ts';

// Reporte de Condiciones: registro de hallazgos en terreno con fotografías, ficha por correo y seguimiento hasta el cierre.
// Lo usa todo el Equipo de Prevención (Jefatura, coordinadores y asesores); vigilantes e inspectores no tienen acceso.
// Todos reciben la ficha como destinatarios directos, al mismo tiempo (sin copia).
const DESTINOS = ['luis.fuentes@pvsa.cl', 'hector.campos@pvsa.cl', 'sebastian.garrido@pvsa.cl', 'isabel.vicente@pvsa.cl', 'marco.andrades@pvsa.cl', 'jorge.concha@pvsa.cl', 'prevencion.riesgos@pvsa.cl'];
const TZ = 'America/Santiago';
const ETIQ = { abierto: 'Abierto', en_proceso: 'En proceso', cerrado: 'Cerrado' };
const fotosDe = (v) => (Array.isArray(v) ? v : []).slice(0, 3)
  .map((f) => ({ name: txt(f?.name, 200), uri: txt(f?.uri, 500), is_img: true })).filter((f) => f.uri);

async function enviarFicha(sr, H, r) {
  const variables = {
    id: r.id, folio: r.folio, fecha: r.fecha.split('-').reverse().join('-'), hora: r.hora, reportante: r.reportante,
    sector: r.sector, lugar: r.lugar, descripcion: r.descripcion, responsable: r.responsable || 'Por definir',
    plazo: r.plazo ? r.plazo.split('-').reverse().join('-') : 'Por definir', fotos: String(r.fotos.length),
    destinatarios: DESTINOS.join('; '),
  };
  const attachments = r.fotos.map((f, i) => ({ filename: `${r.folio}-foto-${i + 1}.${(f.name.split('.').pop() || 'jpg').toLowerCase()}`, file_url: f.uri }));
  const enviar = async (to) => {
    const base = { to, template_name: 'FichaHallazgo', variables, category: 'transactional' };
    let res = await sr.integrations.Core.SendEmail({ ...base, attachments }).catch((e) => ({ success: false, message: e?.message }));
    // Si las fotos superan el tamaño permitido, la ficha sale igual sin adjuntos (las fotos quedan en la plataforma).
    if (res?.success === false) res = await sr.integrations.Core.SendEmail(base).catch((e) => ({ success: false, message: e?.message }));
    if (res?.success === false) console.error(`Ficha no enviada a ${to}:`, res.reason || res.message);
    return res?.success !== false;
  };
  const resultados = await Promise.allSettled(DESTINOS.map(enviar));
  await H.update(r.id, { correo_enviados: resultados.filter((x) => x.status === 'fulfilled' && x.value).length });
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return json({ error: 'Debes iniciar sesión' }, 401);
    const equipo = user.role === 'admin' || !!user.coordinador || !['vigilante', 'inspector'].includes(user.perfil);
    if (!equipo) return json({ error: 'Sin acceso al Reporte de Condiciones' }, 403);

    const body = await req.json().catch(() => ({}));
    const sr = base44.asServiceRole;
    const H = sr.entities.ReporteCondicion;
    const mail = String(user.email || '').toLowerCase();
    const autor = txt(user.full_name || user.email, 200);
    const paso = (accion, detalle = '') => ({ fecha: new Date().toISOString(), usuario: autor, email: mail, accion, detalle: txt(detalle, 1000) });

    if (body.accion === 'lista') {
      const q = body.filtro === 'cerrados' ? { estado: 'cerrado' } : body.filtro === 'mios' ? { reportante_email: mail } : { estado: { $ne: 'cerrado' } };
      const { items } = await H.filter(q, { sort: '-created_date', limit: 200 });
      return json({ items });
    }

    if (body.accion === 'crear') {
      const d = body.datos || {};
      const datos = { sector: txt(d.sector, 120), lugar: txt(d.lugar, 200), descripcion: txt(d.descripcion, 4000), responsable: txt(d.responsable, 200), plazo: fechaOk(d.plazo), fotos: fotosDe(d.fotos) };
      const falta = [['sector', 'sector o área'], ['lugar', 'lugar específico'], ['descripcion', 'descripción']].filter(([k]) => !datos[k]).map(([, l]) => l);
      if (datos.fotos.length < 2) falta.push('al menos 2 fotografías');
      if (falta.length) return json({ error: 'Falta completar: ' + falta.join(', ') }, 400);
      const ahora = new Date();
      const fecha = ahora.toLocaleDateString('en-CA', { timeZone: TZ });
      const hora = ahora.toLocaleTimeString('es-CL', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false });
      const r = await H.create({
        ...datos, fecha, hora, estado: 'abierto', reportante: autor, reportante_email: mail, correo_enviados: 0,
        folio: 'HAL-' + fecha.replace(/-/g, '') + '-' + crypto.randomUUID().slice(0, 4).toUpperCase(),
        historial: [paso('Hallazgo reportado', `${datos.sector} · ${datos.lugar}`)],
      });
      waitUntil(enviarFicha(sr, H, r));
      return json({ ok: true, id: r.id, folio: r.folio });
    }

    const r = await H.get(txt(body.id, 60)).catch(no404);
    if (!r) return json({ error: 'Reporte no encontrado' }, 404);
    if (body.accion === 'obtener') return json({ item: r });
    if (r.estado === 'cerrado') return json({ error: 'El hallazgo está cerrado' }, 409);

    if (body.accion === 'seguimiento') {
      const nuevo = { estado: body.estado === 'en_proceso' ? 'en_proceso' : 'abierto', responsable: txt(body.responsable, 200), plazo: fechaOk(body.plazo) };
      const comentario = txt(body.comentario, 2000);
      const pasos = [];
      if (nuevo.estado !== r.estado) pasos.push(paso('Estado de avance', `${ETIQ[r.estado] || r.estado} → ${ETIQ[nuevo.estado]}`));
      if (nuevo.responsable !== (r.responsable || '')) pasos.push(paso('Responsable', nuevo.responsable || 'Sin responsable'));
      if (nuevo.plazo !== (r.plazo || '')) pasos.push(paso('Plazo', nuevo.plazo ? nuevo.plazo.split('-').reverse().join('-') : 'Sin plazo'));
      if (comentario) pasos.push(paso('Comentario', comentario));
      if (!pasos.length) return json({ ok: true, sin_cambios: true });
      await H.update(r.id, { ...nuevo, historial: [...(r.historial || []), ...pasos] });
      return json({ ok: true });
    }

    if (body.accion === 'cerrar') {
      // Cierre administrativo: quien cierra verificó el terreno y adjunta la evidencia del levantamiento.
      const obs = txt(body.obs, 2000);
      const cierre_evidencias = fotosDe(body.evidencias);
      if (!body.verificado) return json({ error: 'Confirma que verificaste en terreno que la condición fue levantada' }, 400);
      if (!cierre_evidencias.length) return json({ error: 'Adjunta al menos una fotografía del levantamiento' }, 400);
      await H.update(r.id, {
        estado: 'cerrado', cerrado_en: new Date().toISOString(), cerrado_por: autor, cierre_obs: obs, cierre_evidencias,
        historial: [...(r.historial || []), paso('Hallazgo cerrado tras verificación en terreno', `${obs || 'Condición levantada'} · ${cierre_evidencias.length} foto(s) de evidencia`)],
      });
      return json({ ok: true });
    }

    return json({ error: 'Acción no válida' }, 400);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}