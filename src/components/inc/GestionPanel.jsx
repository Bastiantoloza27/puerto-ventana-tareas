import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { attempt } from "@/lib/safe";
import { inp, btnP } from "@/lib/coord";
import { ESTADOS_INC, TIPOS_INC, gestionesDe, ahora, tipoInc } from "@/lib/incidentes";

// Coordinación: confirma la clasificación, marca las gestiones del P-011 y deja el seguimiento.
export default function GestionPanel({ r, onSaved }) {
  const { user } = useAuth();
  const [txt, setTxt] = useState("");
  const [busy, setBusy] = useState(false);
  const hechas = r.gestiones || [];
  const guardar = async (data, texto) => {
    setBusy(true);
    const mov = { ...ahora(), texto, autor: user?.full_name || "", estado: data.estado || r.estado };
    const ok = await attempt(() => base44.entities.ReporteIncidente.update(r.id, { ...data, seguimiento: [...(r.seguimiento || []), mov] }), null, "No se pudo actualizar");
    setBusy(false);
    if (ok) onSaved();
    return ok;
  };
  const marcar = (k, l) => {
    const ya = hechas.find((g) => g.clave === k);
    guardar({ gestiones: ya ? hechas.filter((g) => g.clave !== k) : [...hechas, { clave: k, ...ahora(), autor: user?.full_name || "" }] }, (ya ? "Gestión desmarcada: " : "Gestión realizada: ") + l);
  };
  return (
    <div className="flex flex-col gap-4 rounded-lg bg-[#f5f8fc] border border-[#e3e9f1] p-4">
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium">Estado {busy && <Loader2 className="inline w-3 h-3 animate-spin ml-1" />}</span>
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(ESTADOS_INC).map(([k, [l, cls]]) => <button key={k} disabled={busy} onClick={() => k !== r.estado && guardar({ estado: k, ...(k === "cerrado" ? { cerrado_fecha: ahora().fecha } : {}) }, `Estado: ${l}`)} className={"px-3 py-1.5 rounded-md text-xs font-medium border " + (r.estado === k ? cls + " border-transparent" : "bg-white border-[#dde5e4] text-[#5b6b80]")}>{l}</button>)}
        </div>
      </div>
      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-medium">Clasificación confirmada</span>
        <select value={r.tipo_confirmado || ""} disabled={busy} onChange={(e) => e.target.value && guardar({ tipo_confirmado: e.target.value }, `Clasificación confirmada: ${tipoInc(e.target.value)}`)} className={inp}>
          <option value="">Sin confirmar</option>{TIPOS_INC.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
      </label>
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium">Gestiones del procedimiento</span>
        {gestionesDe(r).map(([k, l, plazo]) => {
          const g = hechas.find((x) => x.clave === k);
          return (
            <button key={k} disabled={busy} onClick={() => marcar(k, l)} className="flex items-start gap-2.5 text-left rounded-md bg-white border border-[#dde5e4] px-3 py-2 hover:border-[#2a64b8]">
              <span className={"w-4 h-4 mt-0.5 rounded border grid place-items-center flex-none " + (g ? "bg-[#2a64b8] border-[#2a64b8]" : "border-[#9aa5a6]")}>{g && <Check className="w-3 h-3 text-white" />}</span>
              <span className="flex-1 text-sm">{l}<span className="block text-xs text-[#6b7778]">{g ? `Hecho ${g.fecha.slice(8)}-${g.fecha.slice(5, 7)} ${g.hora} · ${g.autor}` : `Plazo: ${plazo}`}</span></span>
            </button>
          );
        })}
      </div>
      <div className="flex gap-2">
        <input value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Comentario de seguimiento visible para quien reportó" className={inp} />
        <button disabled={busy || !txt.trim()} onClick={async () => (await guardar({}, txt.trim())) && setTxt("")} className={btnP}>Agregar</button>
      </div>
    </div>
  );
}