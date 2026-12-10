import { EST_FICHA } from "@/lib/derrames";

// Una fila de la ficha: ítem, estado obligatorio Bueno / Regular / Malo y observación.
export default function DerrFila({ n, it, onChange }) {
  return (
    <div className="py-3 border-b border-[#eef1f1] last:border-0 flex flex-col md:flex-row md:items-center gap-2">
      <div className={"md:w-56 text-sm font-medium " + (it.estado ? "text-[#16386a]" : "text-[#1c2526]")}>
        <span className="font-mono text-xs text-[#7088aa] mr-1.5">{n}.</span>{it.item}
      </div>
      <div className="flex gap-1.5 md:w-72">
        {EST_FICHA.map(([v, l, on]) => (
          <button key={v} type="button" onClick={() => onChange({ ...it, estado: v })}
            className={"flex-1 min-h-[44px] rounded-md border text-sm font-semibold transition-colors " + (it.estado === v ? on + " text-white" : "bg-white border-[#cdd4d4] text-[#4b5b70] hover:border-[#2a64b8]")}>{l}</button>
        ))}
      </div>
      <input value={it.obs} onChange={(e) => onChange({ ...it, obs: e.target.value })} placeholder="Observaciones"
        className="flex-1 min-h-[44px] px-3 rounded-md border border-[#cdd4d4] bg-white text-sm focus:outline-none focus:border-[#2a64b8]" />
    </div>
  );
}