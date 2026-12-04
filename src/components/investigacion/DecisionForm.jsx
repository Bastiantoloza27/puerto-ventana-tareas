import { useState } from "react";
import { Loader2, CheckCircle2, Undo2 } from "lucide-react";
import { inp, btnP, btnS } from "@/lib/coord";

// Decisión con observaciones: aprobar o devolver. Las observaciones quedan registradas.
export default function DecisionForm({ titulo, aprobar = "Validar", devolver = "Observar y devolver", busy, onDecide }) {
  const [obs, setObs] = useState("");
  return (
    <div className="rounded-lg border border-[#c9d6ea] bg-[#f5f8fc] p-3 flex flex-col gap-2">
      <div className="text-sm font-medium text-[#16386a]">{titulo}</div>
      <textarea rows={2} value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Observaciones (obligatorias para devolver)" className={inp} />
      <div className="flex flex-wrap gap-2">
        <button disabled={busy} onClick={() => onDecide("aprobado", obs)} className={btnP}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />} {aprobar}</button>
        <button disabled={busy || !obs.trim()} onClick={() => onDecide("observado", obs)} className={btnS + " disabled:opacity-50"}><Undo2 className="w-4 h-4" /> {devolver}</button>
      </div>
    </div>
  );
}