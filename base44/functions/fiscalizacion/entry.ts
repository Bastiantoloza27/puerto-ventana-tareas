import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { txt, json, norm, fechaOk, cargarRegistro, esPropio, avisarArea } from '../../shared/registros.ts';

// Fiscalización de Contratistas (R2-D-004-PR): única puerta de entrada a los registros y sus fotos.
// Asesores ven y editan solo lo suyo; Coordinación y Jefatura ven todo y hacen seguimiento.
const DOCS = ['Permiso de trabajo Digital', 'Procedimiento de trabajo seguro en terreno', 'Charla de 5 minutos', 'Análisis seguro Trabajo EECC', 'Permiso Trabajo en caliente', 'Check List trabajo en altura', 'Check List Equipo', 'Otro'];
const CONDS = ['Uso de EPP Básico', 'Uso de EPP Específico', 'Orden y Limpieza', 'Señalización', 'Delimitación del área', 'Herramientas y Equipos codificados', 'Herramientas y equipos en buen estado', 'Extintor PQS', 'Riesgos Críticos Controlados'];
const OPC_DOC = ['cumple', 'no_cumple', 'na'];
const OPC_COND = ['adecuado', 'deficiente'];
const TEXTOS = ['trabajo', 'empresa', 'lugar', 'permiso_trabajo', 'ito', 'supervisor', 'apr'];
const OBLIG = [['fecha', 'Fecha'], ['hora', 'Hora'], ['trabajo', 'Trabajo'], ['empresa', 'Empresa Contratista'], ['lugar', 'Lugar / Faena'], ['permiso_trabajo', 'N° Permiso Trabajo'], ['ito', 'Nombre ITO PVSA'], ['supervisor', 'Nombre Supervisor'], ['apr', 'Nombre APR'], ['resultado', 'Resultado'], ['equipo', 'Equipo Fiscalizador']];
// Secciones del formato, para describir qué cambió en cada edición.
const SECC = [['1. Datos generales', ['fecha', 'hora', 'trabajo', 'empresa', 'lugar', 'permiso_trabajo']], ['2. Representantes', ['ito', 'supervisor', 'apr']], ['3. Personal en terreno', ['trabajadores', 'personal']], ['4. Revisión documental', ['documental']], ['5. Condiciones de seguridad', ['condiciones']], ['6. Otros hallazgos y fotos', ['otros_hallazgos', 'evidencias']], ['7. Acciones correctivas', ['acciones']], ['8. Cierre', ['resultado']], ['9. Equipo fiscalizador', ['equipo']]];

function tabla(lista, items, opciones) {
  const entrada = Array.isArray(lista) ? lista : [];
  return items.map((item) => {
    const x = entrada.find((e) => e?.item === item) || {};
    const fila = { item, resultado: opciones.includes(x.resultado) ? x.resultado : '', obs: txt(x.obs, 1000) };
    return item === 'Otro' ? { ...fila, detalle: txt(x.detalle, 200) } : fila;
  });
}

const archivos = (lista, max) => (Array.isArray(lista) ? lista : []).slice(0, max)
  .map((e) => ({ name: txt(e?.name, 200), uri: txt(e?.uri, 500), is_img: !!e?.is_img, nota: txt(e?.nota, 500) }))
  .filter((e) => e.uri);

function limpiar(d, previas) {
  const out = { fecha: fechaOk(d.fecha), hora: txt(d.hora, 5) };
  TEXTOS.forEach((k) => { out[k] = txt(d[k], 300); });
  const n = parseInt(d.trabajadores, 10);
  out.trabajadores = Number.isFinite(n) && n >= 0 ? Math.min(n, 9999) : null;
  out.personal = (Array.isArray(d.personal) ? d.personal : []).slice(0, 300)
    .map((p) => ({ nombre: txt(p?.nombre, 200), rut: txt(p?.rut, 20), cargo: txt(p?.cargo, 120) }))
    .filter((p) => p.nombre || p.rut || p.cargo);
  out.documental = tabla(d.documental, DOCS, OPC_DOC);
  out.condiciones = tabla(d.condiciones, CONDS, OPC_COND);
  out.otros_hallazgos = txt(d.otros_hallazgos, 6000);
  out.resultado = txt(d.resultado, 3000);
  out.equipo = txt(d.equipo, 2000);
  const prev = Object.fromEntries((previas || []).map((a) => [a.id, a]));
  out.acciones = (Array.isArray(d.acciones) ? d.acciones : []).slice(0, 50)
    .map((a) => ({ id: txt(a?.id, 60) || crypto.randomUUID(), accion: txt(a?.accion, 1500), responsable: txt(a?.responsable, 200), plazo: fechaOk(a?.plazo) }))
    .filter((a) => a.accion || a.responsable || a.plazo)
    .map((a) => {
      const p = prev[a.id] || {};
      return { ...a, estado: p.estado === 'cumplida' ? 'cumplida' : 'pendiente', cerrada_fecha: p.cerrada_fecha || '', cerrada_por: p.cerrada_por || '', cierre_obs: p.cierre_obs || '', cierre_evidencias: p.cierre_evidencias || [] };
    });
  out.evidencias = archivos(d.evidencias, 40);
  return out;
}

