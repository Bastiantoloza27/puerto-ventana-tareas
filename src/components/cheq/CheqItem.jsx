import { ESTADOS, ESTADO_NA, estadoLabel, estadoSuave } from "@/lib/chequeo";
import { inp } from "@/lib/coord";

// Un material de la lista de chequeo: cantidad presente, estado y observaciones.
// permiteNa: la unidad admite "No aplica", que se muestra abajo de los cuatro estados.
export default function CheqItem({ item, index, onChange, editable, permiteNa = false }) {
  const boton = ([v, l, cls]) => (
    <button key={v} type="button" onClick={() => onChange({ estado: item.estado === v ? "" : v })} className={"min-h-[40px] rounded-md border text-[12px] font-medium transition-colors " + (item.estado === v ? cls : "bg-white border-[#cdd4d4] text-[#3c4849] hover:border-[#2a64b8]")}>{l}</button>
  );
  const falta = item.estado !== "na" && item.presente !== "" && item.presente != null && Number(item.presente) < Number(item.requerida);
  if (!editable) {
    return (
      <div className={"rounded-lg border p-3 " + (falta ? "border-[#e6b8b2] bg-[#fdf6f5]" : "border-[#e3e9f1]")}>
        <div className="flex items-start justify-between gap-2">
          <div className="text-sm font-medium leading-snug"><span className="font-mono text-[11px] text-[#7088aa] mr-1.5">{index}</span>{item.material}</div>
          <span className={"text-[11px] font-medium px-2 py-0.5 rounded-full whitespace-nowrap " + estadoSuave(item.estado)}>{estadoLabel(item.estado)}</span>
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-[#4b5b70]">
          <span className="font-mono">Presente {item.presente ?? "—"} / {item.requerida}</span>
          {falta && <span className="font-medium text-[#9b2c1f]">Faltan {Number(item.requerida) - Number(item.presente)}</span>}
        </div>
        {item.obs && <div className="mt-1 text-xs text-[#4b5b70]">{item.obs}</div>}
      </div>
    );
  }
  return (
    <div className={"rounded-lg border p-3 " + (falta ? "border-[#e6b8b2] bg-[#fdf6f5]" : "border-[#e3e9f1]")}>
      <div className="flex items-start justify-between gap-2">
        <div className="text-sm font-medium leading-snug"><span className="font-mono text-[11px] text-[#7088aa] mr-1.5">{index}</span>{item.material}</div>
        <span className="font-mono text-[11px] text-[#6b7778] whitespace-nowrap">req. {item.requerida}</span>
      </div>
      <div className="mt-2.5 flex items-center gap-2">
        <label htmlFor={"p" + index} className="text-[11px] font-medium text-[#4b5b70]">Cant. presente</label>
        <input id={"p" + index} type="number" min={0} inputMode="numeric" value={item.presente} onChange={(e) => onChange({ presente: e.target.value })} className={inp + " !w-[74px] !py-2 text-center font-mono text-base md:text-sm"} />
        {falta && <span className="text-[11px] font-medium text-[#9b2c1f]">Faltan {Number(item.requerida) - Number(item.presente)}</span>}
      </div>
      <div className="mt-2 grid grid-cols-4 gap-1.5">{ESTADOS.map(boton)}</div>
      {permiteNa && <div className="mt-1.5 grid">{boton(ESTADO_NA)}</div>}
      <input value={item.obs || ""} onChange={(e) => onChange({ obs: e.target.value })} placeholder="Observaciones" className={inp + " mt-2 !py-2 text-base md:text-sm"} />
    </div>
  );
}