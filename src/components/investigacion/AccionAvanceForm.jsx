import { useState } from "react";
import { Loader2, Save, Send } from "lucide-react";
import { inp, btnP, btnS } from "@/lib/coord";
import useAccionInv from "@/hooks/useAccionInv";
import EvidenceList from "@/components/apr/EvidenceList";

// Avance de una medida y solicitud de cierre por parte del responsable.
export default function AccionAvanceForm({ expId, a, onSaved }) {
  const [v, setV] = useState({ ejecucion_fecha: a.ejecucion_fecha || "", aplicada: a.aplicada || "", razones: a.razones || "", avance_obs: a.avance_obs || "", evidencias: a.evidencias || [] });
  const { busy, run } = useAccionInv(onSaved);
  const set = (k) => (e) => setV((p) => ({ ...p, [k]: e.target.value }));
  const enviar = (solicitar) => run("accion_avance", { id: expId, accion_id: a.id, ...v, solicitar }, solicitar ? "Cierre solicitado al Comité Paritario" : "Avance guardado");
  return (
    <div className="rounded-lg bg-[#f5f8fc] border border-[#dde5e4] p-3 flex flex-col gap-3">
      <div className="grid sm:grid-cols-2 gap-3">
        <label className="flex flex-col gap-1"><span className="text-xs font-medium">Fecha real de implementación</span><input type="date" value={v.ejecucion_fecha} onChange={set("ejecucion_fecha")} className={inp} /></label>
        <label className="flex flex-col gap-1"><span className="text-xs font-medium">¿Se aplicó?</span>
          <select value={v.aplicada} onChange={set("aplicada")} className={inp}><option value="">Sin indicar</option><option value="si">Sí</option><option value="no">No</option></select>
        </label>
        {v.aplicada === "no" && <label className="flex flex-col gap-1 sm:col-span-2"><span className="text-xs font-medium">Razones de la no implementación o demora</span><textarea rows={2} value={v.razones} onChange={set("razones")} className={inp} /></label>}
        <label className="flex flex-col gap-1 sm:col-span-2"><span className="text-xs font-medium">Cómo se dio cumplimiento</span><textarea rows={2} value={v.avance_obs} onChange={set("avance_obs")} className={inp} /></label>
      </div>
      <div className="flex flex-col gap-1.5"><span className="text-xs font-medium">Evidencias de ejecución</span>
        <EvidenceList items={v.evidencias} editable onAdd={(n) => setV((p) => ({ ...p, evidencias: [...p.evidencias, ...n] }))} onRemove={(i) => setV((p) => ({ ...p, evidencias: p.evidencias.filter((_, j) => j !== i) }))} />
      </div>
      <div className="flex flex-wrap gap-2">
        <button disabled={busy} onClick={() => enviar(false)} className={btnS}><Save className="w-4 h-4" /> Guardar avance</button>
        <button disabled={busy} onClick={() => enviar(true)} className={btnP}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Solicitar cierre</button>
      </div>
    </div>
  );
}