import { useState } from "react";
import { CheckCircle2 } from "lucide-react";

const IN = "min-h-[44px] w-full rounded-md border border-[#cdd4d4] bg-white px-3 text-sm text-[#1c2526]";

// Campo con sugerencias de la base de camiones y conductores: al escribir las primeras letras muestra coincidencias.
// opciones: [{ id, titulo, detalle }]; elegido: registro vinculado (muestra un check).
export default function BuscaBase({ label, value, onChange, opciones, onPick, elegido, mayus = false, placeholder = "" }) {
  const [abierto, setAbierto] = useState(false);
  const ver = abierto && value.trim().length > 0 && opciones.length > 0 && !(elegido && opciones.length === 1 && opciones[0].id === elegido.id);
  return (
    <label className="flex flex-col gap-1 text-xs text-[#4b5b70] relative">
      <span className="flex items-center gap-1">{label}{elegido && <span className="inline-flex items-center gap-0.5 text-[#1f6b40]"><CheckCircle2 className="w-3.5 h-3.5" /> en la base</span>}</span>
      <input value={value} onChange={(e) => { onChange(e.target.value); setAbierto(true); }} onFocus={() => setAbierto(true)} onBlur={() => setTimeout(() => setAbierto(false), 150)}
        className={IN + (mayus ? " uppercase" : "")} placeholder={placeholder} autoComplete="off" />
      {ver && (
        <div className="absolute z-20 top-full mt-1 left-0 right-0 rounded-md border border-[#cdd4d4] bg-white shadow-lg max-h-60 overflow-auto">
          {opciones.slice(0, 8).map((o) => (
            <button key={o.id} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { onPick(o.id); setAbierto(false); }}
              className="w-full text-left px-3 py-2.5 hover:bg-[#eef4fb] border-b border-[#eef1f1] last:border-0">
              <div className="text-sm font-medium text-[#16386a]">{o.titulo}</div>
              {o.detalle && <div className="text-xs text-[#6b7778]">{o.detalle}</div>}
            </button>
          ))}
        </div>
      )}
    </label>
  );
}
