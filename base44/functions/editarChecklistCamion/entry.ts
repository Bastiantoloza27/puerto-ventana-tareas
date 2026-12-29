import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { txt, json, fechaOk, cargarRegistro, esPropio } from '../../shared/registros.ts';
import { cruzarConBase } from '../../shared/flota.ts';

// Edición de un checklist de camiones R-001-PEM ya registrado.
// Edita solo quien lo registró o la Jefatura. Folio, fecha, hora e inspector no cambian.
// Cada edición queda en EdicionChecklistCamion: quién, cuándo y qué cambió.
const INVERSOS = ['Fugas de aire o líquidos', 'Sobre dimensión'];
const esHallazgo = (r: any) => (INVERSOS.includes(r.item) ? r.valor === 'si' : r.valor === 'no');
const SECCIONES_NA = ['Elementos de estiba', 'Estado de la carga'];
const ITEMS_NA = ['Baliza', 'Pértiga', 'Luz de pértiga buena'];
const admiteNa = (r: any) => SECCIONES_NA.includes(r.seccion) || (r.seccion === 'Luces de equipos y micas' && ITEMS_NA.includes(r.item));
const CAMPOS = [['buque', 'Buque / faena'], ['patente_camion', 'Patente camión'], ['empresa', 'Empresa de transporte'], ['origen', 'Origen'], ['destino', 'Destino'], ['conductor', 'Nombre conductor']];
const VAL: Record<string, string> = { si: 'Sí', no: 'No', na: 'N/A', '': '—' };
const DOC: Record<string, string> = { vigente: 'Vigente', vencido: 'Vencido', na: 'No aplica', '': '—' };

// Resumen legible de lo que cambió entre el registro y la edición.
function resumirCambios(antes: any, despues: any) {
  const out: string[] = [];
  [...CAMPOS, ['patente_rampla', 'Patente rampla']].forEach(([k, l]) => {
    if (String(antes[k] || '') !== String(despues[k] || '')) out.push(`${l}: "${antes[k] || '—'}" → "${despues[k] || '—'}"`);
  });
  const docAntes = new Map((antes.documentos || []).map((d: any) => [d.item, d]));
  (despues.documentos || []).forEach((d: any) => {
    const a: any = docAntes.get(d.item) || {};
    if ((a.estado || '') !== d.estado || (a.vencimiento || '') !== (d.vencimiento || '')) out.push(`${d.item}: ${DOC[a.estado || '']}${a.vencimiento ? ' ' + a.vencimiento : ''} → ${DOC[d.estado]}${d.vencimiento ? ' ' + d.vencimiento : ''}`);
  });
  const resAntes = new Map((antes.respuestas || []).map((r: any) => [r.seccion + '|' + r.item, r.valor || '']));
  (despues.respuestas || []).forEach((r: any) => {
    const a = resAntes.get(r.seccion + '|' + r.item) ?? '';
    if (a !== r.valor) out.push(`${r.item}: ${VAL[a as string] || a} → ${VAL[r.valor] || r.valor}`);
  });
  if ((antes.observaciones || '') !== despues.observaciones) out.push('Observaciones modificadas');
  if (antes.resultado !== despues.resultado) out.push(`Resultado: ${antes.resultado === 'aprobado' ? 'Aprobado' : 'Rechazado'} → ${despues.resultado === 'aprobado' ? 'Aprobado' : 'Rechazado'}`);
  return out.slice(0, 100).map((s) => txt(s, 300));
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return json({ error: 'Debes iniciar sesión' }, 401);
    if (user.perfil === 'vigilante' && user.role !== 'admin') return json({ error: 'Tu perfil no tiene acceso a este módulo' }, 403);

    const body = await req.json().catch(() => ({}));
    const sr = base44.asServiceRole;
    const C = sr.entities.ChecklistCamion, E = sr.entities.EdicionChecklistCamion;
    const mail = String(user.email || '').toLowerCase();
    const jefatura = user.role === 'admin';
    const panel = jefatura || !!user.coordinador;

    const c = await cargarRegistro(C, body.id);
    if (!c) return json({ error: 'Checklist no encontrado' }, 404);
    const propio = esPropio(c, 'inspector_email', mail);

    // Historial de ediciones: lo ve quien puede ver el checklist.
    if (body.accion === 'historial') {
      if (!panel && !propio) return json({ error: 'No tienes acceso a este checklist' }, 403);
      const { items } = await E.filter({ checklist_id: c.id }, { sort: '-created_date', limit: 50 });
      return json({ items: items.map((e: any) => ({ id: e.id, por: e.por, en: e.en, jefatura: !!e.jefatura, cambios: e.cambios || [] })) });
    }

    if (body.accion !== 'editar') return json({ error: 'Acción no válida' }, 400);
    if (!jefatura && !propio) return json({ error: 'Solo pueden editarlo quien lo registró y la Jefatura' }, 403);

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

    const cambios = resumirCambios(c, datos);
    if (!cambios.length) return json({ item: c, sinCambios: true });
    datos.hallazgos = datos.respuestas.filter(esHallazgo).length + datos.documentos.filter((x: any) => x.estado === 'vencido').length;

    await C.update(c.id, datos);
    const ahora = new Date();
    const en = `${ahora.toLocaleDateString('en-CA', { timeZone: 'America/Santiago' })} ${ahora.toLocaleTimeString('es-CL', { timeZone: 'America/Santiago', hour: '2-digit', minute: '2-digit', hour12: false })}`;
    await E.create({ checklist_id: c.id, folio: c.folio, por: txt(user.full_name || user.email, 200), email: mail, en, jefatura, cambios })
      .catch((e: any) => console.error('Edición no anotada en el historial:', e?.message));
    return json({ item: { ...c, ...datos }, cambios });
  } catch (error) {
    return json({ error: error.message }, 500);
  }
}
