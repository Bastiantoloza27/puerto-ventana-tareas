// Utilidades comunes de las funciones que registran inspecciones y chequeos.
export const txt = (v: unknown, n: number) => String(v ?? '').trim().slice(0, n);
export const json = (d: unknown, status = 200) => Response.json(d, { status });
export const no404 = (e: any) => (e?.status === 404 ? null : Promise.reject(e));
export const norm = (s: unknown) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const fechaOk = (v: unknown) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : '');
export const num = (v: unknown, max = 99999) => {
  const n = parseInt(String(v ?? ''), 10);
  return Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : null;
};
export const cargarRegistro = async (entidad: any, id: unknown) => {
  const key = txt(id, 60);
  return key ? await entidad.get(key).catch(no404) : null;
};
export const esPropio = (registro: any, campo: string, mail: string) => String(registro?.[campo] || '').toLowerCase() === mail;