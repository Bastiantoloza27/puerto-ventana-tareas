import { useState } from "react";
import { Ban, Loader2, RotateCcw } from "lucide-react";
import { inp, btnS } from "@/lib/coord";
import { fechaCl } from "@/lib/investigacion";

// Jefatura: cerrar el expediente sin investigación cuando el caso no lo amerita (por ejemplo, causa ajena
// al trabajo), con un motivo obligatorio que queda en el historial. Se puede reabrir si fue un error.
export default function NoAmerita({ d, busy, run }) {
  const e = d.expediente;
  const [abierto, setAbierto] = useState(false);
  const [motivo, setMotivo] = useState("");
  const na = e.no_amerita || {};
  if (e.estado === "cerrado" && na.motivo) {
    return (
      <div className="flex flex-col gap-2">
        <div className="text-sm text-[#3c4849] rounded-md bg-[#eef1f1] px-3 py-2">
          <b>Cerrado sin investigación: no amerita.</b> {na.motivo}
          <div className="text-xs text-[#6b7778] mt-0.5">Registró {na.usuario} el {fechaCl(na.fecha)}.</div>
        </div>
        {d.puede_cerrar && (
          <button disabled={busy} onClick={() => run("reabrir_no_amerita", { id: e.id }, "Expediente reabierto")} className={btnS + " self-start disabled:opacity-50"}>
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <RotateCcw className="w-4 h-4" />} Reabrir expediente
          </button>
        )}
      </div>
    );
  }
  if (!d.puede_cerrar || e.estado === "cerrado") return null;
  if (!abierto) {
    return (
      <button type="button" onClick={() => setAbierto(true)} className="self-start text-sm text-[#5b6b80] hover:text-[#16386a] inline-flex items-center gap-1.5">
        <Ban className="w-4 h-4" /> Cerrar como «No amerita investigación»
      </button>
    );
  }
  return (
    <div className="rounded-lg border border-[#dde5e4] bg-white p-3 flex flex-col gap-2">
      <div className="text-sm font-medium text-[#16386a]">Cerrar como «No amerita investigación»</div>
      <div className="text-xs text-[#6b7778]">El expediente queda cerrado y en solo lectura, con el motivo en el historial y en el seguimiento del reporte.</div>
      <textarea rows={2} value={motivo} onChange={(ev) => setMotivo(ev.target.value)} placeholder="Motivo (obligatorio), por ejemplo: molestia por patología propia del trabajador, causa ajena al trabajo" className={inp} />
      <div className="flex flex-wrap gap-2">
        <button disabled={busy || !motivo.trim()} onClick={async () => { if (await run("no_amerita", { id: e.id, motivo: motivo.trim() }, "Expediente cerrado: no amerita investigación")) setAbierto(false); }} className={btnS + " disabled:opacity-50"}>
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Ban className="w-4 h-4" />} Cerrar expediente
        </button>
        <button type="button" onClick={() => setAbierto(false)} className="text-sm text-[#5b6b80]">Cancelar</button>
      </div>
    </div>
  );
}
