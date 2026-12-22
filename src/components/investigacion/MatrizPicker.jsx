import { useState } from "react";
import { inp } from "@/lib/coord";
import useMatriz, { FAMILIAS, GRUPOS } from "@/hooks/useMatriz";

const sinTilde = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Buscador de causas de la matriz: filtro por familia y subtítulo de la guía, más búsqueda por código
// o palabras de la glosa. Muestra todos los códigos que cumplen el filtro, agrupados por subtítulo.
export default function MatrizPicker({ codigo, glosa, onChange }) {
  const matriz = useMatriz();
  const [q, setQ] = useState("");
  const [familia, setFamilia] = useState("");
  const [grupo, setGrupo] = useState("");
  const [abierto, setAbierto] = useState(false);
  const t = sinTilde(q.trim());
  const grupos = GRUPOS.filter((g) => !familia || matriz.some((m) => m.familia === familia && m.grupo === g));
  const res = matriz.filter((m) => (!familia || m.familia === familia) && (!grupo || m.grupo === grupo)
    && (!t || m.c.startsWith(t) || sinTilde(m.g).includes(t) || sinTilde(m.grupo).includes(t)));
  const elegir = (m) => { onChange({ codigo: m.c, glosa: m.g }); setAbierto(false); setQ(""); };
  return (
    <div className="flex flex-col gap-2">
      <div className="grid sm:grid-cols-2 gap-2">
        <select value={familia} onChange={(e) => { setFamilia(e.target.value); setGrupo(""); setAbierto(true); }} className={inp} aria-label="Familia de causas">
          <option value="">Todas las familias</option>
          {FAMILIAS.map((f) => <option key={f} value={f}>{f}</option>)}
        </select>
        <select value={grupo} onChange={(e) => { setGrupo(e.target.value); setAbierto(true); }} className={inp} aria-label="Subtítulo de la guía">
          <option value="">Todos los subtítulos</option>
          {grupos.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
      </div>
      <div className="relative">
        <input
          value={abierto ? q : codigo ? `${codigo} · ${glosa}` : ""}
          onFocus={() => setAbierto(true)}
          onBlur={() => setTimeout(() => setAbierto(false), 150)}
          onChange={(e) => { setQ(e.target.value); setAbierto(true); }}
          placeholder="Buscar causa por código o palabra"
          className={inp}
        />
        {abierto && (
          <div className="absolute z-20 mt-1 w-full max-h-80 overflow-y-auto rounded-md border border-[#cdd4d4] bg-white shadow-lg">
            <div className="sticky top-0 bg-[#f5f8fc] px-3 py-1.5 text-[11px] text-[#5b6b80] border-b border-[#e3e9f1]">{res.length} código(s){grupo ? ` en ${grupo}` : familia ? ` en ${familia}` : ""}</div>
            {!res.length && <div className="p-3 text-xs text-[#6b7778]">Sin resultados. Si no calza en ningún grupo, usa el 7999.</div>}
            {res.map((m, i) => (
              <div key={m.c}>
                {(i === 0 || res[i - 1].grupo !== m.grupo) && <div className="px-3 pt-2 pb-1 text-[10.5px] font-mono tracking-[.08em] text-[#2a64b8] uppercase">{m.grupo}</div>}
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => elegir(m)} className={"w-full text-left px-3 py-2 hover:bg-[#eef3fa] border-b border-[#eef1f1] last:border-0 " + (m.c === codigo ? "bg-[#eef3fa]" : "")}>
                  <div className="text-sm"><span className={"font-mono text-[#2a64b8] mr-1.5 " + (/[a-z]$/.test(m.c) ? "pl-3" : "")}>{m.c}</span>{m.g}</div>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
