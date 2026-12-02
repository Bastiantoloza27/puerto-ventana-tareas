import { useState } from "react";
import { Loader2, Info } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { attempt } from "@/lib/safe";
import { inp, btnP } from "@/lib/coord";
import { ESTADOS_INC, TIPOS_INC, gestionesDe, gestionDe, tipoInc } from "@/lib/incidentes";
import GestionItem from "@/components/inc/GestionItem";

// Coordinación: clasificación, estado, gestiones del P-011 y seguimiento.
// Dejar constancia aquí no envía nada a ninguna autoridad externa.
export default function GestionPanel({ r, onSaved }) {
  const [txt, setTxt] = useState("");
  const [busy, setBusy] = useState(false);

  const guardar = async (cuerpo, okTitle) => {
    setBusy(true);
    const res = await attempt(() => base44.functions.invoke("gestionarIncidente", { id: r.id, ...cuerpo }), okTitle, "No se pudo registrar");
    setBusy(false);
    if (res) onSaved();
    return !!res;
  };

  if (r.anulado) {
    return (
      <div className="rounded-lg bg-[#f6e4e0] border border-[#e3c9c3] p-4 text-sm text-[#7d2a1f]">
        <b>Reporte anulado.</b> {r.anulacion?.motivo}<br />
        <span className="text-xs">Anulado por {r.anulacion?.usuario} el {r.anulacion?.fecha} a las {r.anulacion?.hora}. Se conserva completo, con su historial.</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 rounded-lg bg-[#f5f8fc] border border-[#e3e9f1] p-4">
      <div className="flex gap-2 text-xs text-[#5b6b80]">
        <Info className="w-3.5 h-3.5 flex-none mt-0.5" />
        <span>Registro de gestión: dejar constancia de una notificación no la envía a Capitanía, Inspección del Trabajo ni SEREMI.</span>
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium">Estado {busy && <Loader2 className="inline w-3 h-3 animate-spin ml-1" />}</span>
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(ESTADOS_INC).map(([k, [l, cls]]) => (
            <button key={k} disabled={busy} onClick={() => k !== r.estado && guardar({ patch: { estado: k } }, `Estado: ${l}`)}
              className={"px-3 py-1.5 rounded-md text-xs font-medium border " + (r.estado === k ? cls + " border-transparent" : "bg-white border-[#dde5e4] text-[#5b6b80]")}>{l}</button>
          ))}
        </div>
      </div>
      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-medium">Clasificación confirmada</span>
        <select value={r.tipo_confirmado || ""} disabled={busy} onChange={(e) => e.target.value && guardar({ patch: { tipo_confirmado: e.target.value } }, `Clasificación: ${tipoInc(e.target.value)}`)} className={inp}>
          <option value="">Sin confirmar</option>{TIPOS_INC.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
      </label>
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium">Gestiones del procedimiento</span>
        {gestionesDe(r).map((g) => (
          <GestionItem key={g.clave} g={g} rec={gestionDe(r, g.clave)} busy={busy} onSave={(x) => guardar({ gestion: x })} />
        ))}
      </div>
      <div className="flex gap-2">
        <input value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Comentario de seguimiento visible para quien reportó" className={inp} />
        <button disabled={busy || !txt.trim()} onClick={async () => (await guardar({ comentario: txt.trim() })) && setTxt("")} className={btnP}>Agregar</button>
      </div>
    </div>
  );
}