import { base44 } from "@/api/base44Client";
import { LUG, today } from "@/lib/apr";

// Reporte de Condiciones: todo pasa por el servidor, que valida el acceso del Equipo de Prevención.
export const hal = async (accion, datos = {}) => (await base44.functions.invoke("hallazgos", { accion, ...datos })).data;

export const SECTORES = [...LUG, "Otro"];
export const ESTADOS = {
  abierto: ["Abierto", "bg-[#fbf3dc] text-[#8a6a12]"],
  en_proceso: ["En proceso", "bg-[#e3e9f1] text-[#16386a]"],
  cerrado: ["Cerrado", "bg-[#e3f1e8] text-[#1f6b40]"],
};
export const vencido = (h) => h.estado !== "cerrado" && !!h.plazo && h.plazo < today();
export const fDia = (f) => (f ? f.split("-").reverse().join("-") : "");
export const inp = "w-full min-h-[48px] md:min-h-[42px] px-3 rounded-md border border-[#cdd4d4] bg-white text-[15px] md:text-sm focus:outline-none focus:border-[#2a64b8] transition-colors";
export const lbl = "font-mono text-[10.5px] tracking-[.12em] text-[#5b6b80] uppercase";
export const MIN_FOTOS = 2;
export const MAX_FOTOS = 3;