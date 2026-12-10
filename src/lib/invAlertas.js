import { tipoEfectivo } from "@/lib/incidentes";

// Clasificaciones con persona lesionada: exigen los datos del trabajador accidentado (formato R2).
export const CON_LESION = ["stp", "ctp", "grave", "fatal", "trayecto"];
const GRAVES = ["grave", "fatal"];
const vacio = (v) => !String(v ?? "").trim();

// Revisión de consistencia del expediente. bloquea = impide enviar a validación; el resto son sugerencias.
export function alertasExpediente(d) {
  const e = d.expediente, r = d.incidente || {}, a = e.antecedentes || {}, o = e.observacion || {};
  const tipo = tipoEfectivo(r);
  const lesion = CON_LESION.includes(tipo);
  const out = [];
  const add = (msg, bloquea = false) => out.push({ msg, bloquea });

  if (lesion) {
    const faltan = [["nombre", "nombre completo"], ["run", "R.U.N."]].filter(([k]) => vacio(a[k])).map(([, l]) => l);
    if (faltan.length) add(`Hay un trabajador lesionado y faltan sus datos obligatorios: ${faltan.join(", ")}.`, true);
    const otros = [["nacimiento", "fecha de nacimiento"], ["edad", "edad"], ["sexo", "sexo"], ["profesion", "profesión u oficio"], ["fecha_contrato", "fecha de contrato"], ["antiguedad", "antigüedad"]].filter(([k]) => vacio(a[k])).map(([, l]) => l);
    if (otros.length) add(`Datos del trabajador incompletos: ${otros.join(", ")}.`);
    if (vacio(a.horas_trabajo)) add("Falta indicar las horas de trabajo previas al accidente.");
    if (r.atencion_medica === "no") add("La clasificación indica lesión, pero el reporte dice que no requirió atención médica.");
  } else {
    if (!vacio(a.nombre) || !vacio(a.run)) add("Se registraron datos de un trabajador accidentado, pero la clasificación no indica lesión. Revisa la clasificación confirmada.");
    if (["primeros_auxilios", "traslado"].includes(r.atencion_medica)) add("El reporte indica atención médica, pero la clasificación no indica lesión.");
  }
  if (GRAVES.includes(tipo) && !(r.criterios_grave || []).length) add("Accidente grave o fatal sin criterio de gravedad marcado en el reporte.");
  if (!GRAVES.includes(tipo) && (r.criterios_grave || []).length) add("El reporte tiene criterios de gravedad marcados, pero la clasificación no es grave ni fatal.");
  if (vacio(a.comuna)) add("Falta la comuna del accidente.");
  const obs = ["lugar", "momento", "tarea", "maquina", "persona", "ambiente", "organizacion"].filter((k) => vacio(o[k]));
  if (obs.length) add(`Cuadro de observación incompleto (${obs.length} de 7 campos vacíos).`);
  if (!(d.declaraciones || []).some((x) => !x.anulada)) add("No hay declaraciones de testigos o afectados registradas.");
  if (!(e.evidencias || []).some((x) => x.is_img)) add("El levantamiento fotográfico no tiene fotografías.");
  if (!(e.equipo || []).some((p) => !vacio(p.cargo))) add("Indica el cargo de los integrantes del equipo investigador.");
  return out;
}