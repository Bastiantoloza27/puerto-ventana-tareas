import { useState } from "react";
import { inp } from "@/lib/coord";
import useMatriz from "@/hooks/useMatriz";

// Buscador de causas en la matriz del Anexo 3 (por código o palabras de la glosa).
export default function MatrizPicker({ codigo, glosa, onChange }) {
  const matriz = useMatriz();
  const [q, setQ] = useState("");
  const [abierto, setAbierto] = useState(false);
  const t = q.trim().toLowerCase();
  const res = (t ? matriz.filter((m) => m.c.startsWith(t) || m.g.toLowerCase().includes(t) || m.grupo.toLowerCase().includes(t)) : matriz).slice(0, 40);
  return (
    <div className="relative">
      <input
        value={abierto ? q : codigo ? `${codigo} · ${glosa}` : ""}
        onFocus={() => { setAbierto(true); setQ(""); }}
        onBlur={() => setTimeout(() => setAbierto(false), 150)}
        onChange={(e) => setQ(e.target.value)}
        placeholder={matriz.length ? "Buscar causa por código o palabra (Anexo 3)" : "Cargando matriz…"}
        className={inp}
      />
      {abierto && (
        <div className="absolute z-20 mt-1 w-full max-h-72 overflow-y-auto rounded-md border border-[#cdd4d4] bg-white shadow-lg">
          {!res.length && <div className="p-3 text-xs text-[#6b7778]">Sin resultados. Si no calza en ningún grupo, usa el 7999.</div>}
          {res.map((m) => (
            <button key={m.c} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { onChange({ codigo: m.c, glosa: m.g }); setAbierto(false); }} className="w-full text-left px-3 py-2 hover:bg-[#eef3fa] border-b border-[#eef1f1] last:border-0">
              <div className="text-sm"><span className="font-mono text-[#2a64b8] mr-1.5">{m.c}</span>{m.g}</div>
              <div className="text-[11px] text-[#6b7778]">{m.grupo}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}