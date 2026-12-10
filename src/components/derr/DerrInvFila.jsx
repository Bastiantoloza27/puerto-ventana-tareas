import { EST_INV } from "@/lib/derrames";

// Una línea del inventario: cantidad esperada del listado maestro, cantidad encontrada y estado.
export default function DerrInvFila({ n, it, onChange }) {
  const setCant = (v) => {
    const c = v === "" ? "" : Math.max(0, parseInt(v, 10) || 0);
    // Si falta cantidad y aún no hay estado, se sugiere "Faltante".
    const estado = !it.estado && c !== "" && c < it.esperada ? "faltante" : it.estado;
    onChange({ ...it, encontrada: c, estado });
  };
  return (
    <div className="py-3 border-b border-[#eef1f1] last:border-0 flex flex-col gap-2">
      <div className="text-sm text-[#1c2526]"><span className="font-mono text-xs text-[#7088aa] mr-1.5">{n}.</span>{it.item}</div>
      <div className="flex flex-col md:flex-row gap-2 md:items-center">
        <div className="flex gap-2 items-center">
          <span className="text-xs text-[#5b6b80] flex-1 md:flex-none md:w-28">Esperada: <b className="text-[#16386a]">{it.esperada} {it.unidad}</b></span>
          <input type="number" min="0" inputMode="numeric" value={it.encontrada} onChange={(e) => setCant(e.target.value)} placeholder="Encontrada"
            className="w-36 md:w-32 min-h-[44px] px-3 rounded-md border border-[#cdd4d4] bg-white text-sm focus:outline-none focus:border-[#2a64b8]" />
        </div>
        <div className="flex gap-1.5 md:w-80">
          {EST_INV.map(([v, l, on]) => (
            <button key={v} type="button" onClick={() => onChange({ ...it, estado: v })}
              className={"flex-1 min-h-[44px] rounded-md border text-sm font-semibold transition-colors " + (it.estado === v ? on + " text-white" : "bg-white border-[#cdd4d4] text-[#4b5b70] hover:border-[#2a64b8]")}>{l}</button>
          ))}
        </div>
        <input value={it.obs} onChange={(e) => onChange({ ...it, obs: e.target.value })} placeholder="Observaciones"
          className="flex-1 min-h-[44px] px-3 rounded-md border border-[#cdd4d4] bg-white text-sm focus:outline-none focus:border-[#2a64b8]" />
      </div>
    </div>
  );
}