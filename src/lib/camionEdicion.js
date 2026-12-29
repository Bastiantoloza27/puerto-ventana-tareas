// Edición de checklists de camiones ya registrados: la hacen quien lo registró o la Jefatura.
import { base44 } from "@/api/base44Client";

export const edicion = async (accion, body = {}) => (await base44.functions.invoke("editarChecklistCamion", { accion, ...body })).data;

// Puede editar quien registró el checklist y la Jefatura (admin). El servidor valida lo mismo.
export const puedeEditar = (c, user) => !!user && (user.role === "admin" || String(user.email || "").toLowerCase() === String(c.inspector_email || "").toLowerCase());

// Borrador del formulario a partir de un checklist guardado.
export const desdeRegistro = (c) => ({
  buque: c.buque || "", patente_camion: c.patente_camion || "", patente_rampla: c.patente_rampla || "", empresa: c.empresa || "",
  origen: c.origen || "", destino: c.destino || "", conductor: c.conductor || "",
  documentos: (c.documentos || []).map((d) => ({ item: d.item, estado: d.estado || "", vencimiento: d.vencimiento || "" })),
  respuestas: (c.respuestas || []).map((r) => ({ seccion: r.seccion, item: r.item, valor: r.valor || "" })),
  observaciones: c.observaciones || "", resultado: c.resultado || "",
});
