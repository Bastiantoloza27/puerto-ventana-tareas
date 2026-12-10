import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { attempt } from "@/lib/safe";
import { hal, inp, lbl } from "@/lib/hallazgos";
import HalFotos from "@/components/hal/HalFotos";

// Cierre administrativo: verificación en terreno + evidencia fotográfica del levantamiento.
export default function HalCerrar({ h, refresh }) {
  const [abierto, setAbierto] = useState(false);
  const [obs, setObs] = useState("");
  const [evidencias, setEvidencias] = useState([]);
  const [verificado, setVerificado] = useState(false);
  const [busy, setBusy] = useState(false);
  const listo = verificado && evidencias.length > 0;
  const cerrar = async () => {
    setBusy(true);
    const ok = await attempt(() => hal("cerrar", { id: h.id, obs, evidencias, verificado }), "Hallazgo cerrado");
    setBusy(false);
    if (ok) refresh();
  };
  if (!abierto) return (
    <button onClick={() => setAbierto(true)} className="w-full min-h-[50px] rounded-lg bg-[#1f6b40] text-white font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#17532f] transition-colors">
      <CheckCircle2 className="w-4 h-4" /> Verificar y cerrar hallazgo
    </button>
  );
  return (
    <div className="flex flex-col gap-3 animate-in fade-in duration-200">
      <div className={lbl}>Evidencia del levantamiento</div>
      <HalFotos fotos={evidencias} setFotos={setEvidencias} min={1} max={3} />
      <textarea rows={2} value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Cómo se solucionó y qué área lo resolvió (opcional)" className={inp + " py-2.5"} />
      <label className="flex items-start gap-2.5 text-sm text-[#3c4849] cursor-pointer min-h-[44px]">
        <input type="checkbox" checked={verificado} onChange={(e) => setVerificado(e.target.checked)} className="mt-0.5 w-5 h-5 accent-[#1f6b40] flex-none" />
        Verifiqué en terreno que la condición fue levantada.
      </label>
      <div className="flex gap-2">
        <button onClick={cerrar} disabled={!listo || busy} className="flex-1 min-h-[48px] rounded-md bg-[#1f6b40] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-40">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />} Cerrar formalmente
        </button>
        <button onClick={() => setAbierto(false)} className="min-h-[48px] px-4 rounded-md border border-[#cdd4d4] text-sm text-[#3c4849]">Cancelar</button>
      </div>
    </div>
  );
}