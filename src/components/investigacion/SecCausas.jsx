import { useState } from "react";
import { Loader2, Save, Plus } from "lucide-react";
import { btnP, btnS } from "@/lib/coord";
import useAccionInv from "@/hooks/useAccionInv";
import Bloque from "@/components/investigacion/Bloque";
import CausasEditor from "@/components/investigacion/CausasEditor";
import AccionFila from "@/components/investigacion/AccionFila";
import { AvisoAnalisisNA } from "@/components/investigacion/AnalisisNoAplica";

// R2 · Determinación de causas y medidas de control (plan de acciones correctivas y preventivas).
export default function SecCausas({ d, refresh }) {
  const e = d.expediente;
  const hechos = e.analisis?.hechos || [];
  const [causas, setCausas] = useState(e.causas || []);
  const [acciones, setAcciones] = useState(e.acciones || []);
  const [dirty, setDirty] = useState(false);
  const { busy, run } = useAccionInv(refresh);
  const num = Object.fromEntries(hechos.map((h, i) => [h.id, i + 1]));
  const opciones = causas.filter((c) => c.codigo).map((c) => [c.id, `Hecho ${num[c.hecho_id] || "?"} · ${c.codigo} ${c.glosa.slice(0, 60)}`]);
  const setC = (v) => { setCausas(v); setDirty(true); };
  const setA = (v) => { setAcciones(v); setDirty(true); };
  const guardar = async () => { if (await run("causas", { id: e.id, causas, acciones }, "Causas y medidas guardadas")) setDirty(false); };
  if (!hechos.length) return e.analisis_na?.activo ? <AvisoAnalisisNA e={e} /> : <div className="text-sm text-[#6b7778]">Primero registra el listado de hechos y arma el árbol de causas.</div>;
  return (
    <div className="flex flex-col gap-6">
      <AvisoAnalisisNA e={e} />
      <Bloque titulo="Causas asociadas" nota="Conviene actuar sobre los hechos más cercanos a los extremos de cada rama del árbol: así se previene toda la rama. Código y glosa según el Anexo 3 (pág. 20) del P-011-SGI.">
        <CausasEditor causas={causas} hechos={hechos} onChange={setC} />
      </Bloque>
      <Bloque titulo="Plan de acciones correctivas y preventivas" nota="Cada medida queda con su responsable y plazo. El seguimiento se habilita cuando Jefatura valida el informe.">
        {acciones.map((a, i) => (
          <AccionFila key={a.id} a={a} n={i + 1} opcionesCausa={opciones} onChange={(x) => setA(acciones.map((y, j) => (j === i ? x : y)))} onRemove={() => setA(acciones.filter((_, j) => j !== i))} />
        ))}
        <button onClick={() => setA([...acciones, { id: crypto.randomUUID(), tipo: "correctiva" }])} className={btnS + " self-start"}><Plus className="w-4 h-4" /> Agregar medida</button>
      </Bloque>
      <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#e3e9f1]">
        <button disabled={busy || !dirty} onClick={guardar} className={btnP}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Guardar causas y medidas</button>
        <span className="text-xs text-[#6b7778]">{dirty ? "Hay cambios sin guardar" : "Sin cambios pendientes"}</span>
      </div>
    </div>
  );
}