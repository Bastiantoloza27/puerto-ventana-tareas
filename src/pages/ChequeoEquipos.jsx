import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { Lock } from "lucide-react";
import usePerfil from "@/hooks/usePerfil";
import { cheq } from "@/lib/chequeo";
import CabeceraModulo from "@/components/apr/CabeceraModulo";
import VistaPrevia from "@/components/apr/VistaPrevia";
import CheqMuestra from "@/components/cheq/CheqMuestra";
import CheqLista from "@/components/cheq/CheqLista";
import CheqPanel from "@/components/cheq/CheqPanel";
import CheqEditor from "@/components/cheq/CheqEditor";
import CamionForm from "@/components/camion/CamionForm";
import CamionLista from "@/components/camion/CamionLista";
import DerrPanel from "@/components/derr/DerrPanel";

export default function ChequeoEquipos() {
  const { user } = useAuth();
  const { perfil } = usePerfil();
  const panel = user?.role === "admin" || !!user?.coordinador;
  const equipos = panel || perfil === "inspector";
  // Control de derrames: registran Jefatura, coordinadores y asesores.
  const derrames = panel || perfil === "asesor";
  const acceso = equipos || derrames;
  const [abierto, setAbierto] = useState(null);
  const [vista, setVista] = useState(equipos ? "unidades" : "derrames");
  const [camionNuevo, setCamionNuevo] = useState(false);
  const [unidadId, setUnidadId] = useState("");
  const [foco, setFoco] = useState(false);
  const q = useQuery({ queryKey: ["cheq", "unidades"], queryFn: () => cheq("unidades"), enabled: equipos });
  const vistas = [...(equipos ? [["unidades", "Unidades de emergencia"], ["camiones", "Checklist camiones (porteo)"]] : []), ...(derrames ? [["derrames", "Control de derrames y emergencia"]] : [])];
  const unidades = q.data?.items || [];
  const unidad = unidades.find((u) => u.id === (unidadId || unidades[0]?.id));

  if (camionNuevo) return <CamionForm onClose={() => setCamionNuevo(false)} />;
  if (abierto) return <CheqEditor key={abierto} id={abierto === "nuevo" ? null : abierto} unidad={unidad} onClose={() => setAbierto(null)} />;

  const cabecera = { eyebrow: "PREVENCIÓN DE RIESGOS, SEGURIDAD Y EMERGENCIAS", titulo: "Chequeo de Equipos de Emergencia", texto: vista === "derrames" ? "Fichas de inspección e inventario de los equipos de control de derrames, con copia automática a Prevención de Riesgos." : "Verifica el material de las unidades de emergencia: cantidad presente, estado y hallazgos, con evidencia fotográfica y resumen automático." };

  if (!acceso) return (
    <div className="flex flex-col gap-4">
      <CabeceraModulo {...cabecera}>
        <span className="min-h-[48px] px-5 rounded-md bg-white/10 border border-white/20 text-white/80 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-not-allowed select-none"><Lock className="w-4 h-4" /> Acceso restringido</span>
      </CabeceraModulo>
      <VistaPrevia titulo="Acceso restringido" texto="Este módulo lo utilizan los Inspectores de Equipos de Emergencia y Coordinación para verificar el material de las unidades, registrar hallazgos y emitir el informe en PDF.">
        <CheqMuestra />
      </VistaPrevia>
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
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
      {vista === "derrames" ? <DerrPanel supervisor={panel} onFoco={setFoco} /> : vista === "camiones" ? <CamionLista /> : <>
      {unidad && <p className="text-xs text-[#6b7778] px-1">Unidad activa: <span className="font-medium text-[#16386a]">{unidad.nombre}</span> · {unidad.items.length} materiales en {(unidad.items.reduce((s, i) => s.concat(i.ubicacion), []).filter((v, i, a) => a.indexOf(v) === i)).length} ubicaciones</p>}
      {panel ? <CheqPanel onOpen={setAbierto} /> : <CheqLista onOpen={setAbierto} />}
      </>}
    </div>
  );
}