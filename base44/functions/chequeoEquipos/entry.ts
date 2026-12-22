import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { txt, json, no404, norm, fechaOk, num, cargarRegistro, esPropio, avisarArea } from '../../shared/registros.ts';

// Chequeo de Equipos de Emergencia: única puerta de entrada a las unidades y a sus chequeos.
// Inspector de Equipos ve y registra solo lo suyo; Coordinación y Jefatura supervisan todo.
const ESTADOS = ['ok', 'faltante', 'danado', 'revisar'];
// 'na' (No aplica) solo en unidades marcadas con permite_na; no es hallazgo ni exige cantidad presente.
const TURNOS = ['T1', 'T2', 'T3'];
const CAMPOS = [['fecha', 'Fecha'], ['hora', 'Hora'], ['turno', 'Turno'], ['responsable', 'Responsable'], ['kilometraje', 'Kilometraje'], ['firma_responsable', 'Firma del responsable']];


function resumen(items) {
  const r = { total: items.length, ok: 0, faltante: 0, danado: 0, revisar: 0, na: 0, sin_chequear: 0, incompletos: 0 };
  items.forEach((i) => {
    if (!i.estado) r.sin_chequear += 1;
    else r[i.estado] += 1;
    if (i.estado !== 'na' && i.presente != null && i.presente < i.requerida) r.incompletos += 1;
  });
  return r;
}

