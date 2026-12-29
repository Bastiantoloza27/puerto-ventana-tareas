import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { Plus, Loader2, ArrowLeft, ChevronRight, Truck, Lock } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { cheq } from "@/lib/chequeo";
import CabeceraModulo from "@/components/apr/CabeceraModulo";
import CheqLista from "@/components/cheq/CheqLista";
import CheqPanel from "@/components/cheq/CheqPanel";
import CheqEditor from "@/components/cheq/CheqEditor";
import CamionForm from "@/components/camion/CamionForm";
import CamionLista from "@/components/camion/CamionLista";
import DerrPanel from "@/components/derr/DerrPanel";
import FlotaPanel from "@/components/flota/FlotaPanel";
import usePerfil from "@/hooks/usePerfil";

export default function ChequeoEquipos() {
  const { user } = useAuth();
  const panel = user?.role === "admin" || !!user?.coordinador;
  // Base de camiones y conductores: solo Jefatura la configura (el servidor valida lo mismo).
  const { isAdmin: jefatura } = usePerfil();
  // Las tres funcionalidades (unidades, checklist de camiones y control de derrames) están abiertas para todo el personal.
  const equipos = true;
  const derrames = true;
  const [abierto, setAbierto] = useState(null);
  // ?camion=<id> llega desde el correo del checklist: abre la pestaña de camiones con ese registro desplegado.
  const [params, setParams] = useSearchParams();
  const camionId = params.get("camion");
  const [vista, setVistaBase] = useState(camionId ? "camiones" : equipos ? "unidades" : "derrames");
  const setVista = (v) => { setVistaBase(v); if (camionId) setParams({}, { replace: true }); };
  const [camionNuevo, setCamionNuevo] = useState(false);
  const [unidadId, setUnidadId] = useState("");
  const [foco, setFoco] = useState(false);
  // Configuración aparte de las pestañas: se abre desde su acceso sobre el banner.
  const [enBase, setEnBase] = useState(false);
  const q = useQuery({ queryKey: ["cheq", "unidades"], queryFn: () => cheq("unidades"), enabled: equipos });
  const vistas = [...(equipos ? [["unidades", "Unidades de emergencia"], ["camiones", "Checklist camiones (porteo)"]] : []), ...(derrames ? [["derrames", "Control de derrames y emergencia"]] : [])];
  const unidades = q.data?.items || [];
  const unidad = unidades.find((u) => u.id === (unidadId || unidades[0]?.id));

  if (camionNuevo) return <CamionForm onClose={() => setCamionNuevo(false)} />;
  if (abierto) return <CheqEditor key={abierto} id={abierto === "nuevo" ? null : abierto} unidad={unidad} onClose={() => setAbierto(null)} />;
  if (enBase && jefatura) return (
    <div className="flex flex-col gap-4">
      {!foco && <>
        <button onClick={() => setEnBase(false)} className="self-start inline-flex items-center gap-1.5 text-sm text-[#2a64b8] hover:underline"><ArrowLeft className="w-4 h-4" /> Volver a Chequeo de equipos</button>
        <div>
          <div className="font-mono text-[11px] tracking-[.1em] text-[#6b7778]">CONFIGURACIÓN DE JEFATURA</div>
          <h2 className="font-heading text-2xl text-[#16386a]">Base de camiones y conductores</h2>
          <p className="text-sm text-[#4b5b70] mt-1">Tractos, acoplados y conductores con sus documentos. El checklist de porteo los autocompleta por patente o nombre y alerta los documentos vencidos.</p>
        </div>
      </>}
      <FlotaPanel onFoco={setFoco} />
    </div>
  );

  const cabecera = { eyebrow: "PREVENCIÓN DE RIESGOS, SEGURIDAD Y EMERGENCIAS", titulo: "Chequeo de Equipos de Emergencia", texto: vista === "derrames" ? "Fichas de inspección e inventario de los equipos de control de derrames, con copia automática a Prevención de Riesgos." : "Verifica el material de las unidades de emergencia: cantidad presente, estado y hallazgos, con evidencia fotográfica y resumen automático." };

  return (
    <div className="flex flex-col gap-4">
      {jefatura && !foco && (
        <button onClick={() => setEnBase(true)} className="text-left rounded-xl bg-white border border-[#dde5e4] hover:border-[#2a64b8] hover:shadow-sm transition p-3.5 flex items-center gap-3">
          <span className="w-11 h-11 rounded-full bg-[#eef4fb] text-[#16386a] grid place-items-center flex-none"><Truck className="w-5 h-5" /></span>
          <span className="flex-1 min-w-0">
            <span className="block text-sm font-semibold text-[#16386a]">Base de camiones y conductores</span>
            <span className="block text-xs text-[#6b7778]">Sube los documentos de tractos, acoplados y conductores. Alimenta el checklist de porteo.</span>
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[#6b7778] flex-none"><Lock className="w-3.5 h-3.5" /> Solo Jefatura</span>
          <ChevronRight className="w-5 h-5 text-[#6b7778] flex-none" />
        </button>
      )}
      {!foco && <CabeceraModulo {...cabecera}>
        {vista === "derrames" ? null : vista === "camiones" ? (
          <button onClick={() => setCamionNuevo(true)} className="min-h-[48px] px-5 rounded-md bg-white text-[#0f2340] hover:bg-[#e3e9f1] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors">
            <Plus className="w-4 h-4" /> Nuevo checklist de camión
          </button>
        ) : <div className="flex flex-col sm:flex-row gap-2 md:items-end">
          {unidades.length > 1 && (
            <label className="flex flex-col gap-1 text-[11px] text-[#a9b9d0]">Unidad
              <select value={unidad?.id || ""} onChange={(e) => setUnidadId(e.target.value)} className="min-h-[48px] rounded-md bg-white/10 border border-white/20 text-white px-3 text-sm">
                {unidades.map((u) => <option key={u.id} value={u.id} className="text-[#1c2526]">{u.nombre}</option>)}
              </select>
            </label>
          )}
          <button disabled={!unidad || q.isLoading} onClick={() => setAbierto("nuevo")} className="min-h-[48px] px-5 rounded-md bg-white text-[#0f2340] hover:bg-[#e3e9f1] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60">
            {q.isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Nuevo chequeo
          </button>
        </div>}
      </CabeceraModulo>}
      {vistas.length > 1 && !foco && <div className="flex gap-1 p-1 rounded-lg bg-white border border-[#dde5e4] md:self-start overflow-x-auto [scrollbar-width:none]">
        {vistas.map(([v, l]) => (
          <button key={v} onClick={() => setVista(v)} className={"flex-none min-h-[44px] md:min-h-[40px] px-3 md:px-4 rounded-md text-[13px] md:text-sm font-medium whitespace-nowrap " + (vista === v ? "bg-[#16386a] text-white" : "text-[#4b5b70] hover:text-[#16386a]")}>{l}</button>
        ))}
      </div>}
      {vista === "derrames" ? <DerrPanel supervisor={panel} onFoco={setFoco} /> : vista === "camiones" ? <CamionLista abrirId={camionId} /> : <>
      {unidad && <p className="text-xs text-[#6b7778] px-1">Unidad activa: <span className="font-medium text-[#16386a]">{unidad.nombre}</span> · {unidad.items.length} materiales en {(unidad.items.reduce((s, i) => s.concat(i.ubicacion), []).filter((v, i, a) => a.indexOf(v) === i)).length} ubicaciones</p>}
      {panel ? <CheqPanel onOpen={setAbierto} /> : <CheqLista onOpen={setAbierto} />}
      </>}
    </div>
  );
}