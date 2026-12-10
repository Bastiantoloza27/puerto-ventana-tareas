import { ArrowLeft } from "lucide-react";
import { SUAVE, estLabel, fDia } from "@/lib/derrames";
import DerrResumen from "@/components/derr/DerrResumen";

// Detalle de una ficha o inventario registrado: estados, cantidades y observaciones.
export default function DerrDetalle({ r, onClose }) {
  const inv = r.tipo === "inventario";
  const bloques = inv ? [...new Set((r.items || []).map((x) => x.bloque))] : [null];
  return (
    <div className="flex flex-col gap-3 max-w-4xl">
      <button onClick={onClose} className="self-start inline-flex items-center gap-1.5 text-sm text-[#2a64b8] hover:underline"><ArrowLeft className="w-4 h-4" /> Volver al historial</button>
      <div>
        <div className="font-mono text-[11px] tracking-[.1em] text-[#6b7778]">{r.folio}</div>
        <h2 className="font-heading text-2xl text-[#16386a]">{r.equipo}</h2>
        <p className="text-sm text-[#5b6b80]">{fDia(r.fecha)} {r.hora} · {r.inspector}</p>
      </div>
      <DerrResumen r={r} />
      {bloques.map((b) => (
        <section key={b || "f"} className="rounded-xl bg-white border border-[#dde5e4] px-4 py-2">
          {b && <h3 className="font-heading text-lg text-[#16386a] pt-2">{b}</h3>}
          {(r.items || []).filter((x) => !b || x.bloque === b).map((x, i) => (
            <div key={i} className="py-2.5 border-b border-[#eef1f1] last:border-0 flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 text-sm">
              <div className="flex-1 text-[#1c2526]">{x.item}{x.obs && <div className="text-xs text-[#5b6b80] mt-0.5">{x.obs}</div>}</div>
              {inv && <span className="text-xs text-[#5b6b80]">Esperada {x.esperada} {x.unidad} · Encontrada <b className="text-[#16386a]">{x.encontrada}</b></span>}
              <span className={"self-start sm:self-auto text-xs font-semibold px-2.5 py-1 rounded-md " + (SUAVE[x.estado] || "")}>{estLabel(x.estado)}</span>
            </div>
          ))}
        </section>
      ))}
      <section className="rounded-xl bg-white border border-[#dde5e4] p-4 text-sm flex flex-col gap-2">
        <div className="text-[11px] text-[#5b6b80] uppercase tracking-wider">Observaciones generales</div>
        <div className="whitespace-pre-wrap text-[#1c2526]">{r.observaciones || "Sin observaciones"}</div>
        <div className="text-[11px] text-[#5b6b80] uppercase tracking-wider mt-2">Nombre y firma inspector</div>
        <div className="text-[#16386a] font-medium">{r.firma_nombre} <span className="text-xs font-normal text-[#5b6b80]">· firmado {r.firmado_en ? new Date(r.firmado_en).toLocaleString("es-CL", { timeZone: "America/Santiago", dateStyle: "short", timeStyle: "short" }) : ""}</span></div>
      </section>
    </div>
  );
}