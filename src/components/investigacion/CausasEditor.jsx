import { Plus, Trash2 } from "lucide-react";
import { inp, btnS } from "@/lib/coord";
import MatrizPicker from "@/components/investigacion/MatrizPicker";

// Causa asociada a cada hecho del árbol, codificada con la matriz del Anexo 3.
export default function CausasEditor({ causas, hechos, onChange }) {
  const num = Object.fromEntries(hechos.map((h, i) => [h.id, i + 1]));
  const cambiar = (i, p) => onChange(causas.map((c, j) => (j === i ? { ...c, ...p } : c)));
  return (
    <div className="flex flex-col gap-2">
      {causas.map((c, i) => (
        <div key={c.id} className="rounded-lg border border-[#dde5e4] p-3 grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_auto] gap-2 items-start">
          <select value={c.hecho_id} onChange={(e) => cambiar(i, { hecho_id: e.target.value })} className={inp}>
            <option value="">Hecho…</option>
            {hechos.map((h) => <option key={h.id} value={h.id}>{num[h.id]}. {h.texto.slice(0, 70)}</option>)}
          </select>
          <div className="flex flex-col gap-2 min-w-0">
            <MatrizPicker codigo={c.codigo} glosa={c.glosa} onChange={(p) => cambiar(i, p)} />
            {c.codigo === "7999" && <input value={c.detalle || ""} onChange={(e) => cambiar(i, { detalle: e.target.value })} placeholder="Especificar el factor" className={inp} />}
          </div>
          <button onClick={() => onChange(causas.filter((_, j) => j !== i))} aria-label="Quitar causa" className="p-2 rounded-md hover:bg-[#f6e4e0] justify-self-end"><Trash2 className="w-4 h-4 text-[#9b3b2e]" /></button>
        </div>
      ))}
      <button onClick={() => onChange([...causas, { id: crypto.randomUUID(), hecho_id: "", codigo: "", glosa: "" }])} className={btnS + " self-start"}><Plus className="w-4 h-4" /> Agregar causa</button>
    </div>
  );
}