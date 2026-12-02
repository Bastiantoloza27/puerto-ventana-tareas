import { useState } from "react";
import { Check, X, Pencil } from "lucide-react";
import { inp } from "@/lib/coord";
import { estadoGestion, ahora } from "@/lib/incidentes";

// Una gestión del procedimiento: estado, fecha efectiva, responsable y observaciones.
export default function GestionItem({ g, rec, onSave, busy }) {
  const t = ahora();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({
    fecha_efectiva: rec?.fecha_efectiva || t.fecha,
    hora_efectiva: rec?.hora_efectiva || t.hora,
    observaciones: rec?.observaciones || "",
  });
  const [etiqueta, cls] = estadoGestion(g, rec);
  const set = (p) => setF((x) => ({ ...x, ...p }));
  const guardar = async (estado) => {
    const ok = await onSave({ clave: g.clave, titulo: g.titulo, estado, ...f });
    if (ok) setOpen(false);
  };
  return (
    <div className={"rounded-md border px-3 py-2.5 transition-colors " + (open ? "border-[#2a64b8] bg-white" : "border-[#dde5e4] bg-white")}>
      <div className="flex items-start gap-2.5">
        <span className={"text-[11px] px-2 py-0.5 rounded-full whitespace-nowrap mt-0.5 " + cls}>{etiqueta}</span>
        <div className="flex-1 min-w-0">
          <div className="text-sm">{g.titulo}</div>
          <div className="text-xs text-[#6b7778]">
            {rec?.estado === "cumplida" && rec.fecha_efectiva
              ? `Efectiva ${rec.fecha_efectiva.slice(8)}-${rec.fecha_efectiva.slice(5, 7)} ${rec.hora_efectiva || ""} · registró ${rec.responsable}`
              : `Plazo: ${g.plazo}`}
          </div>
          {rec?.observaciones && !open && <div className="text-xs text-[#3c4849] mt-1 whitespace-pre-wrap">{rec.observaciones}</div>}
        </div>
        {!open && (
          <div className="flex gap-1 flex-none">
            <button disabled={busy} onClick={() => setOpen(true)} aria-label={"Registrar " + g.titulo} className="p-1.5 rounded hover:bg-[#eef3fa]"><Pencil className="w-3.5 h-3.5 text-[#16386a]" /></button>
            <button disabled={busy} onClick={() => guardar("cumplida")} aria-label={"Marcar cumplida " + g.titulo} className="p-1.5 rounded hover:bg-[#e3f4ea]"><Check className="w-4 h-4 text-[#1f6b40]" /></button>
          </div>
        )}
      </div>
      {open && (
        <div className="flex flex-col gap-2 mt-3 pt-3 border-t border-[#e3e9f1]">
          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1"><span className="text-[11px] text-[#6b7778]">Fecha efectiva</span><input type="date" value={f.fecha_efectiva} onChange={(e) => set({ fecha_efectiva: e.target.value })} className={inp} /></label>
            <label className="flex flex-col gap-1"><span className="text-[11px] text-[#6b7778]">Hora efectiva</span><input type="time" value={f.hora_efectiva} onChange={(e) => set({ hora_efectiva: e.target.value })} className={inp} /></label>
          </div>
          <label className="flex flex-col gap-1"><span className="text-[11px] text-[#6b7778]">Observaciones</span><textarea rows={2} value={f.observaciones} onChange={(e) => set({ observaciones: e.target.value })} className={inp + " resize-y"} /></label>
          <div className="flex flex-wrap gap-2">
            <button disabled={busy} onClick={() => guardar("cumplida")} className="px-3 py-1.5 rounded-md bg-[#1f6b40] text-white text-xs font-medium">Registrar cumplida</button>
            <button disabled={busy} onClick={() => guardar("no_aplica")} className="px-3 py-1.5 rounded-md border border-[#dde5e4] bg-white text-xs">No aplica</button>
            <button disabled={busy} onClick={() => setOpen(false)} className="px-3 py-1.5 rounded-md text-xs text-[#5b6b80] inline-flex items-center gap-1"><X className="w-3.5 h-3.5" /> Cerrar</button>
          </div>
        </div>
      )}
    </div>
  );
}