import { ChevronRight, MapPin, User, CalendarClock } from "lucide-react";
import { card } from "@/lib/apr";
import { ESTADOS, vencido, fDia } from "@/lib/hallazgos";

export default function HalCard({ h, onOpen }) {
  const [txt, cls] = ESTADOS[h.estado] || ESTADOS.abierto;
  return (
    <button onClick={() => onOpen(h.id)} className={card + " p-4 text-left w-full flex gap-3 items-start hover:border-[#2a64b8] transition-colors group"}>
      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={"text-[11px] font-semibold px-2 py-0.5 rounded-full " + cls}>{txt}</span>
          {vencido(h) && <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#f6e4e0] text-[#9b3b2e]">Plazo vencido</span>}
          <span className="font-mono text-[11px] text-[#7088aa]">{h.folio}</span>
        </div>
        <div className="font-medium text-[#0f2340] inline-flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-[#2a64b8] flex-none" /><span className="truncate">{h.sector} · {h.lugar}</span></div>
        <div className="text-sm text-[#3c4849] line-clamp-2">{h.descripcion}</div>
        <div className="text-xs text-[#6b7778] flex gap-x-3 gap-y-1 flex-wrap">
          <span>{fDia(h.fecha)} {h.hora} · {h.reportante}</span>
          {h.responsable && <span className="inline-flex items-center gap-1"><User className="w-3 h-3" />{h.responsable}</span>}
          {h.plazo && <span className="inline-flex items-center gap-1"><CalendarClock className="w-3 h-3" />{fDia(h.plazo)}</span>}
        </div>
      </div>
      <ChevronRight className="w-4 h-4 text-[#8a9799] mt-1 group-hover:translate-x-0.5 transition-transform" />
    </button>
  );
}