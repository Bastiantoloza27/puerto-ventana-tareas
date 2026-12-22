import { Lock, Clock, PenLine } from "lucide-react";

const DATOS = ["antecedentes", "observacion", "declaraciones", "recoleccion"];

// Plazo normativo: 72 horas hábiles (3 días hábiles, sin sábados ni domingos) desde el incidente.
function plazo72(inc) {
  if (!inc?.fecha) return null;
  const d = new Date(`${inc.fecha}T${/^\d{2}:\d{2}/.test(inc.hora || "") ? inc.hora.slice(0, 5) : "00:00"}:00`);
  let n = 0;
  while (n < 3) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) n++; }
  return d;
}

const caja = "mb-4 text-xs rounded-md px-3 py-2 inline-flex items-center gap-1.5";

// Aviso sobre qué se puede editar en la sección según la etapa del expediente.
export default function AvisoSeccion({ d, sec }) {
  const est = d.expediente.estado;
  if (est === "cerrado") return <div className={caja + " bg-[#eef1f1] text-[#3c4849]"}><Lock className="w-3.5 h-3.5" /> Expediente cerrado: esta sección queda en solo lectura.</div>;
  if (DATOS.includes(sec)) {
    const p = plazo72(d.incidente);
    const vencido = p && p < new Date();
    return (
      <div className={caja + (vencido ? " bg-[#eef1f1] text-[#3c4849]" : " bg-[#e8f0fb] text-[#16386a]")}>
        <Clock className="w-3.5 h-3.5" /> Abierta para sumar antecedentes y evidencias hasta el cierre.
        {p && <> Plazo normativo de 72 horas hábiles: {vencido ? "vencido el" : "hasta el"} {p.toLocaleDateString("es-CL")} {p.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" })}.</>}
      </div>
    );
  }
  if (est === "en_investigacion") return null;
  if (d.corrige) return <div className={caja + " bg-[#fbf3dc] text-[#5c4710]"}><PenLine className="w-3.5 h-3.5" /> Puedes corregir esta sección hasta el cierre. Cada cambio queda en el historial.</div>;
  return <div className={caja + " bg-[#eef1f1] text-[#3c4849]"}><Lock className="w-3.5 h-3.5" /> El informe fue enviado a validación: esta sección queda en solo lectura.</div>;
}

export const seccionEditable = (d, sec) => {
  const est = d.expediente.estado;
  if (est === "cerrado" || d.expediente.eliminado?.motivo) return false;
  return DATOS.includes(sec) || est === "en_investigacion" || !!d.corrige;
};