import { useState } from "react";
import { Ban, Loader2, Undo2 } from "lucide-react";
import { inp, btnS } from "@/lib/coord";
import { fechaCl } from "@/lib/investigacion";
import useAccionInv from "@/hooks/useAccionInv";

// Aviso en Árbol de causas y en Causas y medidas cuando el análisis no aplica.
export function AvisoAnalisisNA({ e }) {
  const na = e.analisis_na || {};
  if (!na.activo) return null;
  return (
    <div className="text-sm rounded-md bg-[#eef1f1] text-[#3c4849] px-3 py-2">
      <b>Análisis de causas: no aplica.</b> {na.motivo} No es necesario completar esta sección para enviar el informe.
    </div>
  );
}

// Marca del equipo: el análisis de causas no aplica (por ejemplo, patología propia sin factor organizacional).
// Con motivo, el informe se envía sin listado de hechos, árbol, causas ni medidas. El relato final sigue siendo obligatorio.
export default function AnalisisNoAplica({ d, refresh }) {
  const e = d.expediente;
  const na = e.analisis_na || {};
  const [abierto, setAbierto] = useState(false);
  const [motivo, setMotivo] = useState("");
  const { busy, run } = useAccionInv(refresh);
  if (na.activo) {
    return (
      <div className="rounded-lg border border-[#dde5e4] bg-[#f5f8fc] p-3 flex flex-wrap items-start gap-3">
        <div className="flex-1 min-w-[220px] text-sm">
          <b>Análisis de causas: no aplica.</b> {na.motivo}
          <div className="text-xs text-[#6b7778] mt-0.5">Marcó {na.usuario} el {fechaCl(na.fecha)}. El relato final sigue siendo obligatorio; el listado de hechos, el árbol, las causas y las medidas no.</div>
        </div>
        <button type="button" disabled={busy} onClick={() => run("analisis_no_aplica", { id: e.id, activo: false }, "El análisis de causas vuelve a ser obligatorio")} className={btnS + " disabled:opacity-50"}>
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Undo2 className="w-4 h-4" />} Quitar «No aplica»
        </button>
      </div>
    );
  }
  if (!abierto) {
    return (
      <button type="button" onClick={() => setAbierto(true)} className="self-start text-sm text-[#2a64b8] font-medium inline-flex items-center gap-1.5">
        <Ban className="w-4 h-4" /> Marcar el análisis de causas como «No aplica»
      </button>
    );
  }
  return (
    <div className="rounded-lg border border-[#dde5e4] bg-white p-3 flex flex-col gap-2">
      <div className="text-sm font-medium text-[#16386a]">Análisis de causas: no aplica</div>
      <div className="text-xs text-[#6b7778]">Úsalo cuando no corresponde árbol de causas ni medidas de control, por ejemplo una patología propia del trabajador sin factor organizacional. Queda en el historial y Jefatura lo revisa al validar.</div>
      <textarea rows={2} value={motivo} onChange={(ev) => setMotivo(ev.target.value)} placeholder="Motivo (obligatorio)" className={inp} />
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy || !motivo.trim()} onClick={async () => { if (await run("analisis_no_aplica", { id: e.id, activo: true, motivo: motivo.trim() }, "Análisis de causas marcado como no aplica")) setAbierto(false); }} className={btnS + " disabled:opacity-50"}>
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Ban className="w-4 h-4" />} Marcar «No aplica»
        </button>
        <button type="button" onClick={() => setAbierto(false)} className="text-sm text-[#5b6b80]">Cancelar</button>
      </div>
    </div>
  );
}
