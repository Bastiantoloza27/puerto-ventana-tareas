// Utilidades del módulo de Investigación de Incidentes.
export const txt = (v, n) => String(v ?? '').slice(0, n);
// Jefatura con edición transversal: corrigen cualquier expediente hasta su cierre.
export const EDITORES = ['marco.andrades@pvsa.cl', 'andres.burgos@pvsa.cl'];
// Además de Jefatura, pueden cerrar como "no amerita investigación" y eliminar o restaurar investigaciones
// las cuentas de Bastián Toloza (administración de Edusoftcare). No validan informes ni verifican medidas.
export const CIERRE = [...EDITORES, 'bstnyoung5@gmail.com', 'psic.bastiantoloza@gmail.com'];
export const fechaLocal = (d) => d.toLocaleDateString('en-CA', { timeZone: 'America/Santiago' });

// Habilitación comercial: sin registro o en "desactivado" el módulo queda bloqueado para todos.
export async function moduloHabilitado(svc, user) {
  const rec = (await svc.HabilitacionModulo.filter({ clave: 'incident_investigation_enabled' }, { limit: 1 })).items[0];
  if (!rec) return false;
  if (rec.modo === 'activado') return true;
  const mail = String(user.email || '').toLowerCase();
  return rec.modo === 'pruebas' && (rec.probadores || []).some((p) => String(p).trim().toLowerCase() === mail);
}

// Acepta solo textos, sí/no y listas de textos, con largo acotado.
export function limpiarDatos(obj) {
  const out = {};
  const entradas = Object.entries(obj && typeof obj === 'object' && !Array.isArray(obj) ? obj : {}).slice(0, 300);
  for (const [k, v] of entradas) {
    const clave = txt(k, 60).replace(/[.$]/g, '_');
    if (Array.isArray(v)) out[clave] = v.slice(0, 40).map((x) => txt(x, 200));
    else if (typeof v === 'boolean') out[clave] = v;
    else out[clave] = txt(v, 6000);
  }
  return out;
}

export const limpiarArchivos = (lista) => (Array.isArray(lista) ? lista : []).slice(0, 40)
  .map((e) => ({ name: txt(e?.name, 200), uri: txt(e?.uri, 500), is_img: !!e?.is_img }))
  .filter((e) => e.uri);

// P-011 punto 4.2: se investigan los CTP, STP y los incidentes de alto potencial.
export function requiereInvestigacion(r) {
  const lesion = ['stp', 'ctp', 'grave', 'fatal'];
  // La clasificación confirmada por Coordinación prevalece sobre la preliminar.
  return lesion.includes(r.tipo_confirmado || r.tipo) || !!r.alto_potencial || (r.criterios_grave || []).length > 0;
}