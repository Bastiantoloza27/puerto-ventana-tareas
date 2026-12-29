import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { txt, json, fechaOk, cargarRegistro, esPropio } from '../../shared/registros.ts';
import { cruzarConBase } from '../../shared/flota.ts';

// Edición de un checklist de camiones R-001-PEM ya registrado.
// Solo puede editar quien lo registró o la Jefatura. Folio, fecha, hora e inspector no cambian.
// Cada edición queda anotada (quién y cuándo) en el mismo registro.
const INVERSOS = ['Fugas de aire o líquidos', 'Sobre dimensión'];
const esHallazgo = (r: any) => (INVERSOS.includes(r.item) ? r.valor === 'si' : r.valor === 'no');
const SECCIONES_NA = ['Elementos de estiba', 'Estado de la carga'];
const ITEMS_NA = ['Baliza', 'Pértiga', 'Luz de pértiga buena'];
const admiteNa = (r: any) => SECCIONES_NA.includes(r.seccion) || (r.seccion === 'Luces de equipos y micas' && ITEMS_NA.includes(r.item));
const CAMPOS = [['buque', 'Buque / faena'], ['patente_camion', 'Patente camión'], ['empresa', 'Empresa de transporte'], ['origen', 'Origen'], ['destino', 'Destino'], ['conductor', 'Nombre conductor']];

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return json({ error: 'Debes iniciar sesión' }, 401);
    if (user.perfil === 'vigilante' && user.role !== 'admin') return json({ error: 'Tu perfil no tiene acceso a este módulo' }, 403);

    const body = await req.json().catch(() => ({}));
    const sr = base44.asServiceRole;
    const C = sr.entities.ChecklistCamion;
    const mail = String(user.email || '').toLowerCase();
    const jefatura = user.role === 'admin';

    const c = await cargarRegistro(C, body.id);
    if (!c) return json({ error: 'Checklist no encontrado' }, 404);
    if (!jefatura && !esPropio(c, 'inspector_email', mail)) return json({ error: 'Solo pueden editarlo quien lo registró y la Jefatura' }, 403);

    const d = body.datos || {};
    const datos: Record<string, any> = {};
    CAMPOS.forEach(([k]) => { datos[k] = txt(d[k], 200); });
    datos.patente_camion = datos.patente_camion.toUpperCase();
    datos.patente_rampla = txt(d.patente_rampla, 20).toUpperCase();
    datos.respuestas = (Array.isArray(d.respuestas) ? d.respuestas : []).slice(0, 80)
      .map((r: any) => ({ seccion: txt(r?.seccion, 80), item: txt(r?.item, 120), valor: r?.valor }))
      .map((r: any) => ({ ...r, valor: ['si', 'no'].includes(r.valor) || (r.valor === 'na' && admiteNa(r)) ? r.valor : '' }));
    datos.documentos = (Array.isArray(d.documentos) ? d.documentos : []).slice(0, 20)
      .map((x: any) => ({ item: txt(x?.item, 120), estado: ['vigente', 'vencido', 'na'].includes(x?.estado) ? x.estado : '', vencimiento: fechaOk(x?.vencimiento) }));
    datos.observaciones = txt(d.observaciones, 4000);
    datos.resultado = ['aprobado', 'rechazado'].includes(d.resultado) ? d.resultado : '';
    // Igual que al registrar: las fechas de la base de camiones y conductores mandan sobre lo marcado a mano.
    const base = await cruzarConBase(sr, datos, d.base || {}).catch((e: any) => { console.error('Cruce con la base no realizado:', e?.message); return null; });
    if (base?.documentos) datos.documentos = base.documentos;

    const falta = CAMPOS.filter(([k]) => !datos[k]).map(([, l]) => l);
    if (!datos.respuestas.length || datos.respuestas.some((r: any) => !r.valor)) falta.push('Ítems sin responder');
    if (datos.documentos.some((x: any) => !x.estado)) falta.push('Documentos sin estado');
    if (!datos.resultado) falta.push('Resultado (aprobado o rechazado)');
    if (falta.length) return json({ error: 'Faltan datos: ' + falta.join(', ') }, 400);

    datos.hallazgos = datos.respuestas.filter(esHallazgo).length + datos.documentos.filter((x: any) => x.estado === 'vencido').length;
    const ahora = new Date();
    const en = `${ahora.toLocaleDateString('en-CA', { timeZone: 'America/Santiago' })} ${ahora.toLocaleTimeString('es-CL', { timeZone: 'America/Santiago', hour: '2-digit', minute: '2-digit', hour12: false })}`;
    const ediciones = [...(Array.isArray(c.ediciones) ? c.ediciones : []), { por: txt(user.full_name || user.email, 200), email: mail, en, jefatura }].slice(-50);

    const item = await C.update(c.id, { ...datos, ediciones });
    return json({ item: { ...c, ...datos, ediciones, ...(item || {}) } });
  } catch (error) {
    return json({ error: error.message }, 500);
  }
}
