import { ChevronRight, LifeBuoy } from "lucide-react";
import { resumen, hallazgos, fechaCorta } from "@/lib/chequeo";

// Fila de un chequeo en los listados.
export default function CheqCard({ c, onOpen, panel }) {
  const r = c.resumen || resumen(c.items);
  const h = hallazgos(r);
  return (
    <button onClick={() => onOpen(c.id)} className="w-full text-left rounded-xl bg-white border border-[#dde5e4] hover:border-[#2a64b8] p-4 flex items-center gap-3.5 transition-colors">
      <span className="w-10 h-10 rounded-lg bg-[#e3e9f1] text-[#16386a] grid place-items-center flex-none"><LifeBuoy className="w-5 h-5" /></span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-medium text-[15px] truncate">{c.unidad}</span>
          <span className={"text-[11px] font-medium px-2 py-0.5 rounded-full " + (c.estado === "finalizada" ? "bg-[#e3f4ea] text-[#1f6b40]" : "bg-[#f6ecd0] text-[#6d5310]")}>{c.estado === "finalizada" ? "Finalizado" : "Borrador"}</span>
          {h > 0 && <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#fbeceb] text-[#9b2c1f]">{h} hallazgo(s)</span>}
          {r.incompletos > 0 && <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#fdf6f5] text-[#9b2c1f] border border-[#e6b8b2]">{r.incompletos} cant. incompleta</span>}
        </div>
        <div className="text-xs text-[#6b7778] mt-1 truncate">
          {[fechaCorta(c.fecha) + (c.hora ? " " + c.hora : ""), c.turno, panel ? c.inspector : "", c.kilometraje ? c.kilometraje + " km" : ""].filter(Boolean).join(" · ")}
        </div>
        <div className="text-xs text-[#4b5b70] mt-1 truncate">{h ? "Revisar hallazgos del chequeo" : r.sin_chequear ? `${r.sin_chequear} material(es) sin chequear` : "Sin hallazgos"}</div>
      </div>
      <span className="hidden md:block font-mono text-[11px] text-[#7088aa]">{c.folio}</span>
      <ChevronRight className="w-4 h-4 text-[#9aa5a6] flex-none" />
    </button>
  );
}