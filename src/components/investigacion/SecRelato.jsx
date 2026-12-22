import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { inp, btnP } from "@/lib/coord";
import useAccionInv from "@/hooks/useAccionInv";
import Bloque from "@/components/investigacion/Bloque";
import HechosEditor from "@/components/investigacion/HechosEditor";
import AnalisisNoAplica from "@/components/investigacion/AnalisisNoAplica";

// R2 · Construcción del relato: relato final y listado de hechos.
export default function SecRelato({ d, refresh }) {
  const e = d.expediente;
  const [relato, setRelato] = useState(e.analisis?.relato || "");
  const [hechos, setHechos] = useState((e.analisis?.hechos || []).map(({ id, texto, tipo }) => ({ id, texto, tipo })));
  const [dirty, setDirty] = useState(false);
  const { busy, run } = useAccionInv(refresh);
  const guardar = async () => { if (await run("relato", { id: e.id, relato, hechos }, "Relato guardado")) setDirty(false); };
  return (
    <div className="flex flex-col gap-6">
      <AnalisisNoAplica d={d} refresh={refresh} />
      <Bloque titulo="Relato final" nota="Narración cronológica, objetiva y detallada de los hechos, enfocada en el cómo y por qué ocurrió, sin buscar culpables. Incluye antecedentes, descripción del área, acciones y condiciones.">
        <textarea rows={8} value={relato} onChange={(x) => { setRelato(x.target.value); setDirty(true); }} className={inp} />
      </Bloque>
      <Bloque titulo={"Listado de hechos" + (e.analisis_na?.activo ? " · no aplica" : "")} nota="Solo hechos demostrables y comprobables: no se admiten juicios de valor, opiniones ni hipótesis. Marca como permanente lo que se mantiene en el tiempo (por ejemplo, un procedimiento inexistente). Estos hechos forman el árbol de causas.">
        <HechosEditor hechos={hechos} onChange={(h) => { setHechos(h); setDirty(true); }} />
      </Bloque>
      <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#e3e9f1]">
        <button disabled={busy || !dirty} onClick={guardar} className={btnP}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Guardar relato</button>
        <span className="text-xs text-[#6b7778]">{dirty ? "Hay cambios sin guardar" : "Sin cambios pendientes"}</span>
      </div>
    </div>
  );
}