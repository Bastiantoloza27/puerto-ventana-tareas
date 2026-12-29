import { AlertTriangle, IdCard, Info } from "lucide-react";
import { DOCS_CONDUCTOR, estadoDoc, fechaCl } from "@/lib/flota";

// Alerta inmediata de incumplimiento para porteo y datos del conductor traídos de la base.
export default function AlertaPorteo({ f, reg, cargada }) {
  const vencidos = (f.documentos || []).filter((d) => d.estado === "vencido").map((d) => d.item);
  const fuera = cargada ? [
    f.patente_camion?.trim() && !reg.tracto && `La patente ${f.patente_camion.toUpperCase()} no está en la base de tractos`,
    f.patente_rampla?.trim() && !reg.acoplado && `La patente ${f.patente_rampla.toUpperCase()} no está en la base de acoplados`,
    f.conductor?.trim().length > 3 && !reg.conductor && `${f.conductor} no está en la base de conductores`,
  ].filter(Boolean) : [];
  const c = reg.conductor;
  if (!vencidos.length && !fuera.length && !c) return null;
  return (
    <div className="flex flex-col gap-2">
      {vencidos.length > 0 && (
        <div role="alert" className="rounded-xl border border-[#e8b4ad] bg-[#fbeceb] px-4 py-3 text-sm text-[#9b2c1f] flex items-start gap-2">
          <AlertTriangle className="w-5 h-5 flex-none" />
          <div><b>Incumplimiento para porteo.</b> Documento{vencidos.length === 1 ? "" : "s"} vencido{vencidos.length === 1 ? "" : "s"}: {vencidos.join(", ")}.</div>
        </div>
      )}
      {c && (
        <div className="rounded-xl border border-[#dde5e4] bg-white px-4 py-3 text-sm flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-[#16386a] font-medium"><IdCard className="w-4 h-4" /> {c.nombre}{c.rut ? ` · Cédula ${c.rut}` : ""}</div>
          {DOCS_CONDUCTOR.map(([k, l]) => {
            const d = c.docs?.[k] || {};
            const e = estadoDoc(d.vence);
            return (
              <div key={k} className="flex items-center justify-between gap-2 text-xs">
                <span className="text-[#4b5b70]">{l}{k === "licencia" && d.clase ? ` clase ${d.clase}` : ""}{d.vence ? ` · vence ${fechaCl(d.vence)}` : ""}</span>
                <span className={"font-medium px-2 py-0.5 rounded-md flex-none " + e.cls}>{e.txt}</span>
              </div>
            );
          })}
        </div>
      )}
      {fuera.length > 0 && (
        <div className="rounded-xl border border-[#f3e2b8] bg-[#fdf3dc] px-4 py-2.5 text-xs text-[#8a5a00] flex items-start gap-2">
          <Info className="w-4 h-4 flex-none" />
          <div>{fuera.join(". ")}. Marca sus documentos a mano y avisa a Jefatura para agregarlo.</div>
        </div>
      )}
    </div>
  );
}
