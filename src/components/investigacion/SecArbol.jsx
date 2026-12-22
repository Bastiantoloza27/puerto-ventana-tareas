import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { inp, btnP } from "@/lib/coord";
import { hayCiclo } from "@/lib/arbol";
import useAccionInv from "@/hooks/useAccionInv";
import Bloque from "@/components/investigacion/Bloque";
import ArbolGrafico from "@/components/investigacion/ArbolGrafico";
import ArbolEnlaces from "@/components/investigacion/ArbolEnlaces";
import { AvisoAnalisisNA } from "@/components/investigacion/AnalisisNoAplica";

// R2 · Esquema del árbol de causas, construido desde el último hecho hacia atrás.
export default function SecArbol({ d, refresh }) {
  const e = d.expediente;
  const base = e.analisis?.hechos || [];
  const [enlaces, setEnlaces] = useState({});
  const [finalId, setFinalId] = useState(e.analisis?.final_id || "");
  const [dirty, setDirty] = useState(false);
  const { busy, run } = useAccionInv(refresh);
  const hechos = base.map((h) => ({ ...h, antecedentes: enlaces[h.id] ?? h.antecedentes ?? [] }));
  const num = Object.fromEntries(hechos.map((h, i) => [h.id, i + 1]));
  const ciclo = hayCiclo(hechos);
  const guardar = async () => {
    const mapa = Object.fromEntries(hechos.map((h) => [h.id, h.antecedentes]));
    if (await run("arbol", { id: e.id, final_id: finalId, enlaces: mapa }, "Árbol de causas guardado")) { setDirty(false); setEnlaces({}); }
  };
  if (!base.length) return e.analisis_na?.activo ? <AvisoAnalisisNA e={e} /> : <div className="text-sm text-[#6b7778]">Primero registra y guarda el listado de hechos en «Relato y listado de hechos».</div>;
  return (
    <div className="flex flex-col gap-6">
      <AvisoAnalisisNA e={e} />
      <Bloque titulo="Esquema" nota="Validación: si un hecho no se hubiese producido, ¿habría ocurrido la consecuencia? La respuesta siempre debe ser no.">
        <ArbolGrafico hechos={hechos} finalId={finalId} />
      </Bloque>
      <Bloque titulo="¿Cuál es el último hecho?" nota="Corresponde a la lesión o daño.">
        <select value={finalId} onChange={(x) => { setFinalId(x.target.value); setDirty(true); }} className={inp}>
          <option value="">Elegir…</option>
          {hechos.map((h) => <option key={h.id} value={h.id}>{num[h.id]}. {h.texto.slice(0, 90)}</option>)}
        </select>
      </Bloque>
      <Bloque titulo="Vinculaciones entre hechos">
        {hechos.map((h) => (
          <ArbolEnlaces key={h.id} hecho={h} n={num[h.id]} hechos={hechos} num={num} antecedentes={h.antecedentes} onChange={(a) => { setEnlaces((p) => ({ ...p, [h.id]: a })); setDirty(true); }} />
        ))}
      </Bloque>
      <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#e3e9f1]">
        <button disabled={busy || !dirty || ciclo} onClick={guardar} className={btnP}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Guardar árbol</button>
        <span className={"text-xs " + (ciclo ? "text-[#9b3b2e]" : "text-[#6b7778]")}>{ciclo ? "Hay un ciclo: un hecho termina siendo antecedente de sí mismo" : dirty ? "Hay cambios sin guardar" : "Sin cambios pendientes"}</span>
      </div>
    </div>
  );
}