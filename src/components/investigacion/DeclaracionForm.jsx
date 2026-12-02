import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { attempt } from "@/lib/safe";
import { chipCls } from "@/lib/apr";
import { inp, btnP, btnS } from "@/lib/coord";
import { inv, DECLARANTE, DESCRIPCION } from "@/lib/investigacion";
import EvidenceList from "@/components/apr/EvidenceList";
import Bloque from "@/components/investigacion/Bloque";
import Campos from "@/components/investigacion/Campos";

// R1 · Declaración de testigos y afectados.
export default function DeclaracionForm({ id, inc, inicial, onClose, onSaved }) {
  const [tipo, setTipo] = useState(inicial.tipo || "testigo");
  const [v, setV] = useState(inicial.datos || { hora_accidente: inc.hora || "", ubicacion: inc.lugar || "" });
  const [adj, setAdj] = useState(inicial.adjuntos || []);
  const [busy, setBusy] = useState(false);
  const set = (k, val) => setV((p) => ({ ...p, [k]: val }));
  const guardar = async () => {
    setBusy(true);
    const ok = await attempt(() => inv("declaracion", { id, declaracion: { id: inicial.id, tipo, datos: v, adjuntos: adj } }), "Declaración guardada");
    setBusy(false);
    if (ok) onSaved();
  };
  return (
    <div className="flex flex-col gap-6">
      <div className="flex gap-2">
        {[["testigo", "Testigo"], ["afectado", "Afectado"]].map(([k, l]) => <button key={k} type="button" onClick={() => setTipo(k)} className={chipCls(tipo === k)}>{l}</button>)}
      </div>
      <Bloque titulo="1 · Antecedentes del declarante"><Campos campos={DECLARANTE} valores={v} onChange={set} /></Bloque>
      <Bloque titulo="2 · Descripción del accidente o incidente"><Campos campos={DESCRIPCION} valores={v} onChange={set} /></Bloque>
      <Bloque titulo="3 · Declaración">
        <textarea rows={10} value={v.declaracion || ""} onChange={(e) => set("declaracion", e.target.value)} className={inp} />
      </Bloque>
      <Bloque titulo="4 · Autentificación" nota="El R1 lleva nombre, firma y huella dactilar del declarante. Adjunta aquí el original firmado (se guarda de forma privada).">
        <EvidenceList items={adj} editable onAdd={(n) => setAdj((a) => [...a, ...n])} onRemove={(i) => setAdj((a) => a.filter((_, j) => j !== i))} />
      </Bloque>
      <div className="flex gap-2 pt-4 border-t border-[#e3e9f1]">
        <button disabled={busy} onClick={guardar} className={btnP}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Guardar declaración</button>
        <button onClick={onClose} className={btnS}>Volver sin guardar</button>
      </div>
    </div>
  );
}