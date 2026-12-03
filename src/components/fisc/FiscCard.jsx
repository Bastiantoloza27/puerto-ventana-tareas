import { ChevronRight, HardHat } from "lucide-react";
import { fechaCorta } from "@/lib/fiscalizacion";

// Fila de una fiscalización en los listados.
export default function FiscCard({ f, onOpen, panel }) {
  const noCumple = (f.documental || []).filter((d) => d.resultado === "no_cumple").length + (f.condiciones || []).filter((d) => d.resultado === "deficiente").length;
  return (
    <button onClick={() => onOpen(f.id)} className="w-full text-left rounded-xl bg-white border border-[#dde5e4] hover:border-[#2a64b8] p-4 flex items-center gap-3.5 transition-colors">
      <span className="w-10 h-10 rounded-lg bg-[#e3e9f1] text-[#16386a] grid place-items-center flex-none"><HardHat className="w-5 h-5" /></span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-medium text-[15px] truncate">{f.empresa || "Sin empresa"}</span>
          <span className={"text-[11px] font-medium px-2 py-0.5 rounded-full " + (f.estado === "finalizada" ? "bg-[#e3f4ea] text-[#1f6b40]" : "bg-[#f6ecd0] text-[#6d5310]")}>{f.estado === "finalizada" ? "Finalizada" : "Borrador"}</span>
          {f.acciones_pendientes > 0 && f.estado === "finalizada" && <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#dbe7f7] text-[#16386a]">{f.acciones_pendientes} acción(es) pendiente(s)</span>}
        </div>
        <div className="text-xs text-[#6b7778] mt-1 truncate">{[f.trabajo, f.lugar, fechaCorta(f.fecha) + (f.hora ? " " + f.hora : "")].filter(Boolean).join(" · ")}</div>
        <div className="text-xs text-[#4b5b70] mt-1 truncate">
          {panel && <>{f.fiscalizador} · </>}{noCumple ? <span className="text-[#9b2c1f]">{noCumple} incumplimiento(s)</span> : "Sin incumplimientos marcados"}{f.resultado ? " · " + f.resultado : ""}
        </div>
      </div>
      <span className="hidden md:block font-mono text-[11px] text-[#7088aa]">{f.folio}</span>
      <ChevronRight className="w-4 h-4 text-[#9aa5a6] flex-none" />
    </button>
  );
}