import { useState } from "react";
import { CheckCircle2, RotateCcw, Camera, Loader2, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { inp, btnP, btnS } from "@/lib/coord";
import { attempt } from "@/lib/safe";
import { uploadFiles } from "@/lib/aprActions";
import { fis } from "@/lib/fiscalizacion";

// Marcar una acción correctiva como cumplida (con observación y evidencia) o reabrirla (con motivo).
export default function CerrarAccion({ fid, a, onDone }) {
  const reabrir = a.estado === "cumplida";
  const [open, setOpen] = useState(false);
  const [obs, setObs] = useState("");
  const [evid, setEvid] = useState([]);
  const [busy, setBusy] = useState("");
  const subir = async (e) => {
    const files = [...(e.target.files || [])];
    e.target.value = "";
    if (!files.length) return;
    setBusy("foto");
    const s = await attempt(() => uploadFiles(files), null, "No se pudo subir la foto");
    setBusy("");
    if (s) setEvid((p) => [...p, ...s]);
  };
  const enviar = async () => {
    setBusy("save");
    const r = await attempt(() => fis("seguimiento", { id: fid, accion_id: a.id, estado: reabrir ? "pendiente" : "cumplida", obs, evidencias: evid }), reabrir ? "Acción reabierta" : "Acción marcada como cumplida");
    setBusy("");
    if (r) { setOpen(false); setObs(""); setEvid([]); onDone?.(r); }
  };
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={btnS + " min-h-[42px] justify-center"}>
        {reabrir ? <><RotateCcw className="w-4 h-4" /> Reabrir</> : <><CheckCircle2 className="w-4 h-4" /> Marcar cumplida</>}
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{reabrir ? "Reabrir acción correctiva" : "Registrar cumplimiento"}</DialogTitle>
            <DialogDescription>{a.accion}</DialogDescription>
          </DialogHeader>
          <textarea rows={3} value={obs} onChange={(e) => setObs(e.target.value)} placeholder={reabrir ? "Motivo de la reapertura" : "¿Cómo se dio cumplimiento a la acción?"} className={inp + " text-base md:text-sm resize-y"} />
          {!reabrir && (
            <div className="flex flex-wrap items-center gap-2">
              <label className={btnS + " min-h-[44px] cursor-pointer"}>
                {busy === "foto" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />} Foto de evidencia
                <input type="file" accept="image/*,application/pdf" multiple className="hidden" onChange={subir} disabled={!!busy} />
              </label>
              {evid.map((e, i) => (
                <span key={e.uri} className="inline-flex items-center gap-1 text-xs bg-[#f5f8fc] border border-[#e3e9f1] rounded-full px-2.5 py-1">
                  {e.name}<button type="button" onClick={() => setEvid(evid.filter((_, j) => j !== i))} aria-label="Quitar"><X className="w-3 h-3" /></button>
                </span>
              ))}
            </div>
          )}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className={btnS + " min-h-[44px]"}>Cancelar</button>
            <button type="button" disabled={!!busy || obs.trim().length < 3} onClick={enviar} className={btnP + " min-h-[44px]"}>
              {busy === "save" && <Loader2 className="w-4 h-4 animate-spin" />} {reabrir ? "Reabrir" : "Confirmar cumplimiento"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}