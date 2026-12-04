import { inp } from "@/lib/coord";

const TONO = {
  cumple: "bg-[#1f6b40] text-white border-[#1f6b40]", adecuado: "bg-[#1f6b40] text-white border-[#1f6b40]",
  no_cumple: "bg-[#9b2c1f] text-white border-[#9b2c1f]", deficiente: "bg-[#9b2c1f] text-white border-[#9b2c1f]",
  na: "bg-[#4b5b70] text-white border-[#4b5b70]",
};

// Secciones 4 y 5: cada ítem con sus alternativas del formato y observaciones.
export default function TablaEval({ filas, opciones, onChange, editable }) {
  const upd = (i, patch) => onChange(filas.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  return (
    <div className="flex flex-col divide-y divide-[#e3e9f1] border border-[#e3e9f1] rounded-lg">
      {filas.map((r, i) => (
        <div key={r.item} className="p-3 md:p-3.5 flex flex-col md:flex-row md:items-start gap-2.5 md:gap-4">
          <div className="md:w-[260px] md:flex-none text-sm font-medium text-[#1c2526] md:pt-2.5 flex flex-col gap-1.5">
            {r.item}
            {r.item === "Otro" && (editable
              ? <input value={r.detalle || ""} onChange={(e) => upd(i, { detalle: e.target.value })} placeholder="¿Cuál documento?" className={inp + " min-h-[44px] text-base md:text-sm font-normal"} />
              : r.detalle && <span className="text-xs font-normal text-[#4b5b70]">{r.detalle}</span>)}
          </div>
          <div className={"grid gap-1.5 md:w-[300px] md:flex-none " + (opciones.length === 3 ? "grid-cols-3" : "grid-cols-2")}>
            {opciones.map(([v, l]) => (
              <button
                key={v}
                type="button"
                disabled={!editable}
                onClick={() => upd(i, { resultado: r.resultado === v ? "" : v })}
                className={"min-h-[44px] px-2 rounded-md border text-[13px] font-medium transition-colors " + (r.resultado === v ? TONO[v] : "bg-white border-[#cdd4d4] text-[#3c4849] " + (editable ? "hover:border-[#2a64b8]" : "opacity-60"))}
              >{l}</button>
            ))}
          </div>
          {editable ? (
            <input value={r.obs} onChange={(e) => upd(i, { obs: e.target.value })} placeholder="Observaciones" className={inp + " min-h-[44px] text-base md:text-sm flex-1"} />
          ) : (
            <div className="flex-1 text-sm text-[#3c4849] md:pt-2.5">{r.obs || <span className="text-[#9aa5a6]">Sin observaciones</span>}</div>
          )}
        </div>
      ))}
    </div>
  );
}