// Reporte de incidentes según P-011-SGI (Reporte e investigación de incidentes, v12).
import { format, addMinutes, addHours, addDays } from "date-fns";

export const TIPOS_INC = [
  ["cuasi", "Cuasi accidente"],
  ["stp", "Accidente sin tiempo perdido (STP)"],
  ["ctp", "Accidente con tiempo perdido (CTP)"],
  ["grave", "Accidente del trabajo grave"],
  ["fatal", "Accidente fatal"],
  ["trayecto", "Accidente de trayecto"],
  ["danio", "Daño a la propiedad o infraestructura"],
  ["ambiental", "Incidente ambiental"],
  ["falla", "Falla operacional"],
];
export const tipoInc = (t) => TIPOS_INC.find((x) => x[0] === t)?.[1] || "Sin clasificar";

// Punto 4.5: criterios operacionales de accidente grave (Ley 16.744, art. 76).
export const CRITERIOS_GRAVE = [
  ["amputacion", "Amputación o pérdida de cualquier parte del cuerpo"],
  ["reanimacion", "Obliga a maniobras de reanimación"],
  ["rescate", "Obliga a maniobras de rescate"],
  ["caida", "Caída de altura de más de 1,8 metros"],
  ["hiperbarica", "Ocurre en condiciones hiperbáricas"],
  ["masivo", "Involucra un número de trabajadores que afecta la faena"],
];

export const AFECTADOS = [["pvsa", "Personal PVSA"], ["contratista", "Contratista"], ["visita", "Visita"], ["ninguno", "Sin personas afectadas"]];
export const ATENCION = [["no", "No requirió"], ["primeros_auxilios", "Primeros auxilios en sitio"], ["traslado", "Traslado a centro asistencial"]];

export const ESTADOS_INC = {
  recibido: ["Recibido", "bg-[#fbf3dc] text-[#7a5d0e]"],
  en_revision: ["En revisión", "bg-[#dbe7f7] text-[#16386a]"],
  en_seguimiento: ["En seguimiento", "bg-[#e7e2f3] text-[#46386e]"],
  cerrado: ["Cerrado", "bg-[#e3f4ea] text-[#1f6b40]"],
};

const LESION = ["stp", "ctp", "grave", "fatal"];
// La clasificación confirmada por Coordinación prevalece sobre la preliminar de quien reporta.
export const tipoEfectivo = (r) => r.tipo_confirmado || r.tipo;
export const esGrave = (r) => ["grave", "fatal"].includes(tipoEfectivo(r)) || (r.criterios_grave || []).length > 0;
// Punto 4.2: se analizan e investigan los CTP, STP y los de alto potencial (misma regla que valida el servidor).
export const requiereInvestigacion = (r) => LESION.includes(tipoEfectivo(r)) || !!r.alto_potencial || esGrave(r);

export const ahora = () => ({ fecha: format(new Date(), "yyyy-MM-dd"), hora: format(new Date(), "HH:mm") });

// Momento en que ocurrió el evento, base para calcular los plazos del procedimiento.
export function eventoDe(r) {
  if (!r?.fecha) return null;
  const d = new Date(`${r.fecha}T${r.hora || "00:00"}:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

// Gestiones que exige el procedimiento según el caso, con su plazo contado desde el evento.
export function gestionesDe(r) {
  const ev = eventoDe(r);
  const out = [];
  const push = (clave, titulo, plazo, limite) => out.push({ clave, titulo, plazo, limite });

  push("flash", "Informe Flash a incidentes@, comite.paritario@ y prevencion.riesgos@pvsa.cl", "2 horas", ev && addHours(ev, 2));
  if (r.jurisdiccion_maritima) {
    push("capitania_aviso", "Aviso a Capitanía de Puerto Quintero", "10 minutos", ev && addMinutes(ev, 10));
    push("r4", "Informe preliminar R4-P-011-SGI enviado a Capitanía", "2 horas", ev && addHours(ev, 2));
  }
  if (esGrave(r)) {
    push("suspension", "Suspensión inmediata de la faena afectada", "Inmediato", null);
    push("inspeccion_seremi", "Notificación a Inspección del Trabajo y SEREMI de Salud", "Inmediato", null);
  }
  const tipo = tipoEfectivo(r);
  if (LESION.includes(tipo) || tipo === "trayecto") push("diat", "Declaración Individual de Accidente (DIAT)", "Según organismo administrador", null);
  push("alerta", "Alerta de seguridad R3-P-011-SGI", "Opcional", null);
  if (r.jurisdiccion_maritima && LESION.includes(tipo)) push("informe_final", "Informe final del accidente a Capitanía", "30 días corridos", ev && addDays(ev, 30));
  return out;
}

export const gestionDe = (r, clave) => (r.gestiones || []).find((g) => g.clave === clave);

// Cumplimiento de una gestión: distingue vencida, cumplida y cumplida fuera de plazo.
export function estadoGestion(g, rec) {
  if (rec?.estado === "no_aplica") return ["No aplica", "bg-[#eef1f1] text-[#3c4849]"];
  if (rec?.estado === "cumplida") {
    if (g.limite && rec.fecha_efectiva) {
      const t = new Date(`${rec.fecha_efectiva}T${rec.hora_efectiva || "23:59"}:00`);
      if (!Number.isNaN(t.getTime()) && t > g.limite) return ["Cumplida fuera de plazo", "bg-[#f6e4e0] text-[#9b3b2e]"];
    }
    return ["Cumplida", "bg-[#e3f4ea] text-[#1f6b40]"];
  }
  if (g.limite && new Date() > g.limite) return ["Vencida", "bg-[#f6e4e0] text-[#9b3b2e]"];
  return ["Pendiente", "bg-[#fbf3dc] text-[#7a5d0e]"];
}

// Minutos desde que ocurrió el evento hasta que se reportó.
export function demoraReporte(r) {
  if (!r.fecha || !r.hora || !r.created_date) return null;
  const ev = new Date(`${r.fecha}T${r.hora}:00`);
  const m = Math.round((new Date(r.created_date) - ev) / 60000);
  return Number.isFinite(m) && m >= 0 ? m : null;
}