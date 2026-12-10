import { useState } from "react";
import { ChevronDown, Truck } from "lucide-react";
import { esHallazgo } from "@/lib/camiones";

// Un checklist registrado, con sus hallazgos desplegables.
export default function CamionCard({ c }) {
  const [ver, setVer] = useState(false);
  const hall = (c.respuestas || []).filter(esHallazgo);
  const vencidos = (c.documentos || []).filter((d) => d.estado === "vencido");
  const ok = c.resultado === "aprobado";
  return (
    <div className="rounded-xl bg-white border border-[#dde5e4]">
      <button onClick={() => setVer(!ver)} className="w-full text-left p-3.5 flex items-center gap-3">
        <Truck className="w-5 h-5 text-[#2a64b8] flex-none" />
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-[#16386a]">{c.patente_camion}{c.patente_rampla ? ` · ${c.patente_rampla}` : ""} <span className="font-normal text-[#6b7778]">· {c.empresa}</span></div>
          <div className="text-xs text-[#6b7778] truncate">{c.folio} · {c.fecha} {c.hora} · {c.buque} · {c.conductor} · {c.inspector}</div>
        </div>
        <span className={"text-xs font-medium px-2 py-1 rounded-md " + (ok ? "bg-[#e3f4ea] text-[#1f6b40]" : "bg-[#fbeceb] text-[#9b2c1f]")}>{ok ? "Aprobado" : "Rechazado"}</span>
        <ChevronDown className={"w-4 h-4 text-[#6b7778] transition-transform " + (ver ? "rotate-180" : "")} />
      </button>
      {ver && (
        <div className="border-t border-[#eef1f1] px-4 py-3 text-sm flex flex-col gap-1.5">
          <div className="text-xs text-[#6b7778]">{c.origen} a {c.destino}</div>
          {!hall.length && !vencidos.length && <div className="text-[#1f6b40]">Sin hallazgos.</div>}
          {hall.map((r) => <div key={r.seccion + r.item} className="text-[#9b2c1f]">{r.seccion}: {r.item} ({r.valor === "si" ? "Sí" : "No"})</div>)}
          {vencidos.map((d) => <div key={d.item} className="text-[#9b2c1f]">Documento vencido: {d.item}</div>)}
          {c.observaciones && <div className="text-[#4b5b70] whitespace-pre-wrap mt-1">{c.observaciones}</div>}
        </div>
      )}
    </div>
  );
}