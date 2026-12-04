import { Plus, Trash2 } from "lucide-react";
import { inp, btnS } from "@/lib/coord";

// Listado de hechos: concretos, demostrables y sin juicios de valor.
export default function HechosEditor({ hechos, onChange }) {
  const cambiar = (i, k, v) => onChange(hechos.map((h, j) => (j === i ? { ...h, [k]: v } : h)));
  return (
    <div className="flex flex-col gap-2">
      {hechos.map((h, i) => (
        <div key={h.id} className="grid grid-cols-[28px_1fr_auto] sm:grid-cols-[28px_1fr_190px_auto] gap-2 items-start">
          <span className="font-mono text-sm text-[#2a64b8] pt-2.5 text-right">{i + 1}.</span>
          <textarea rows={2} value={h.texto} onChange={(e) => cambiar(i, "texto", e.target.value)} placeholder="Quién hizo qué, cómo, con qué, dónde y cuándo" className={inp} />
          <select value={h.tipo || "variacion"} onChange={(e) => cambiar(i, "tipo", e.target.value)} className={inp + " col-start-2 sm:col-start-auto"}>
            <option value="variacion">Hecho o variación</option>
            <option value="permanente">Hecho permanente</option>
          </select>
          <button onClick={() => onChange(hechos.filter((_, j) => j !== i))} aria-label={`Quitar hecho ${i + 1}`} className="p-2 rounded-md hover:bg-[#f6e4e0] row-start-1 col-start-3 sm:col-start-4"><Trash2 className="w-4 h-4 text-[#9b3b2e]" /></button>
        </div>
      ))}
      <button onClick={() => onChange([...hechos, { id: crypto.randomUUID(), texto: "", tipo: "variacion" }])} className={btnS + " self-start"}><Plus className="w-4 h-4" /> Agregar hecho</button>
    </div>
  );
}