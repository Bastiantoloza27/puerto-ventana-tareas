import { useState } from "react";
import { Plus } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { FORMATO, OBJETIVO } from "@/lib/fiscalizacion";
import FiscEditor from "@/components/fisc/FiscEditor";
import FiscLista from "@/components/fisc/FiscLista";
import AccionesPendientes from "@/components/fisc/AccionesPendientes";

export default function Fiscalizacion() {
  const { user } = useAuth();
  const panel = user?.role === "admin" || !!user?.coordinador;
  const tabs = panel ? [["todas", "Panel de fiscalizaciones"], ["pend", "Acciones pendientes"], ["mias", "Mis fiscalizaciones"]] : [["mias", "Mis fiscalizaciones"]];
  const [tab, setTab] = useState(tabs[0][0]);
  const [abierta, setAbierta] = useState(null);

  if (abierta) return <FiscEditor key={abierta} id={abierta === "nueva" ? null : abierta} onClose={() => setAbierta(null)} />;

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl bg-[#0f2340] text-white p-5 md:p-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <div className="font-mono text-[10.5px] tracking-[.14em] text-[#9cc0f0]">{FORMATO.codigo} · VERSIÓN {FORMATO.version}</div>
          <h2 className="font-heading text-2xl md:text-[28px] mt-1.5">Fiscalización en terreno</h2>
          <p className="text-sm text-[#a9b9d0] mt-2 leading-relaxed">{OBJETIVO}</p>
        </div>
        <button onClick={() => setAbierta("nueva")} className="min-h-[48px] px-5 rounded-md bg-white text-[#0f2340] hover:bg-[#e3e9f1] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors">
          <Plus className="w-4 h-4" /> Nueva fiscalización
        </button>
      </div>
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