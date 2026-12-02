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

// Reporte de incidente: el asesor reporta y sigue el estado de sus reportes.
export default function Incidentes() {
  const { user } = useAuth();
  const [nuevo, setNuevo] = useState(false);
  const [sel, setSel] = useState(null);
  const lista = useLista("ReporteIncidente", { created_by_id: user?.id }, { sort: "-created_date", limit: 100, enabled: !!user?.id });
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
      <h2 className="font-heading text-xl mt-2">Mis reportes</h2>
      {lista.loading && <div className="py-10 grid place-items-center"><div className="w-6 h-6 border-[3px] border-[#cdd4d4] border-t-[#2a64b8] rounded-full animate-spin" /></div>}
      {!lista.loading && !lista.items.length && <div className={card + " p-6 text-sm text-[#6b7778] text-center"}>Aún no has enviado reportes.</div>}
      {lista.items.map((r) => <IncidenteCard key={r.id} r={r} onOpen={(x) => setSel(x.id)} />)}
      {abierto && <IncidenteDetalle r={abierto} onClose={() => setSel(null)} onSaved={lista.refresh} />}
    </div>
  );
}