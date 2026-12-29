// Checklist de camiones · base: planilla R-001-PEM v01 (porteo buque a bodega).
import { base44 } from "@/api/base44Client";

export const camion = async (accion, body = {}) => (await base44.functions.invoke("checklistCamiones", { accion, ...body })).data;

export const SECCIONES = [
  ["EPP requeridos", ["Casco de seguridad", "Zapatos de seguridad", "Chaleco reflectante", "Lentes de seguridad protector UV/UVA", "Guantes de cabritilla", "Overol"]],
  ["Cabina", ["Tacógrafo", "Gata hidráulica", "Barrote", "Llave de rueda", "Triángulos", "Cuñas (por lo menos 2)", "Botiquín", "Bocina funcionando"]],
  ["Vista exterior del equipo", ["Buen estado sistema de frenos", "Fugas de aire o líquidos", "Plumillas operativas", "Espejos retrovisores buenos", "Porta extintor exterior", "Extintor PQS 10 kg", "Parabrisas en buen estado", "Neumáticos en buen estado"]],
  ["Luces de equipos y micas", ["Luces de estacionamiento buenas", "Luces altas buenas", "Luces bajas buenas", "Señalizador izq. der. bueno", "Luces de retroceso buenas", "Luces de frenos buenas", "Luz de patente buena", "Alarma de retroceso buena", "Reflectantes buenos", "Baliza", "Pértiga", "Luz de pértiga buena"]],
  ["Elementos de estiba", ["Cadenas", "Tensores", "Chicharras", "Fajas", "Carpas", "Estrobos de arrastre", "Mts. de cordel", "Pala (en caso de emergencia)"]],
  ["Estado de la carga", ["Sobre dimensión", "Estiba adecuada", "Buen estado de la carga"]],
];
// Ítems en que responder "Sí" es el hallazgo.
export const INVERSOS = ["Fugas de aire o líquidos", "Sobre dimensión"];
export const esHallazgo = (r) => !!r.valor && (INVERSOS.includes(r.item) ? r.valor === "si" : r.valor === "no");
// Ítems que admiten "No aplica" (acordado con Prevención). Lo demás es normativo: solo Sí o No. El servidor valida lo mismo.
const SECCIONES_NA = ["Elementos de estiba", "Estado de la carga"];
const ITEMS_NA = ["Baliza", "Pértiga", "Luz de pértiga buena"];
export const admiteNa = (r) => SECCIONES_NA.includes(r.seccion) || (r.seccion === "Luces de equipos y micas" && ITEMS_NA.includes(r.item));

// Descarga el PDF del checklist (lo arma el servidor, igual al que llega adjunto por correo).
export async function descargarPdfCamion(id) {
  const { base64, filename } = await camion("pdf", { id });
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export const DOCUMENTOS = ["Licencia de conducir", "Cédula de identidad", "Certificado de antecedentes", "Perm. circ. tracto camión", "Rev. téc. tracto camión", "Seg. oblig. tracto camión", "Perm. circ. semi remolque", "Rev. téc. semi remolque", "Seg. oblig. semi remolque", "Examen pre/ocupacional", "Examen psicosensotécnico"];
export const DOC_ESTADOS = [["vigente", "Vigente"], ["vencido", "Vencido"], ["na", "No aplica"]];

export const CAMPOS = [["buque", "Buque / faena"], ["patente_camion", "Patente camión"], ["patente_rampla", "Patente rampla"], ["empresa", "Empresa de transporte"], ["origen", "Origen"], ["destino", "Destino"], ["conductor", "Nombre conductor"]];

export const nuevoCamion = () => ({
  buque: "", patente_camion: "", patente_rampla: "", empresa: "", origen: "Muelle (buque)", destino: "Bodega", conductor: "",
  documentos: DOCUMENTOS.map((item) => ({ item, estado: "", vencimiento: "" })),
  respuestas: SECCIONES.flatMap(([seccion, items]) => items.map((item) => ({ seccion, item, valor: "" }))),
  observaciones: "", resultado: "",
});

// Mismas reglas que valida el servidor.
export function faltanCamion(f) {
  const out = CAMPOS.filter(([k]) => k !== "patente_rampla" && !String(f[k] || "").trim()).map(([, l]) => l);
  const sin = f.respuestas.filter((r) => !r.valor).length;
  if (sin) out.push(`${sin} ítem(s) sin responder`);
  const docs = f.documentos.filter((d) => !d.estado).length;
  if (docs) out.push(`${docs} documento(s) sin estado`);
  if (!f.resultado) out.push("Resultado");
  return out;
}