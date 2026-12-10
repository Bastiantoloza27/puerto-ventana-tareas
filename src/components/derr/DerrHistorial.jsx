import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { ChevronRight, Loader2, ClipboardList } from "lucide-react";
import { der, fDia } from "@/lib/derrames";
import DerrFiltros from "@/components/derr/DerrFiltros";
import DerrResumen from "@/components/derr/DerrResumen";

// Historial por fecha descendente. Supervisores ven todos los registros; el asesor, solo los propios.
export default function DerrHistorial({ tipo, supervisor, onOpen }) {
  const [f, setF] = useState({ tipo, desde: "", hasta: "", inspector: "" });
  const q = useQuery({ queryKey: ["derrames", f], queryFn: () => der("listar", f), placeholderData: keepPreviousData });
  const items = q.data?.items || [];
  return (
    <section className="flex flex-col gap-3">
      <h3 className="font-heading text-lg text-[#16386a]">Historial de registros {supervisor ? "del equipo" : "propios"}</h3>
      <DerrFiltros f={f} set={setF} supervisor={supervisor} />
      {q.isLoading ? <div className="py-12 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-[#2a64b8]" /></div>
        : !items.length ? (
          <div className="rounded-xl border border-dashed border-[#cdd4d4] bg-white/60 py-12 px-6 text-center">
            <ClipboardList className="w-7 h-7 mx-auto text-[#7088aa]" />
            <p className="mt-3 text-sm text-[#4b5b70]">No hay registros con estos filtros.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {items.map((r) => (
              <button key={r.id} onClick={() => onOpen(r)} className="text-left rounded-xl bg-white border border-[#dde5e4] hover:border-[#2a64b8] p-3.5 flex items-center gap-3 transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-[#16386a]">{r.equipo}</div>
                  <div className="text-xs text-[#6b7778] truncate">{r.folio} · {fDia(r.fecha)} {r.hora} · {r.inspector}</div>
                  <div className="mt-2 sm:hidden"><DerrResumen r={r} /></div>
                </div>
                <div className="hidden sm:block"><DerrResumen r={r} /></div>
                <ChevronRight className="w-4 h-4 text-[#6b7778]" />
              </button>
            ))}
          </div>
        )}
    </section>
  );
}