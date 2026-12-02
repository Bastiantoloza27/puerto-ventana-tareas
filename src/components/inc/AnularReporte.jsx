import { useState } from "react";
import { Loader2, Ban } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { attempt } from "@/lib/safe";
import { inp } from "@/lib/coord";

// Jefatura anula un reporte en vez de eliminarlo: se conserva con su motivo y su historial.
export default function AnularReporte({ r, onSaved }) {
  const [open, setOpen] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [busy, setBusy] = useState(false);

  const anular = async () => {
    setBusy(true);
    const ok = await attempt(
      () => base44.functions.invoke("gestionarIncidente", { id: r.id, anular: { motivo: motivo.trim() } }),
      "Reporte anulado", "No se pudo anular"
    );
    setBusy(false);
    if (ok) { setOpen(false); setMotivo(""); onSaved(); }
  };

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 text-sm text-[#9b3b2e] hover:underline">
        <Ban className="w-3.5 h-3.5" /> Anular reporte
      </button>
    );
  }
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-[#e3c9c3] bg-[#fbf6f4] p-3">
      <span className="text-xs font-medium text-[#7d2a1f]">Motivo de la anulación</span>
      <textarea rows={2} value={motivo} onChange={(e) => setMotivo(e.target.value)} className={inp + " resize-y"} placeholder="Ej. reporte duplicado del mismo evento" />
      <div className="flex gap-2 justify-end">
        <button onClick={() => setOpen(false)} className="px-3 py-1.5 rounded-md text-xs text-[#5b6b80]">Cancelar</button>
        <button onClick={anular} disabled={busy || !motivo.trim()} className="px-3 py-1.5 rounded-md bg-[#9b3b2e] text-white text-xs font-medium inline-flex items-center gap-1.5">
          {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Ban className="w-3.5 h-3.5" />} Confirmar anulación
        </button>
      </div>
    </div>
  );
}