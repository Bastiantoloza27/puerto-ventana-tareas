import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { FolderOpen } from "lucide-react";
import { card } from "@/lib/apr";
import { inv, nombreEstado } from "@/lib/investigacion";
import AccionCard from "@/components/investigacion/AccionCard";

// Expedientes del equipo investigador y medidas correctivas a cargo de quien entra.
export default function MisInvestigaciones() {
  const q = useQuery({ queryKey: ["investigaciones"], queryFn: () => inv("lista") });
  if (q.isLoading) return <div className="py-24 grid place-items-center"><div className="w-7 h-7 border-[3px] border-[#cdd4d4] border-t-[#2a64b8] rounded-full animate-spin" /></div>;
  const { expedientes = [], acciones = [] } = q.data || {};
  return (
    <div className="flex flex-col gap-4">
      <section className={card + " p-5 flex flex-col gap-3"}>
        <div className="font-mono text-[10.5px] tracking-[.12em] text-[#2a64b8]">MEDIDAS CORRECTIVAS A MI CARGO</div>
        {!acciones.length && <div className="text-sm text-[#6b7778]">No tienes medidas asignadas.</div>}
        {acciones.map((a) => (
          <div key={a.expediente_id + a.id} className="flex flex-col gap-1">
            <div className="text-xs text-[#5b6b80]">Expediente {a.folio} · {nombreEstado(a.estado_expediente)}</div>
            <AccionCard expId={a.expediente_id} a={a} puedeAvanzar={a.estado_expediente === "en_seguimiento"} refresh={() => q.refetch()} />
          </div>
        ))}
      </section>
      <section className={card + " p-5 flex flex-col gap-2"}>
        <div className="font-mono text-[10.5px] tracking-[.12em] text-[#2a64b8]">EXPEDIENTES DE INVESTIGACIÓN</div>
        {!expedientes.length && <div className="text-sm text-[#6b7778]">No integras ningún equipo investigador. Las investigaciones se inician desde la gestión de cada incidente.</div>}
        {expedientes.map((e) => (
          <Link key={e.id} to={`/investigacion?id=${e.id}`} className="flex flex-wrap items-center gap-3 rounded-lg border border-[#dde5e4] hover:border-[#2a64b8] p-3">
            <FolderOpen className="w-4 h-4 text-[#2a64b8]" />
            <span className="font-medium text-sm">{e.folio}</span>
            <span className="text-xs text-[#5b6b80]">Incidente {e.incidente_folio} · inició {e.responsable}</span>
            <span className="ml-auto text-[11px] px-2 py-0.5 rounded-full bg-[#dbe7f7] text-[#16386a]">{nombreEstado(e.estado)}</span>
          </Link>
        ))}
      </section>
    </div>
  );
}