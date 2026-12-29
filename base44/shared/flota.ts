// Base de camiones y conductores para porteo: tractos, acoplados (rampla o batea) y conductores, por separado.
// Las fechas salen de los documentos que sube la Jefatura; no hay registro público que consultar.
import { txt, norm, fechaOk } from './registros.ts';

export const DOCS_VEHICULO = ['permiso_circulacion', 'revision_tecnica', 'seguro_obligatorio'];
export const DOCS_CONDUCTOR = ['licencia', 'carnet', 'antecedentes'];

// Nombre de cada documento en la lista de documentos del checklist R-001-PEM.
export const ITEM_CHECKLIST: Record<string, Record<string, string>> = {
  tracto: { permiso_circulacion: 'Perm. circ. tracto camión', revision_tecnica: 'Rev. téc. tracto camión', seguro_obligatorio: 'Seg. oblig. tracto camión' },
  acoplado: { permiso_circulacion: 'Perm. circ. semi remolque', revision_tecnica: 'Rev. téc. semi remolque', seguro_obligatorio: 'Seg. oblig. semi remolque' },
  conductor: { licencia: 'Licencia de conducir', carnet: 'Cédula de identidad', antecedentes: 'Certificado de antecedentes' },
};

export const normPatente = (v: unknown) => String(v ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
export const normRut = (v: unknown) => String(v ?? '').toUpperCase().replace(/[^0-9K]/g, '').slice(0, 10);
export const hoy = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Santiago' });
export const vencido = (vence: string) => !!vence && vence < hoy();

// Documento guardado: fecha, emisión, archivo privado (uri) y cuándo se actualizó.
export function limpiarDoc(d: any, extra: string[] = []) {
  const a = d?.archivo;
  const out: Record<string, unknown> = { vence: fechaOk(d?.vence), emision: fechaOk(d?.emision) };
  if (a?.uri && typeof a.uri === 'string') out.archivo = { name: txt(a.name, 200), uri: txt(a.uri, 500), is_img: !!a.is_img };
  extra.forEach((k) => { out[k] = txt(d?.[k], 20); });
  return out;
}

// Lo que ve quien llena el checklist: fechas y vigencia, nunca los archivos.
export const publicoDoc = (d: any) => ({ vence: fechaOk(d?.vence), clase: txt(d?.clase, 20) || undefined });
export const publicoVehiculo = (v: any) => ({
  id: v.id, tipo: v.tipo, subtipo: v.subtipo || '', patente: v.patente, empresa: v.empresa || '',
  docs: Object.fromEntries(DOCS_VEHICULO.map((k) => [k, publicoDoc(v.documentos?.[k])])),
});
export const publicoConductor = (c: any) => ({
  id: c.id, nombre: c.nombre, rut: c.rut || '', empresa: c.empresa || '',
  docs: Object.fromEntries(DOCS_CONDUCTOR.map((k) => [k, publicoDoc(c.documentos?.[k])])),
});

// Para la Jefatura: además indica si hay archivo, sin exponer la ruta privada.
export const fichaDoc = (d: any) => ({ ...publicoDoc(d), emision: fechaOk(d?.emision), archivo: d?.archivo?.uri ? d.archivo.name || 'Documento' : '', actualizado: d?.actualizado || '' });
export const fichaVehiculo = (v: any) => ({ ...publicoVehiculo(v), marca: v.marca || '', modelo: v.modelo || '', notas: v.notas || '', activo: v.activo !== false, docs: Object.fromEntries(DOCS_VEHICULO.map((k) => [k, fichaDoc(v.documentos?.[k])])) });
export const fichaConductor = (c: any) => ({ ...publicoConductor(c), notas: c.notas || '', activo: c.activo !== false, docs: Object.fromEntries(DOCS_CONDUCTOR.map((k) => [k, fichaDoc(c.documentos?.[k])])) });

// Busca en la base el tracto, el acoplado y el conductor del checklist y fija el estado de sus documentos desde ahí.
// Devuelve los documentos corregidos, los vencidos y el conductor encontrado (para guardar su evidencia).
export async function cruzarConBase(sr: any, datos: any, ids: any = {}) {
  const V = sr.entities.VehiculoPorteo, C = sr.entities.ConductorPorteo;
  const porId = async (E: any, id: unknown) => (txt(id, 60) ? await E.get(txt(id, 60)).catch(() => null) : null);
  const porPatente = async (tipo: string, patente: string) => {
    const p = normPatente(patente);
    if (!p) return null;
    const r = await V.filter({ patente: p, tipo }, { limit: 1 });
    return (Array.isArray(r) ? r : r?.items || [])[0] || null;
  };
  let tracto = await porId(V, ids.tracto_id);
  if (!tracto || tracto.tipo !== 'tracto' || tracto.patente !== normPatente(datos.patente_camion)) tracto = await porPatente('tracto', datos.patente_camion);
  let acoplado = await porId(V, ids.acoplado_id);
  if (!acoplado || acoplado.tipo !== 'acoplado' || acoplado.patente !== normPatente(datos.patente_rampla)) acoplado = await porPatente('acoplado', datos.patente_rampla);
  let conductor = await porId(C, ids.conductor_id);
  if (conductor && norm(conductor.nombre) !== norm(datos.conductor)) conductor = null;
  if (!conductor && datos.conductor) {
    const r = await C.filter({ activo: true }, { limit: 500 });
    const iguales = (Array.isArray(r) ? r : r?.items || []).filter((c: any) => norm(c.nombre) === norm(datos.conductor));
    conductor = iguales.length === 1 ? iguales[0] : null;
  }

  const desdeBase: Record<string, string> = {};
  const aplicar = (rol: string, reg: any, claves: string[]) => {
    if (!reg) return;
    claves.forEach((k) => { const v = fechaOk(reg.documentos?.[k]?.vence); if (v) desdeBase[ITEM_CHECKLIST[rol][k]] = v; });
  };
  aplicar('tracto', tracto, DOCS_VEHICULO);
  aplicar('acoplado', acoplado, DOCS_VEHICULO);
  aplicar('conductor', conductor, DOCS_CONDUCTOR);

  const documentos = (datos.documentos || []).map((d: any) => {
    const v = desdeBase[d.item];
    return v ? { ...d, estado: vencido(v) ? 'vencido' : 'vigente', vencimiento: v } : d;
  });
  const vencidos = documentos.filter((d: any) => d.estado === 'vencido').map((d: any) => d.item);
  return { documentos, vencidos, tracto, acoplado, conductor };
}
