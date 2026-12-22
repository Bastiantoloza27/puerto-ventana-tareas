// Chequeo de Equipos de Emergencia · base: planilla "Chequeo de material – Unidad Dodge RAM".
import { base44 } from "@/api/base44Client";

// Toda lectura y escritura pasa por el servidor, que valida el rol de quien consulta.
export const cheq = async (accion, body = {}) => (await base44.functions.invoke("chequeoEquipos", { accion, ...body })).data;

// Criterios de evaluación del formulario original.
export const ESTADOS = [
  ["ok", "OK", "bg-[#1f6b40] text-white border-[#1f6b40]"],
  ["faltante", "Faltante", "bg-[#9b2c1f] text-white border-[#9b2c1f]"],
  ["danado", "Dañado", "bg-[#a8752a] text-white border-[#a8752a]"],
  ["revisar", "Revisar", "bg-[#2a64b8] text-white border-[#2a64b8]"],
];
// "No aplica": solo en unidades marcadas para ello (E-One Typhoon). No es hallazgo ni exige cantidad presente.
export const ESTADO_NA = ["na", "No aplica", "bg-[#6b7778] text-white border-[#6b7778]"];
export const estadoLabel = (v) => ([...ESTADOS, ESTADO_NA].find((e) => e[0] === v) || [, "Sin chequear"])[1];
const SUAVE = { ok: "bg-[#e3f4ea] text-[#1f6b40]", faltante: "bg-[#fbeceb] text-[#9b2c1f]", danado: "bg-[#f6ecd0] text-[#6d5310]", revisar: "bg-[#dbe7f7] text-[#16386a]", na: "bg-[#eceff3] text-[#4b5b70]" };
export const estadoSuave = (v) => SUAVE[v] || "bg-[#eceff3] text-[#4b5b70]";
export const TURNOS = ["T1", "T2", "T3"];

// Resumen automático: mismos contadores de la planilla.
export function resumen(items = []) {
  const r = { total: items.length, ok: 0, faltante: 0, danado: 0, revisar: 0, na: 0, sin_chequear: 0, incompletos: 0 };
  items.forEach((i) => {
    if (!i.estado) r.sin_chequear += 1;
    else r[i.estado] += 1;
    if (i.estado !== "na" && i.presente !== "" && i.presente != null && Number(i.presente) < Number(i.requerida)) r.incompletos += 1;
  });
  return r;
}

export const hallazgos = (r) => (r?.faltante || 0) + (r?.danado || 0) + (r?.revisar || 0);

export const agrupar = (items = []) => items.reduce((out, i) => {
  const g = out.find((x) => x.ubicacion === i.ubicacion);
  if (g) g.items.push(i);
  else out.push({ ubicacion: i.ubicacion, items: [i] });
  return out;
}, []);

export function nuevoChequeo(user, unidad) {
  const d = new Date();
  return {
    unidad_id: unidad.id, unidad: unidad.nombre, permite_na: !!unidad.permite_na, estado: "borrador",
    fecha: d.toLocaleDateString("en-CA", { timeZone: "America/Santiago" }),
    hora: d.toLocaleTimeString("es-CL", { timeZone: "America/Santiago", hour: "2-digit", minute: "2-digit", hour12: false }),
    turno: "", responsable: user?.full_name || "", kilometraje: "",
    items: (unidad.items || []).map((i) => ({ ubicacion: i.ubicacion, material: i.material, requerida: i.requerida, presente: "", estado: "", obs: "" })),
    observaciones: "", firma_responsable: "", visto_bueno: "", evidencias: [],
  };
}

// Mismas reglas que valida el servidor antes de finalizar.
export function faltantes(f) {
  const out = [];
  [["fecha", "Fecha"], ["hora", "Hora"], ["turno", "Turno"], ["responsable", "Responsable"], ["kilometraje", "Kilometraje"], ["firma_responsable", "Firma del responsable"]]
    .forEach(([k, l]) => { if (!String(f[k] ?? "").trim()) out.push(l); });
  const items = f.items || [];
  const sinEstado = items.filter((i) => !i.estado).length;
  if (sinEstado) out.push(`${sinEstado} material(es) sin estado`);
  const sinCant = items.filter((i) => i.estado !== "na" && (i.presente === "" || i.presente == null)).length;
  if (sinCant) out.push(`${sinCant} material(es) sin cantidad presente`);
  const okIncompleto = items.filter((i) => i.estado === "ok" && Number(i.presente) < Number(i.requerida)).length;
  if (okIncompleto) out.push(`${okIncompleto} material(es) OK con cantidad incompleta`);
  return out;
}

export const fechaCorta = (d) => (d ? d.split("-").reverse().join("-") : "—");