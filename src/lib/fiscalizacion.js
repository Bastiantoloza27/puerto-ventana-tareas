// Fiscalización en terreno a empresas contratistas · formato R2-D-004-PR v01.
import { base44 } from "@/api/base44Client";

export const FORMATO = { codigo: "R2-D-004-PR", version: "01", vigencia: "MARZO 2026", revision: "MARZO 2026" };
export const OBJETIVO = "Registrar y dejar evidencia de la fiscalización en terreno a empresas contratistas, verificando el cumplimiento documental y operativo en materias de seguridad y salud en el trabajo.";

// Toda lectura y escritura pasa por el servidor, que valida quién puede ver cada registro.
export const fis = async (accion, body = {}) => (await base44.functions.invoke("fiscalizacion", { accion, ...body })).data;

// 1. Datos generales · 2. Representantes · 3. Personal en terreno
export const DATOS = [
  ["fecha", "Fecha", "date"], ["hora", "Hora", "time"], ["trabajo", "Trabajo"],
  ["empresa", "Empresa Contratista"], ["lugar", "Lugar / Faena"], ["permiso_trabajo", "N° Permiso Trabajo"],
];
export const REPRESENTANTES = [["ito", "Nombre ITO PVSA"], ["supervisor", "Nombre Supervisor"], ["apr", "Nombre APR"]];

// 4. Revisión documental (Cumple / No Cumple / N/A)
export const DOCUMENTOS = [
  "Permiso de trabajo Digital", "Procedimiento de trabajo seguro en terreno", "Charla de 5 minutos",
  "Análisis seguro Trabajo EECC", "Permiso Trabajo en caliente", "Check List trabajo en altura", "Check List Equipo", "Otro",
];
export const OPC_DOC = [["cumple", "Cumple"], ["no_cumple", "No Cumple"], ["na", "N/A"]];

// 5. Condiciones de seguridad observadas (Adecuado / Deficiente)
export const CONDICIONES = [
  "Uso de EPP Básico", "Uso de EPP Específico", "Orden y Limpieza", "Señalización", "Delimitación del área",
  "Herramientas y Equipos codificados", "Herramientas y equipos en buen estado", "Extintor PQS", "Riesgos Críticos Controlados",
];
export const OPC_COND = [["adecuado", "Adecuado"], ["deficiente", "Deficiente"]];

export const SECCIONES = [
  ["datos", "1. Datos Generales de la Fiscalización"], ["repr", "2. Representantes"], ["personal", "3. Personal en Terreno"],
  ["doc", "4. Revisión Documental"], ["cond", "5. Condiciones de Seguridad Observadas"], ["hallazgos", "6. Otros Hallazgos"],
  ["acciones", "7. Acciones Correctivas y Plazos"], ["cierre", "8. Cierre de Fiscalización"], ["equipo", "9. Equipo Fiscalizador"],
];

export const etiqueta = (opciones, v) => (opciones.find((o) => o[0] === v) || [, "—"])[1];
export const nuevaAccion = () => ({ id: crypto.randomUUID(), accion: "", responsable: "", plazo: "", estado: "pendiente" });
export const nuevoTrabajador = () => ({ nombre: "", rut: "", cargo: "" });

export function vacia(user) {
  const d = new Date();
  return {
    estado: "borrador",
    fecha: d.toLocaleDateString("en-CA", { timeZone: "America/Santiago" }),
    hora: d.toLocaleTimeString("es-CL", { timeZone: "America/Santiago", hour: "2-digit", minute: "2-digit", hour12: false }),
    trabajo: "", empresa: "", lugar: "", permiso_trabajo: "", ito: "", supervisor: "", apr: user?.full_name || "", trabajadores: "", personal: [],
    documental: DOCUMENTOS.map((item) => ({ item, resultado: "", obs: "", ...(item === "Otro" ? { detalle: "" } : {}) })),
    condiciones: CONDICIONES.map((item) => ({ item, resultado: "", obs: "" })),
    otros_hallazgos: "", acciones: [nuevaAccion()], resultado: "", equipo: user?.full_name || "", evidencias: [],
  };
}

// Qué falta para poder finalizar (mismas reglas que valida el servidor).
export function faltantes(f) {
  const out = [];
  [...DATOS, ...REPRESENTANTES].forEach(([k, l]) => !String(f[k] || "").trim() && out.push(l));
  if (f.trabajadores === "" || f.trabajadores == null) out.push("N° de Trabajadores");
  const sinDoc = (f.documental || []).filter((d) => !d.resultado).length;
  if (sinDoc) out.push(`${sinDoc} documento(s) sin marcar`);
  const otro = (f.documental || []).find((d) => d.item === "Otro");
  if (otro && ["cumple", "no_cumple"].includes(otro.resultado) && !String(otro.detalle || "").trim()) out.push('Indica cuál es el documento "Otro"');
  const sinCond = (f.condiciones || []).filter((d) => !d.resultado).length;
  if (sinCond) out.push(`${sinCond} condición(es) sin marcar`);
  const usadas = (f.acciones || []).filter((a) => a.accion || a.responsable || a.plazo);
  if (usadas.some((a) => !a.accion?.trim() || !a.responsable?.trim() || !a.plazo)) out.push("Acciones correctivas sin responsable o plazo");
  if (!String(f.resultado || "").trim()) out.push("Resultado");
  if (!String(f.equipo || "").trim()) out.push("Equipo Fiscalizador");
  return out;
}

export const fechaCorta = (d) => (d ? d.split("-").reverse().join("-") : "—");