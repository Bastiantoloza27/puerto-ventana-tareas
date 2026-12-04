import { format } from "date-fns";
import { es } from "date-fns/locale";

// Mensajes de soporte individual entre Jefatura y cada asesor.
export const horaMensaje = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  const hoy = new Date();
  const mismoDia = d.toDateString() === hoy.toDateString();
  return format(d, mismoDia ? "HH:mm" : "dd MMM · HH:mm", { locale: es });
};

export const nombreCorto = (nombre = "") => {
  const p = nombre.trim().split(/\s+/);
  return p.length > 2 ? `${p[0]} ${p[1]}` : nombre.trim();
};