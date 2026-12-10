import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import CabeceraModulo from "@/components/apr/CabeceraModulo";
import HalLista from "@/components/hal/HalLista";
import HalForm from "@/components/hal/HalForm";
import HalDetalle from "@/components/hal/HalDetalle";

const TABS = [["abiertos", "Abiertos del equipo"], ["mios", "Mis reportes"], ["cerrados", "Cerrados"]];

// Reporte de Condiciones: registro de hallazgos en terreno y su seguimiento hasta el cierre.
export default function Hallazgos() {
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useState("abiertos");
  const [nuevo, setNuevo] = useState(false);
  const qc = useQueryClient();
  const id = params.get("id");
  const abrir = (x) => { setNuevo(false); setParams(x ? { id: x } : {}); };
  const cerrar = () => { qc.invalidateQueries({ queryKey: ["hallazgos"] }); abrir(null); };

  if (nuevo) return <HalForm onClose={() => setNuevo(false)} onCreado={(x) => { qc.invalidateQueries({ queryKey: ["hallazgos"] }); abrir(x); }} />;
  if (id) return <HalDetalle key={id} id={id} onClose={cerrar} />;

  return (
    <div className="flex flex-col gap-4">
      <CabeceraModulo eyebrow="EQUIPO DE PREVENCIÓN · HALLAZGOS" titulo="Reporte de Condiciones" texto="Registra condiciones detectadas en terreno con fotografías. La ficha llega por correo a Gerencia, jefaturas y Prevención, y el hallazgo queda en seguimiento hasta su cierre.">
        <button onClick={() => setNuevo(true)} className="min-h-[48px] px-5 rounded-md bg-white text-[#0f2340] hover:bg-[#e3e9f1] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors">
          <Plus className="w-4 h-4" /> Nuevo reporte
        </button>
      </CabeceraModulo>
      <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
        <div className="inline-flex p-1 rounded-lg bg-white border border-[#dde5e4] gap-0.5">
          {TABS.map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} className={"px-3.5 py-2 min-h-[40px] rounded-md text-sm font-medium whitespace-nowrap transition-colors " + (tab === k ? "bg-[#16386a] text-white" : "text-[#16386a] hover:bg-[#e3e9f1]")}>{l}</button>
          ))}
        </div>
      </div>
      <div key={tab} className="animate-in fade-in slide-in-from-bottom-1 duration-300"><HalLista filtro={tab} onOpen={abrir} /></div>
    </div>
  );
}