function faltantes(f) {
  const out = CAMPOS.filter(([k]) => !String(f[k] ?? '').trim()).map(([, l]) => l);
  if (f.items.some((i) => !i.estado)) out.push('Materiales sin estado');
  if (f.items.some((i) => i.estado !== 'na' && i.presente == null)) out.push('Materiales sin cantidad presente');
  if (f.items.some((i) => i.estado === 'ok' && i.presente < i.requerida)) out.push('Materiales marcados OK con cantidad incompleta');
  return out;
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return json({ error: 'Debes iniciar sesión' }, 401);
    // La cuenta compartida de vigilantes solo registra sus tareas de turno.
    if (user.perfil === 'vigilante' && user.role !== 'admin') return json({ error: 'Tu perfil no tiene acceso a este módulo' }, 403);
    // Abierto a todo el personal: unidades de emergencia y checklist de camiones.
    const panel = user.role === 'admin' || !!user.coordinador;

    const body = await req.json().catch(() => ({}));
    const accion = txt(body.accion, 30);
    const sr = base44.asServiceRole;
    const C = sr.entities.ChequeoEquipo;
    const mail = String(user.email || '').toLowerCase();
    const propio = (c) => esPropio(c, 'inspector_email', mail);
    const cargar = () => cargarRegistro(C, body.id);

    if (accion === 'unidades') {
      const { items } = await sr.entities.UnidadEmergencia.filter({ activa: true }, { sort: 'orden', limit: 50 });
      return json({ items: items.map((u) => ({ id: u.id, nombre: u.nombre, tipo: u.tipo, permite_na: !!u.permite_na, items: u.items || [] })) });
    }

    if (accion === 'listar') {
      const q = {};
      if (!panel || body.solo_mias) q.inspector_email = mail;
      const desde = fechaOk(body.desde), hasta = fechaOk(body.hasta);
      if (desde || hasta) q.fecha = { ...(desde ? { $gte: desde } : {}), ...(hasta ? { $lte: hasta } : {}) };
      if (['borrador', 'finalizada'].includes(body.estado)) q.estado = body.estado;
      if (txt(body.unidad_id, 60)) q.unidad_id = txt(body.unidad_id, 60);
      const { items } = await C.filter(q, { sort: '-created_date', limit: 500 });
      const has = (v, t) => !t || norm(v).includes(norm(t));
      const fil = items.filter((c) => has(c.inspector, body.inspector) && has(c.unidad, body.unidad)
        && (!body.con_hallazgos || ((c.resumen?.faltante || 0) + (c.resumen?.danado || 0) + (c.resumen?.revisar || 0)) > 0));
      return json({ items: fil, panel });
    }

    if (accion === 'obtener') {
      const c = await cargar();
      if (!c) return json({ error: 'Chequeo no encontrado' }, 404);
      if (!panel && !propio(c)) return json({ error: 'No tienes acceso a este chequeo' }, 403);
      return json({ item: c });
    }

    if (accion === 'guardar') {
      const d = body.datos || {};
      const previo = await cargar();
      if (body.id && !previo) return json({ error: 'Chequeo no encontrado' }, 404);
      if (previo && !(propio(previo) || user.role === 'admin')) return json({ error: 'Solo quien registró el chequeo puede editarlo' }, 403);
      if (previo?.estado === 'finalizada') return json({ error: 'El chequeo ya está finalizado' }, 409);
      const unidad = await sr.entities.UnidadEmergencia.get(txt(d.unidad_id || previo?.unidad_id, 60)).catch(no404);
      if (!unidad || !unidad.activa) return json({ error: 'Unidad no disponible' }, 400);
      const entrada = Array.isArray(d.items) ? d.items : [];
      const validos = unidad.permite_na ? [...ESTADOS, 'na'] : ESTADOS;
      const items = (unidad.items || []).map((u, i) => {
        const x = entrada.find((e) => e && e.material === u.material && e.ubicacion === u.ubicacion) || entrada[i] || {};
        return {
          ubicacion: u.ubicacion, material: u.material, requerida: u.requerida,
          presente: x.presente === '' || x.presente == null ? null : num(x.presente),
          estado: validos.includes(x.estado) ? x.estado : '',
          obs: txt(x.obs, 500),
        };
      });
      const datos = {
        unidad_id: unidad.id, unidad: unidad.nombre, permite_na: !!unidad.permite_na,
        fecha: fechaOk(d.fecha), hora: txt(d.hora, 5),
        turno: TURNOS.includes(d.turno) ? d.turno : '',
        responsable: txt(d.responsable, 200),
        kilometraje: d.kilometraje === '' || d.kilometraje == null ? null : num(d.kilometraje),
        items, resumen: resumen(items),
        observaciones: txt(d.observaciones, 4000),
        firma_responsable: txt(d.firma_responsable, 200),
        visto_bueno: txt(d.visto_bueno, 200),
        evidencias: (Array.isArray(d.evidencias) ? d.evidencias : []).slice(0, 30)
          .map((e) => ({ name: txt(e?.name, 200), uri: txt(e?.uri, 500), is_img: !!e?.is_img, nota: txt(e?.nota, 300) }))
          .filter((e) => e.uri),
      };
      if (!datos.fecha) return json({ error: 'Indica la fecha del chequeo' }, 400);
      if (body.finalizar) {
        const falta = faltantes(datos);
        if (falta.length) return json({ error: 'Faltan datos: ' + falta.join(', ') }, 400);
        datos.estado = 'finalizada';
        datos.finalizada_en = new Date().toISOString();
      }
      const item = previo
        ? await C.update(previo.id, datos)
        : await C.create({
          ...datos,
          estado: datos.estado || 'borrador',
          folio: 'CHQ-' + datos.fecha.replace(/-/g, '') + '-' + crypto.randomUUID().slice(0, 4).toUpperCase(),
          inspector: txt(user.full_name || user.email, 200),
          inspector_email: mail,
        });
      const reg = { ...previo, ...item };
      if (body.finalizar) {
        const r = reg.resumen || {};
        await avisarArea(sr, 'ChequeoRegistrado', {
          folio: reg.folio || '', unidad: reg.unidad || '', fecha: reg.fecha || '', hora: reg.hora || '', turno: reg.turno || '',
          responsable: reg.responsable || '', inspector: reg.inspector || '',
          total: String(r.total || 0), ok: String(r.ok || 0), faltante: String(r.faltante || 0), danado: String(r.danado || 0), revisar: String(r.revisar || 0),
          observaciones: reg.observaciones || 'Sin observaciones',
        });
      }
      return json({ item: reg });
    }

    if (accion === 'eliminar') {
      const c = await cargar();
      if (!c) return json({ error: 'Chequeo no encontrado' }, 404);
      if (!(propio(c) || user.role === 'admin') || c.estado !== 'borrador') return json({ error: 'Solo se pueden eliminar borradores propios' }, 403);
      await C.delete(c.id);
      return json({ ok: true });
    }

    if (accion === 'firmar') {
      const c = await cargar();
      if (!c) return json({ error: 'Chequeo no encontrado' }, 404);
      if (!panel && !propio(c)) return json({ error: 'No tienes acceso a estas evidencias' }, 403);
      const propias = new Set((c.evidencias || []).map((e) => e.uri));
      const uris = (Array.isArray(body.uris) ? body.uris : []).slice(0, 30).filter((u) => propias.has(u));
      const urls = {};
      for (let i = 0; i < uris.length; i += 6) {
        const lote = uris.slice(i, i + 6);
        const res = await Promise.allSettled(lote.map((file_uri) => sr.integrations.Core.CreateFileSignedUrl({ file_uri, expires_in: 600 })));
        res.forEach((r, j) => { if (r.status === 'fulfilled') urls[lote[j]] = r.value.signed_url; });
      }
      return json({ urls });
    }

    return json({ error: 'Acción no válida' }, 400);
  } catch (error) {
    return json({ error: error.message }, 500);
  }
}