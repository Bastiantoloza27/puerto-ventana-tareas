import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import useLista from "@/hooks/useLista";
import useEnVivo from "@/hooks/useEnVivo";
import { card } from "@/lib/apr";
import { ESTADOS_INC } from "@/lib/incidentes";
import IncidenteCard from "@/components/inc/IncidenteCard";
import IncidenteDetalle from "@/components/inc/IncidenteDetalle";

// Gestión de Incidentes: los reportes llegan y se actualizan en vivo, sin recargar.
export default function GestionIncidentes() {
  const [filtro, setFiltro] = useState("abiertos");
  const [sel, setSel] = useState(null);
  const query = filtro === "abiertos"
    ? { anulado: { $ne: true }, estado: { $ne: "cerrado" } }
    : filtro === "anulados" ? { anulado: true }
    : filtro === "todos" ? {}
    : { anulado: { $ne: true }, estado: filtro };
  const lista = useLista("ReporteIncidente", query, { sort: "-created_date", limit: 100 });
  useEnVivo("ReporteIncidente", lista.refresh);

  const conteo = useQuery({
    queryKey: ["coord", "ReporteIncidente", "conteo"],
    queryFn: async () => {
      const [ag, anulados] = await Promise.all([
        base44.entities.ReporteIncidente.aggregate({ groupBy: "estado" }),
        base44.entities.ReporteIncidente.count({ anulado: true }),
      ]);
      return { estados: Object.fromEntries(ag.rows.map((x) => [x.estado, x.count])), anulados };
    },
  }).data || { estados: {}, anulados: 0 };

  const total = Object.values(conteo.estados).reduce((a, b) => a + b, 0);
  const abiertos = total - (conteo.estados.cerrado || 0) - (conteo.anulados || 0);
  const abierto = sel && lista.items.find((r) => r.id === sel);
  const filtros = [
    ["abiertos", "Abiertos", abiertos],
    ...Object.entries(ESTADOS_INC).map(([k, [l]]) => [k, l, conteo.estados[k] || 0]),
    ["anulados", "Anulados", conteo.anulados || 0],
    ["todos", "Todos", total],
  ];
  return (
    <div className="flex flex-col gap-4 max-w-4xl">
      <div className="overflow-x-auto"><div className="inline-flex gap-1.5">
        {filtros.map(([k, l, n]) => (
          <button key={k} onClick={() => setFiltro(k)} className={"px-3 py-1.5 rounded-full text-sm border whitespace-nowrap transition-colors " + (filtro === k ? "bg-[#16386a] border-[#16386a] text-white" : "bg-white border-[#dde5e4] text-[#16386a] hover:border-[#2a64b8]")}>
            {l} <span className="font-mono text-xs opacity-80">{n}</span>
          </button>
        ))}
      </div></div>
      {lista.loading && <div className="py-10 grid place-items-center"><div className="w-6 h-6 border-[3px] border-[#cdd4d4] border-t-[#2a64b8] rounded-full animate-spin" /></div>}
      {!lista.loading && !lista.items.length && <div className={card + " p-6 text-sm text-[#6b7778] text-center"}>No hay reportes en esta vista.</div>}
      {lista.items.map((r) => <IncidenteCard key={r.id} r={r} gestor onOpen={(x) => setSel(x.id)} />)}
      {abierto && <IncidenteDetalle r={abierto} gestor onClose={() => setSel(null)} onSaved={lista.refresh} />}
    </div>
  );
}