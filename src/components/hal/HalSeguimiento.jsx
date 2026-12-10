import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { attempt } from "@/lib/safe";
import { hal, inp, lbl } from "@/lib/hallazgos";

// Estado de avance, responsable, plazo y comentario opcional.
export default function HalSeguimiento({ h, refresh }) {
  const [d, setD] = useState({ estado: h.estado, responsable: h.responsable || "", plazo: h.plazo || "", comentario: "" });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setD((p) => ({ ...p, [k]: e.target.value }));
  const guardar = async () => {
    setBusy(true);
    const ok = await attempt(() => hal("seguimiento", { id: h.id, ...d }), "Seguimiento actualizado");
    setBusy(false);
    if (ok) { setD((p) => ({ ...p, comentario: "" })); refresh(); }
  };
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2">
        {[["abierto", "Abierto"], ["en_proceso", "En proceso"]].map(([k, l]) => (
          <button key={k} type="button" onClick={() => setD((p) => ({ ...p, estado: k }))} className={"min-h-[46px] rounded-md text-sm font-medium border transition-colors " + (d.estado === k ? "bg-[#16386a] text-white border-[#16386a]" : "bg-white text-[#16386a] border-[#cdd4d4] hover:border-[#2a64b8]")}>{l}</button>
        ))}
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <label className="flex flex-col gap-1.5"><span className={lbl}>Responsable</span><input value={d.responsable} onChange={set("responsable")} className={inp} /></label>
        <label className="flex flex-col gap-1.5"><span className={lbl}>Plazo</span><input type="date" value={d.plazo} onChange={set("plazo")} className={inp} /></label>
      </div>
      <label className="flex flex-col gap-1.5"><span className={lbl}>Comentario (opcional)</span><textarea rows={2} value={d.comentario} onChange={set("comentario")} placeholder="Avance, gestiones realizadas…" className={inp + " py-2.5"} /></label>
      <button onClick={guardar} disabled={busy} className="self-start min-h-[46px] px-5 rounded-md bg-[#2a64b8] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#16386a] disabled:opacity-50 transition-colors">
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Guardar seguimiento
      </button>
    </div>
  );
}