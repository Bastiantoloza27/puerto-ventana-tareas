import { useState } from "react";
import { Lock, Plus } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { FORMATO, OBJETIVO } from "@/lib/fiscalizacion";
import CabeceraModulo from "@/components/apr/CabeceraModulo";
import VistaPrevia from "@/components/apr/VistaPrevia";
import FiscMuestra from "@/components/fisc/FiscMuestra";
import FiscEditor from "@/components/fisc/FiscEditor";
import FiscLista from "@/components/fisc/FiscLista";
import AccionesPendientes from "@/components/fisc/AccionesPendientes";

// Etapa de validación: solo Jefatura (administradores) usa el módulo; el resto ve la vista previa.
export default function Fiscalizacion() {
  const { user } = useAuth();
  const habilitado = user?.role === "admin";
  const panel = habilitado || !!user?.coordinador;
  const tabs = panel ? [["todas", "Panel de fiscalizaciones"], ["pend", "Acciones pendientes"], ["mias", "Mis fiscalizaciones"]] : [["mias", "Mis fiscalizaciones"]];
  const [tab, setTab] = useState(tabs[0][0]);
  const [abierta, setAbierta] = useState(null);
  const cab = { eyebrow: `${FORMATO.codigo} · VERSIÓN ${FORMATO.version}`, titulo: "Fiscalización en terreno", texto: OBJETIVO };

  if (!habilitado) return (
    <div className="flex flex-col gap-4">
      <CabeceraModulo {...cab}>
        <span className="min-h-[48px] px-5 rounded-md bg-white/10 border border-white/20 text-white/80 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-not-allowed select-none"><Lock className="w-4 h-4" /> En implementación</span>
      </CabeceraModulo>
      <VistaPrevia titulo="Módulo en implementación" texto={`Estamos terminando el registro de fiscalización en terreno del formato ${FORMATO.codigo}. Cuando esté disponible podrás crear fiscalizaciones, adjuntar fotografías de evidencia, hacer seguimiento a las acciones correctivas y descargar el informe en PDF.`}>
        <FiscMuestra />
      </VistaPrevia>
    </div>
  );

  if (abierta) return <FiscEditor key={abierta} id={abierta === "nueva" ? null : abierta} onClose={() => setAbierta(null)} />;

  return (
    <div className="flex flex-col gap-4">
      <CabeceraModulo {...cab}>
        <button onClick={() => setAbierta("nueva")} className="min-h-[48px] px-5 rounded-md bg-white text-[#0f2340] hover:bg-[#e3e9f1] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors">
          <Plus className="w-4 h-4" /> Nueva fiscalización
        </button>
      </CabeceraModulo>
      {tabs.length > 1 && (
        <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
          <div className="inline-flex p-1 rounded-lg bg-white border border-[#dde5e4] gap-0.5">
            {tabs.map(([k, l]) => (
              <button key={k} onClick={() => setTab(k)} className={"px-3.5 py-2 min-h-[40px] rounded-md text-sm font-medium whitespace-nowrap transition-colors " + (tab === k ? "bg-[#16386a] text-white" : "text-[#16386a] hover:bg-[#e3e9f1]")}>{l}</button>
            ))}
          </div>
        </div>
      )}
      <div key={tab} className="animate-in fade-in slide-in-from-bottom-1 duration-300">
        {tab === "pend" ? <AccionesPendientes onOpen={setAbierta} /> : <FiscLista modo={tab} panel={panel} onOpen={setAbierta} />}
      </div>
    </div>
  );
}