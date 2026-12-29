// Base de camiones y conductores para porteo (tractos, acoplados y conductores, por separado).
import { base44 } from "@/api/base44Client";

export const flota = async (accion, body = {}) => (await base44.functions.invoke("flotaPorteo", { accion, ...body })).data;

export const DOCS_VEHICULO = [["permiso_circulacion", "Permiso de circulación"], ["revision_tecnica", "Revisión técnica"], ["seguro_obligatorio", "Seguro obligatorio (SOAP)"]];
export const DOCS_CONDUCTOR = [["licencia", "Licencia de conducir"], ["carnet", "Cédula de identidad"], ["antecedentes", "Certificado de antecedentes"]];
export const NOMBRE_DOC = Object.fromEntries([...DOCS_VEHICULO, ...DOCS_CONDUCTOR]);
export const ROL = { tracto: "Tracto camión", acoplado: "Acoplado", conductor: "Conductor" };

// Nombre de cada documento en la lista del checklist R-001-PEM (igual que el servidor).
export const ITEM_CHECKLIST = {
  tracto: { permiso_circulacion: "Perm. circ. tracto camión", revision_tecnica: "Rev. téc. tracto camión", seguro_obligatorio: "Seg. oblig. tracto camión" },
  acoplado: { permiso_circulacion: "Perm. circ. semi remolque", revision_tecnica: "Rev. téc. semi remolque", seguro_obligatorio: "Seg. oblig. semi remolque" },
  conductor: { licencia: "Licencia de conducir", carnet: "Cédula de identidad", antecedentes: "Certificado de antecedentes" },
};

export const normPatente = (v) => String(v ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
export const normTexto = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
export const hoy = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Santiago" });
export const fechaCl = (f) => (f ? f.split("-").reverse().join("-") : "");

const DIAS_AVISO = 30;
const dias = (f) => Math.round((new Date(f + "T12:00:00") - new Date(hoy() + "T12:00:00")) / 86400000);

// Vigencia de un documento según su fecha: vencido, por vencer (30 días), vigente o sin fecha.
export function estadoDoc(vence) {
  if (!vence) return { k: "sin", txt: "Sin fecha", cls: "bg-[#eef1f1] text-[#6b7778]" };
  const d = dias(vence);
  if (d < 0) return { k: "vencido", txt: `Vencido hace ${-d} día${d === -1 ? "" : "s"}`, cls: "bg-[#fbeceb] text-[#9b2c1f]" };
  if (d <= DIAS_AVISO) return { k: "pronto", txt: d === 0 ? "Vence hoy" : `Vence en ${d} día${d === 1 ? "" : "s"}`, cls: "bg-[#fdf3dc] text-[#8a5a00]" };
  return { k: "vigente", txt: "Vigente", cls: "bg-[#e3f4ea] text-[#1f6b40]" };
}

// Aplica al checklist los documentos de un tracto, acoplado o conductor de la base.
export function aplicarABorrador(documentos, rol, reg) {
  const mapa = ITEM_CHECKLIST[rol];
  return documentos.map((d) => {
    const clave = Object.keys(mapa).find((k) => mapa[k] === d.item);
    const vence = clave && reg?.docs?.[clave]?.vence;
    if (!clave) return d;
    if (!vence) return reg ? d : { ...d, estado: "", vencimiento: "" };
    return { ...d, estado: estadoDoc(vence).k === "vencido" ? "vencido" : "vigente", vencimiento: vence };
  });
}

// Documentos vencidos de un registro de la base, con su nombre.
export const vencidosDe = (reg, claves) => claves.filter(([k]) => estadoDoc(reg?.docs?.[k]?.vence).k === "vencido").map(([, l]) => l);

// Sube los archivos al almacenamiento privado (solo se abren con enlace temporal).
export async function subirPrivado(file) {
  const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
  return { name: file.name, uri: file_uri, is_img: file.type.startsWith("image/") };
}

export async function abrirArchivo(entidad, id, doc) {
  const w = window.open("", "_blank");
  try {
    const { url } = await flota("archivo", { entidad, id, doc });
    if (w) w.location.href = url; else window.location.href = url;
  } catch (e) {
    w?.close();
    throw e;
  }
}
