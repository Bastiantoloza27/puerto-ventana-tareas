import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { attempt } from "@/lib/safe";
import { hal, inp } from "@/lib/hallazgos";

// Cierre del hallazgo cuando la condición quedó solucionada.
export default function HalCerrar({ h, refresh }) {
  const [abierto, setAbierto] = useState(false);
  const [obs, setObs] = useState("");
  const [busy, setBusy] = useState(false);
  const cerrar = async () => {
    setBusy(true);
    const ok = await attempt(() => hal("cerrar", { id: h.id, obs }), "Hallazgo cerrado");
    setBusy(false);
    if (ok) refresh();
  };
  if (!abierto) return (
    <button onClick={() => setAbierto(true)} className="w-full min-h-[50px] rounded-lg bg-[#1f6b40] text-white font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#17532f] transition-colors">
      <CheckCircle2 className="w-4 h-4" /> Cerrar hallazgo
    </button>
  );
  return (
    <div className="flex flex-col gap-3 animate-in fade-in duration-200">
      <div className="text-sm text-[#3c4849]">Confirma que la condición fue solucionada. Puedes indicar cómo se resolvió.</div>
      <textarea rows={2} value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Cómo se solucionó (opcional)" className={inp + " py-2.5"} />
      <div className="flex gap-2">
        <button onClick={cerrar} disabled={busy} className="flex-1 min-h-[48px] rounded-md bg-[#1f6b40] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />} Confirmar cierre
        </button>
        <button onClick={() => setAbierto(false)} className="min-h-[48px] px-4 rounded-md border border-[#cdd4d4] text-sm text-[#3c4849]">Cancelar</button>
      </div>
    </div>
  );
}