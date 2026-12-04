import { useState } from "react";
import { Loader2, Save, CheckCircle2, FileDown, Trash2 } from "lucide-react";
import { btnP, btnS } from "@/lib/coord";
import { attempt } from "@/lib/safe";
import { descargarPdf } from "@/lib/fiscPdf";

// Barra de acciones fija al pie: borrador, finalizar, informe PDF.
export default function FiscBarra({ f, recId, editable, dirty, busy, onGuardar, onEliminar }) {
  const [pdf, setPdf] = useState(false);
  const bajar = async () => { setPdf(true); await attempt(() => descargarPdf(f), null, "No se pudo generar el PDF"); setPdf(false); };
  return (
    <div className="sticky bottom-[calc(env(safe-area-inset-bottom)+68px)] md:bottom-4 z-20 rounded-xl bg-white/95 backdrop-blur border border-[#dde5e4] shadow-[0_8px_24px_-12px_rgba(15,35,64,.35)] p-2.5 md:p-3 flex flex-wrap items-center gap-2">
      {editable && (
        <>
          <button disabled={!!busy} onClick={() => onGuardar(false)} className={btnS + " min-h-[46px] flex-1 md:flex-none justify-center"}>
            {busy === "save" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Guardar borrador
          </button>
          <button disabled={!!busy} onClick={() => onGuardar(true)} className={btnP + " min-h-[46px] flex-1 md:flex-none"}>
            {busy === "fin" ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />} Finalizar
          </button>
          {recId && <button disabled={!!busy} onClick={onEliminar} className="min-h-[46px] px-3 text-sm text-[#9b2c1f] inline-flex items-center gap-1.5 hover:bg-[#fbeceb] rounded-md"><Trash2 className="w-4 h-4" /><span className="hidden md:inline">Eliminar borrador</span></button>}
        </>
      )}
      {editable && dirty && <span className="hidden md:inline text-xs text-[#6b7778]">Cambios sin guardar</span>}
      {recId && !dirty && (
        <button disabled={pdf} onClick={bajar} className={(editable ? btnS : btnP) + " min-h-[46px] md:ml-auto flex-1 md:flex-none justify-center"}>
          {pdf ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />} Informe PDF
        </button>
      )}
    </div>
  );
}