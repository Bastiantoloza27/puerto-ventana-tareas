// Análisis de tarea. Se exige desde los turnos iniciados el 3 de diciembre de 2026 (hora de Chile);
// los turnos anteriores conservan su registro original, sin valores asignados.
export const ANALISIS_DESDE = "2026-12-03";

export const ANALISIS_LABEL = { aplica: "Aplica", no_aplica: "No aplica" };
export const VALIDADO_LABEL = { si: "Sí", no: "No" };

export const analisisRequerido = (plan) => !!plan && String(plan.fecha || "") >= ANALISIS_DESDE;

// Preguntas obligatorias sin responder en una ejecución. La validación del permiso solo corre cuando aplica.
export function analisisPendientes(e) {
  const f = [];
  if (!ANALISIS_LABEL[e?.permiso_trabajo]) f.push("permiso de trabajo");
  else if (e.permiso_trabajo === "aplica" && !VALIDADO_LABEL[e.permiso_validado]) f.push("validación del permiso de trabajo");
  if (!ANALISIS_LABEL[e?.art]) f.push("ART");
  if (!ANALISIS_LABEL[e?.bloqueo]) f.push("bloqueo");
  return f;
}

// Texto para la vista de evidencias: «Sin registro» cuando la ejecución no tiene la respuesta.
export function analisisTexto(e) {
  const p = e?.permiso_trabajo;
  const v = e?.permiso_validado;
  return {
    permiso: p === "aplica" ? `Aplica · ${v === "si" ? "validado" : v === "no" ? "no validado" : "sin validación registrada"}` : ANALISIS_LABEL[p] || "Sin registro",
    art: ANALISIS_LABEL[e?.art] || "Sin registro",
    bloqueo: ANALISIS_LABEL[e?.bloqueo] || "Sin registro",
  };
}