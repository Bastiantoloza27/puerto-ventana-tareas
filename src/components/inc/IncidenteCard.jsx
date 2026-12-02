import { ChevronRight, MapPin, Search } from "lucide-react";
import { card, shortDate } from "@/lib/apr";
import { ESTADOS_INC, tipoInc, esGrave, requiereInvestigacion } from "@/lib/incidentes";

export default function IncidenteCard({ r, onOpen, gestor }) {
  const [est, cls] = ESTADOS_INC[r.estado] || ESTADOS_INC.recibido;
  const ultimo = (r.seguimiento || []).at(-1);
  return (
    <button onClick={() => onOpen(r)} className={card + " w-full text-left p-4 flex gap-3 items-start hover:border-[#2a64b8] transition-colors " + (esGrave(r) || r.alto_potencial ? "border-l-4 border-l-[#b9574a]" : "")}>
      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-[#2a64b8]">{r.folio}</span>
          <span className={"text-[11px] px-2 py-0.5 rounded-full " + cls}>{est}</span>
          {r.anulado && <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#f6e4e0] text-[#9b3b2e]">Anulado</span>}
          {r.alto_potencial && <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#f6e4e0] text-[#9b3b2e]">Alto potencial</span>}
          {gestor && requiereInvestigacion(r) && <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#eef1f1] text-[#3c4849] inline-flex items-center gap-1"><Search className="w-3 h-3" />Requiere investigación</span>}
        </div>
        <div className="font-medium text-[15px]">{tipoInc(r.tipo_confirmado || r.tipo)}</div>
        <div className="text-sm text-[#3c4849] line-clamp-2">{r.descripcion}</div>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#5b6b80]">
          <span>{shortDate(r.fecha)} · {r.hora}</span>
          <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" />{r.lugar}</span>
          {gestor && <span>Reporta {r.reportante}</span>}
          {ultimo && <span className="truncate">Último: {ultimo.texto}</span>}
        </div>
      </div>
      <ChevronRight className="w-4 h-4 text-[#9aa5a6] flex-none mt-1" />
    </button>
  );
}