function faltantes(f) {
  const out = OBLIG.filter(([k]) => !f[k]).map(([, l]) => l);
  if (f.trabajadores == null) out.push('N° de Trabajadores');
  if (f.documental.some((x) => !x.resultado)) out.push('Revisión documental incompleta');
  const otro = f.documental.find((x) => x.item === 'Otro');
  if (otro && ['cumple', 'no_cumple'].includes(otro.resultado) && !otro.detalle) out.push('Indica cuál es el documento "Otro"');
  if (f.condiciones.some((x) => !x.resultado)) out.push('Condiciones de seguridad incompletas');
  if (f.acciones.some((a) => !a.accion || !a.responsable || !a.plazo)) out.push('Acciones correctivas sin responsable o plazo');
  return out;
}

const pendientes = (acciones) => (acciones || []).filter((a) => a.estado !== 'cumplida').length;
// Los vacíos se ignoran: la base guarda campos ausentes como null.
const firma = (v) => JSON.stringify(v ?? '', (_, x) => (x === null || x === '' ? undefined : x));
const cambios = (previo, datos) => SECC.filter(([, ks]) => ks.some((k) => firma(previo[k]) !== firma(datos[k]))).map(([l]) => l);

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return json({ error: 'Debes iniciar sesión' }, 401);
    const admin = user.role === 'admin';
    const panel = admin || !!user.coordinador || user.perfil === 'jefatura';
    if (!panel && user.perfil !== 'asesor') return json({ error: 'Sin acceso a este módulo' }, 403);
    const body = await req.json().catch(() => ({}));
    const accion = txt(body.accion, 30);
    const F = base44.asServiceRole.entities.Fiscalizacion;
    const mail = String(user.email || '').toLowerCase();
    const nombre = txt(user.full_name || user.email, 200);
    const propio = (f) => esPropio(f, 'fiscalizador_email', mail);
    const cargar = async () => {
      const f = await cargarRegistro(F, body.id);
      return f && !f.eliminada ? f : null;
    };
    const anotar = (f, accionLog, detalle = '') => [...(f?.historial || []), { fecha: new Date().toISOString(), usuario: nombre, email: mail, accion: accionLog, detalle: txt(detalle, 600) }].slice(-300);

    if (accion === 'listar') {
      const q = { eliminada: { $ne: true } };
      if (!panel || body.solo_mias) q.fiscalizador_email = mail;
      const desde = fechaOk(body.desde), hasta = fechaOk(body.hasta);
      if (desde || hasta) q.fecha = { ...(desde ? { $gte: desde } : {}), ...(hasta ? { $lte: hasta } : {}) };
      if (['borrador', 'finalizada'].includes(body.estado)) q.estado = body.estado;
      if (body.pendientes) { q.estado = 'finalizada'; q.acciones_pendientes = { $gt: 0 }; }
      const { items } = await F.filter(q, { sort: '-fecha', limit: 500 });
      const has = (v, t) => !t || norm(v).includes(norm(t));
      const fil = items.filter((f) => has(f.empresa, body.empresa) && has(f.resultado, body.resultado)
        && (has(f.fiscalizador, body.fiscalizador) || has(f.fiscalizador_email, body.fiscalizador) || has(f.equipo, body.fiscalizador)));
      return json({ items: fil, panel });
    }

    if (accion === 'obtener') {
      const f = await cargar();
      if (!f) return json({ error: 'Fiscalización no encontrada' }, 404);
      if (!panel && !propio(f)) return json({ error: 'No tienes acceso a esta fiscalización' }, 403);
      return json({ item: f });
    }

    if (accion === 'guardar') {
      const previo = await cargar();
      if (body.id && !previo) return json({ error: 'Fiscalización no encontrada' }, 404);
      if (previo && !(propio(previo) || admin)) return json({ error: 'Solo quien la registró puede editarla' }, 403);
      if (previo?.estado === 'finalizada') return json({ error: 'La fiscalización ya está finalizada' }, 409);
      const datos = limpiar(body.datos || {}, previo?.acciones);
      if (!datos.fecha) return json({ error: 'Indica la fecha de la fiscalización' }, 400);
      if (body.finalizar) {
        const falta = faltantes(datos);
        if (falta.length) return json({ error: 'Faltan datos: ' + falta.join(', ') }, 400);
        datos.estado = 'finalizada';
        datos.finalizada_en = new Date().toISOString();
      }
      datos.acciones_pendientes = pendientes(datos.acciones);
      const secciones = previo ? cambios(previo, datos) : [];
      let historial = previo ? previo.historial : [];
      if (!previo) historial = anotar(null, 'Creación', 'Fiscalización registrada como borrador');
      else if (secciones.length) historial = anotar(previo, 'Edición del borrador', 'Secciones modificadas: ' + secciones.join(', '));
      if (body.finalizar) historial = anotar({ historial }, 'Finalización', `${datos.acciones.length} acción(es) correctiva(s), ${datos.acciones_pendientes} pendiente(s)`);
      datos.historial = historial;
      const item = previo
        ? await F.update(previo.id, datos)
        : await F.create({
          ...datos,
          estado: datos.estado || 'borrador',
          folio: 'FIS-' + datos.fecha.replace(/-/g, '') + '-' + crypto.randomUUID().slice(0, 4).toUpperCase(),
          fiscalizador: nombre,
          fiscalizador_email: mail,
        });
      const reg = { ...previo, ...item };
      if (body.finalizar) await avisarArea(base44.asServiceRole, 'FiscalizacionRegistrada', {
        folio: reg.folio || '', fecha: reg.fecha || '', hora: reg.hora || '', empresa: reg.empresa || '', lugar: reg.lugar || '',
        trabajo: reg.trabajo || '', fiscalizador: reg.fiscalizador || '', resultado: reg.resultado || '',
        acciones: String((reg.acciones || []).length), pendientes: String(reg.acciones_pendientes || 0),
      });
      return json({ item: reg });
    }

    if (accion === 'eliminar') {
      const f = await cargar();
      if (!f) return json({ error: 'Fiscalización no encontrada' }, 404);
      if (!(propio(f) || admin) || f.estado !== 'borrador') return json({ error: 'Solo se pueden eliminar borradores propios' }, 403);
      await F.update(f.id, { eliminada: true, historial: anotar(f, 'Eliminación del borrador', txt(body.motivo, 300)) });
      return json({ ok: true });
    }

    if (accion === 'seguimiento') {
      const f = await cargar();
      if (!f) return json({ error: 'Fiscalización no encontrada' }, 404);
      if (!panel && !propio(f)) return json({ error: 'No tienes acceso a esta fiscalización' }, 403);
      if (f.estado !== 'finalizada') return json({ error: 'El seguimiento se registra en fiscalizaciones finalizadas' }, 409);
      const cumplida = body.estado === 'cumplida';
      const accion_id = txt(body.accion_id, 60);
      const obs = txt(body.obs, 1500);
      const actual = (f.acciones || []).find((a) => a.id === accion_id);
      if (!actual) return json({ error: 'Acción no encontrada' }, 404);
      if (obs.length < 3) return json({ error: cumplida ? 'Describe cómo se cumplió la acción' : 'Indica el motivo de la reapertura' }, 400);
      const evid = cumplida ? archivos(body.evidencias, 10).map(({ name, uri, is_img }) => ({ name, uri, is_img })) : [];
      const acciones = f.acciones.map((a) => (a.id !== accion_id ? a : {
        ...a, estado: cumplida ? 'cumplida' : 'pendiente',
        cerrada_fecha: cumplida ? new Date().toLocaleDateString('en-CA', { timeZone: 'America/Santiago' }) : '',
        cerrada_por: cumplida ? nombre : '',
        cierre_obs: cumplida ? obs : '',
        cierre_evidencias: evid,
      }));
      const etiqueta = txt(actual.accion, 80);
      const detalle = cumplida
        ? `«${etiqueta}» · ${obs}${evid.length ? ` · ${evid.length} evidencia(s)` : ''}`
        : `«${etiqueta}» · Motivo: ${obs}${actual.cierre_obs ? ` · Cierre anterior (${actual.cerrada_por}, ${actual.cerrada_fecha}): ${actual.cierre_obs}` : ''}`;
      const item = await F.update(f.id, { acciones, acciones_pendientes: pendientes(acciones), historial: anotar(f, cumplida ? 'Acción cumplida' : 'Acción reabierta', detalle) });
      return json({ item: { ...f, ...item } });
    }

    if (accion === 'firmar') {
      const f = await cargar();
      if (!f) return json({ error: 'Fiscalización no encontrada' }, 404);
      if (!panel && !propio(f)) return json({ error: 'No tienes acceso a estas evidencias' }, 403);
      const propias = new Set([...(f.evidencias || []), ...(f.acciones || []).flatMap((a) => a.cierre_evidencias || [])].map((e) => e.uri));
      const uris = (Array.isArray(body.uris) ? body.uris : []).slice(0, 40).filter((u) => propias.has(u));
      const urls = {};
      for (let i = 0; i < uris.length; i += 6) {
        const lote = uris.slice(i, i + 6);
        const res = await Promise.allSettled(lote.map((file_uri) => base44.asServiceRole.integrations.Core.CreateFileSignedUrl({ file_uri, expires_in: 600 })));
        res.forEach((r, j) => { if (r.status === 'fulfilled') urls[lote[j]] = r.value.signed_url; });
      }
      return json({ urls });
    }

    return json({ error: 'Acción no válida' }, 400);
  } catch (error) {
    return json({ error: error.message }, 500);
  }
}