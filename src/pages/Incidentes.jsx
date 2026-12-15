import { useState } from "react";
import { Plus, ShieldAlert } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import useLista from "@/hooks/useLista";
import useEnVivo from "@/hooks/useEnVivo";
import { card } from "@/lib/apr";
import { btnP } from "@/lib/coord";
import IncidenteForm from "@/components/inc/IncidenteForm";
import IncidenteCard from "@/components/inc/IncidenteCard";
import IncidenteDetalle from "@/components/inc/IncidenteDetalle";

// Reporte de incidente: todo el personal reporta, ve todos los reportes y sigue su estado.
export default function Incidentes() {
  const { user } = useAuth();
  const [nuevo, setNuevo] = useState(false);
  const [sel, setSel] = useState(null);
  const [vista, setVista] = useState("todos");
  const query = vista === "mios" ? { created_by_id: user?.id } : { anulado: { $ne: true } };
  const lista = useLista("ReporteIncidente", query, { sort: "-created_date", limit: 100, enabled: !!user?.id });
  // El estado que deja Coordinación aparece sin recargar la página.
  useEnVivo("ReporteIncidente", lista.refresh);
  const abierto = sel && lista.items.find((r) => r.id === sel);
  return (
    <div className="flex flex-col gap-4 max-w-4xl">
      {nuevo ? <IncidenteForm onClose={() => setNuevo(false)} onSaved={lista.refresh} /> : (
        <div className={card + " p-4 md:p-5 flex flex-wrap items-center gap-4"}>
          <span className="w-11 h-11 rounded-full bg-[#f6e4e0] grid place-items-center flex-none"><ShieldAlert className="w-5 h-5 text-[#9b3b2e]" /></span>
          <div className="flex-1 min-w-[220px]">
            <div className="font-medium">Todos los incidentes deben reportarse</div>
            <div className="text-sm text-[#5b6b80]">Personal PVSA, contratistas y visitas. Coordinación revisa cada reporte y aquí verás su avance.</div>
          </div>
          <button onClick={() => setNuevo(true)} className={btnP}><Plus className="w-4 h-4" /> Reportar incidente</button>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3 mt-2">
        <h2 className="font-heading text-xl flex-1">{vista === "mios" ? "Mis reportes" : "Todos los reportes"}</h2>
        <div className="inline-flex gap-1.5">
          {[["todos", "Todos"], ["mios", "Mis reportes"]].map(([k, l]) => (
            <button key={k} onClick={() => setVista(k)} className={"px-3 py-1.5 rounded-full text-sm border whitespace-nowrap transition-colors " + (vista === k ? "bg-[#16386a] border-[#16386a] text-white" : "bg-white border-[#dde5e4] text-[#16386a] hover:border-[#2a64b8]")}>{l}</button>
          ))}
        </div>
      </div>
      {lista.loading && <div className="py-10 grid place-items-center"><div className="w-6 h-6 border-[3px] border-[#cdd4d4] border-t-[#2a64b8] rounded-full animate-spin" /></div>}
      {!lista.loading && !lista.items.length && <div className={card + " p-6 text-sm text-[#6b7778] text-center"}>{vista === "mios" ? "Aún no has enviado reportes." : "Aún no hay reportes."}</div>}
      {lista.items.map((r) => <IncidenteCard key={r.id} r={r} onOpen={(x) => setSel(x.id)} />)}
      {abierto && <IncidenteDetalle r={abierto} onClose={() => setSel(null)} onSaved={lista.refresh} />}
    </div>
  );
}