// Equipos de control de derrames · fuente: LISTAS DE VERIFICACIÓN EMERGENCIAS (versión 01).
// El servidor mantiene las mismas listas y valida cada registro.
import { base44 } from "@/api/base44Client";

export const der = async (accion, body = {}) => (await base44.functions.invoke("derrames", { accion, ...body })).data;

export const TIPOS = [
  ["bomba_vacio", "Bomba de vacío", ["Nivel combustible", "Nivel de aceite motor", "Baterías", "Conexiones", "Estructura", "Neumáticos", "Estado general"]],
  ["bomba_hidraulica", "Bomba hidráulica", ["Nivel combustible", "Nivel aceite de motor", "Nivel aceite hidráulico", "Baterías", "Conexiones", "Estructura", "Neumáticos", "Estado general"]],
  ["estanque_vacio", "Estanque de vacío", ["Estanque", "Escotillas", "Conexiones", "Flexibles", "Neumáticos", "Freno de estacionamiento", "Estado general"]],
  ["barrera", "Barrera control de derrames", ["Forro de lona", "Relleno", "Cadenas", "Grilletes", "Uniones de aluminio", "Carrete", "Cabo y maniobra de arrastre (zeta)"]],
  ["inventario", "Inventario control de derrames", []],
];
export const tipoNombre = (t) => (TIPOS.find((x) => x[0] === t) || [, t])[1];

const E = "Equipos", R = "Elementos de recuperación";
export const INVENTARIO = [
  [E, "Barrera de aprox. 1 m de alto, con francobordo y falda; carrete montado sobre estructura para enrollar manga, accionado hidráulicamente", 200, "m"],
  [E, "Bomba de presión hidráulica montada sobre carro de arrastre de un eje dos ruedas", 1, "un"],
  [E, "Bomba de vacío montada sobre carro de arrastre de un eje dos ruedas", 1, "un"],
  [E, "Bomba hidráulica sumergible", 1, "un"],
  [E, "Tanque acumulador de residuos de 2.000 lts, montado sobre chasis móvil con un eje dos ruedas", 1, "un"],
  [E, "Estanque colapsable tipo piscina de 8.000 lts, con su caja de transporte y accesorios", 1, "un"],
  [E, "Boyas inflables tipo pera", 2, "un"],
  [E, "Boyas inflables cilíndricas", 5, "un"],
  [E, "Maniobra de 4 estrobos 5/8 para izaje, con sus ganchos", 1, "un"],
  [E, "Manguera tipo bombero 75 mm x 20 mts", 1, "un"],
  [E, "Lanza de aluminio para succionar derrames", 1, "un"],
  [E, "Extintor PQS 10 kg", 1, "un"],
  [R, "Tambores de dispersante de 800 lts aprox.", 4, "tambores"],
  [R, "Sacos de Petsorbaids", 10, "sacos"],
  [R, "Paquetes de paños absorbentes de 200 paños c/u", 2, "paquetes"],
  [R, "Paquetes de mangas absorbentes tipo boom 3M (4 mangas de 3 mts por paquete, 12 mts por paquete)", 10, "paquetes"],
];

export const EST_FICHA = [["bueno", "Bueno", "bg-[#1f6b40] border-[#1f6b40]"], ["regular", "Regular", "bg-[#b07d12] border-[#b07d12]"], ["malo", "Malo", "bg-[#9b2c1f] border-[#9b2c1f]"]];
export const EST_INV = [["presente", "Presente", "bg-[#1f6b40] border-[#1f6b40]"], ["faltante", "Faltante", "bg-[#b07d12] border-[#b07d12]"], ["danado", "Dañado", "bg-[#9b2c1f] border-[#9b2c1f]"]];
export const SUAVE = {
  bueno: "bg-[#e3f4ea] text-[#1f6b40]", presente: "bg-[#e3f4ea] text-[#1f6b40]",
  regular: "bg-[#fbf3dc] text-[#7a5a0c]", faltante: "bg-[#fbf3dc] text-[#7a5a0c]",
  malo: "bg-[#fbeceb] text-[#9b2c1f]", danado: "bg-[#fbeceb] text-[#9b2c1f]",
};
export const estLabel = (v) => ([...EST_FICHA, ...EST_INV].find((e) => e[0] === v) || [, "—"])[1];

export const nuevaFicha = (tipo) => (tipo === "inventario"
  ? INVENTARIO.map(([bloque, item, esperada, unidad]) => ({ bloque, item, esperada, unidad, encontrada: "", estado: "", obs: "" }))
  : (TIPOS.find((t) => t[0] === tipo)?.[2] || []).map((item) => ({ item, estado: "", obs: "" })));

// Mismas reglas que valida el servidor.
export function faltanDerr(tipo, items, firma_nombre, firmado) {
  const out = [];
  const sin = items.filter((x) => !x.estado).length;
  if (sin) out.push(`${sin} ítem(s) sin estado`);
  if (tipo === "inventario") {
    const sc = items.filter((x) => x.encontrada === "" || x.encontrada == null).length;
    if (sc) out.push(`${sc} ítem(s) sin cantidad encontrada`);
  }
  if (!String(firma_nombre || "").trim() || !firmado) out.push("Nombre y firma del inspector");
  return out;
}

export const fDia = (d) => (d ? d.split("-").reverse().join("-") : "—");