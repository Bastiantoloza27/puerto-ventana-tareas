import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Lock, Search, FolderOpen, Loader2 } from "lucide-react";
import { attempt } from "@/lib/safe";
import { btnP } from "@/lib/coord";
import { inv, BLOQUEO } from "@/lib/investigacion";
import { requiereInvestigacion } from "@/lib/incidentes";

// Acción «Comenzar investigación» en el detalle de cualquier reporte, para todo el personal. Con el módulo sin habilitar se muestra con candado.
export default function BotonInvestigacion({ r }) {
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const q = useQuery({ queryKey: ["investigacion-estado", r.id], queryFn: () => inv("estado", { incidente_id: r.id }) });
  const e = q.data;
  const exp = e?.expediente;
  const comenzar = async () => {
    setBusy(true);
    const res = await attempt(() => inv("iniciar", { incidente_id: r.id }), "Investigación iniciada", "No se pudo iniciar la investigación");
    setBusy(false);
    if (res) nav(`/investigacion?id=${res.id}`);
  };
  return (
    <div className="rounded-lg bg-[#eef1f1] border border-[#d8dfdf] p-3 flex flex-wrap items-center gap-3">
      <div className="flex-1 min-w-[220px] text-sm text-[#3c4849]">
        {requiereInvestigacion(r) ? "Según el P-011 este incidente debe analizarse e investigarse (CTP, STP o alto potencial)." : "Puedes abrir una investigación de este incidente."}
        {e?.habilitado && exp && !exp.acceso && <span className="block text-xs mt-1">Investigación {exp.folio} en curso. No integras su equipo investigador.</span>}
        {!q.isLoading && !e?.habilitado && <span className="inline-flex items-center gap-1 mt-1 text-[11px] font-mono uppercase tracking-[.1em] text-[#5b6b80]"><Lock className="w-3 h-3" /> {BLOQUEO}</span>}
      </div>
      {q.isLoading && <Loader2 className="w-4 h-4 animate-spin text-[#5b6b80]" />}
      {!q.isLoading && !e?.habilitado && (
        <button disabled title={BLOQUEO} className="px-4 py-2.5 rounded-md bg-white border border-[#cdd4d4] text-sm font-medium text-[#6b7778] inline-flex items-center gap-1.5 cursor-not-allowed">
          <Lock className="w-4 h-4" /> {BLOQUEO}
        </button>
      )}
      {e?.habilitado && exp?.acceso && <button onClick={() => nav(`/investigacion?id=${exp.id}`)} className={btnP}><FolderOpen className="w-4 h-4" /> Abrir expediente</button>}
      {e?.habilitado && !exp && e.puede_iniciar && (
        <button disabled={busy} onClick={comenzar} className={btnP}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />} Comenzar investigación</button>
      )}
    </div>
  );
}