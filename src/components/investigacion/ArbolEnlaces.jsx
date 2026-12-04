import { X } from "lucide-react";
import { inp } from "@/lib/coord";

// Antecedentes necesarios para que ocurriera un hecho.
export default function ArbolEnlaces({ hecho, n, hechos, num, antecedentes, onChange }) {
  const libres = hechos.filter((h) => h.id !== hecho.id && !antecedentes.some((a) => a.id === h.id));
  return (
    <div className="rounded-lg border border-[#dde5e4] p-3 flex flex-col gap-2">
      <div className="text-sm"><span className="font-mono text-[#2a64b8] mr-1.5">{n}.</span>{hecho.texto}</div>
      <div className="text-xs text-[#6b7778]">¿Qué antecedente fue necesario para que ocurriera? ¿Fue necesario otro?</div>
      <div className="flex flex-wrap gap-1.5">
        {antecedentes.map((a) => (
          <span key={a.id} className="inline-flex items-center gap-1.5 text-xs rounded-full border border-[#cdd4d4] bg-white pl-2.5 pr-1 py-1">
            Hecho {num[a.id]}
            <label className="inline-flex items-center gap-1 text-[#5b6b80]"><input type="checkbox" checked={!!a.aparente} onChange={(e) => onChange(antecedentes.map((x) => (x.id === a.id ? { ...x, aparente: e.target.checked } : x)))} /> aparente</label>
            <button onClick={() => onChange(antecedentes.filter((x) => x.id !== a.id))} aria-label="Quitar antecedente" className="p-0.5 rounded-full hover:bg-[#f6e4e0]"><X className="w-3 h-3 text-[#9b3b2e]" /></button>
          </span>
        ))}
        {libres.length > 0 && (
          <select value="" onChange={(e) => e.target.value && onChange([...antecedentes, { id: e.target.value, aparente: false }])} className={inp + " !w-auto !py-1.5 text-xs"}>
            <option value="">+ Agregar antecedente</option>
            {libres.map((h) => <option key={h.id} value={h.id}>{num[h.id]}. {h.texto.slice(0, 60)}</option>)}
          </select>
        )}
      </div>
    </div>
  );
}