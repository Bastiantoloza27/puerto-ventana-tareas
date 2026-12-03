import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { cheq } from "@/lib/chequeo";
import CheqLista from "@/components/cheq/CheqLista";
import CheqPanel from "@/components/cheq/CheqPanel";
import CheqEditor from "@/components/cheq/CheqEditor";

export default function ChequeoEquipos() {
  const { user } = useAuth();
  const panel = user?.role === "admin" || !!user?.coordinador;
  const [abierto, setAbierto] = useState(null);
  const [unidadId, setUnidadId] = useState("");
  const q = useQuery({ queryKey: ["cheq", "unidades"], queryFn: () => cheq("unidades") });
  const unidades = q.data?.items || [];
  const unidad = unidades.find((u) => u.id === (unidadId || unidades[0]?.id));

  if (abierto) return <CheqEditor key={abierto} id={abierto === "nuevo" ? null : abierto} unidad={unidad} onClose={() => setAbierto(null)} />;

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl bg-[#0f2340] text-white p-5 md:p-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <div className="font-mono text-[10.5px] tracking-[.14em] text-[#9cc0f0]">PREVENCIÓN DE RIESGOS, SEGURIDAD Y EMERGENCIAS</div>
          <h2 className="font-heading text-2xl md:text-[28px] mt-1.5">Chequeo de Equipos de Emergencia</h2>
          <p className="text-sm text-[#a9b9d0] mt-2 leading-relaxed">Verifica el material de las unidades de emergencia: cantidad presente, estado y hallazgos, con evidencia fotográfica y resumen automático.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 md:items-end">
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
        </div>
      </div>
      {unidad && <p className="text-xs text-[#6b7778] px-1">Unidad activa: <span className="font-medium text-[#16386a]">{unidad.nombre}</span> · {unidad.items.length} materiales en {(unidad.items.reduce((s, i) => s.concat(i.ubicacion), []).filter((v, i, a) => a.indexOf(v) === i)).length} ubicaciones</p>}
      {panel ? <CheqPanel onOpen={setAbierto} /> : <CheqLista onOpen={setAbierto} />}
    </div>
  );
}