import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { FolderOpen, Trash2, RotateCcw } from "lucide-react";
import { card } from "@/lib/apr";
import { inv, nombreEstado, fechaCl } from "@/lib/investigacion";
import useAccionInv from "@/hooks/useAccionInv";
import AccionCard from "@/components/investigacion/AccionCard";

// Expedientes del equipo investigador y medidas correctivas a cargo de quien entra.
// Jefatura puede eliminar una investigación (con motivo) y restaurarla después.
export default function MisInvestigaciones() {
  const q = useQuery({ queryKey: ["investigaciones"], queryFn: () => inv("lista") });
  const { busy, run } = useAccionInv(() => q.refetch());
  if (q.isLoading) return <div className="py-24 grid place-items-center"><div className="w-7 h-7 border-[3px] border-[#cdd4d4] border-t-[#2a64b8] rounded-full animate-spin" /></div>;
  const { expedientes = [], acciones = [], eliminadas = [], es_validador } = q.data || {};
  const eliminar = (e) => {
    const motivo = window.prompt(`Vas a eliminar la investigación ${e.folio}. Deja de aparecer en las listas, pero se conserva y se puede restaurar.\n\nMotivo para eliminarla:`);
    if (!motivo?.trim()) return;
    run("eliminar", { id: e.id, motivo: motivo.trim() }, "Investigación eliminada");
  };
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
          <div key={e.id} className="flex items-center gap-2">
            <Link to={`/investigacion?id=${e.id}`} className="flex-1 min-w-0 flex flex-wrap items-center gap-3 rounded-lg border border-[#dde5e4] hover:border-[#2a64b8] p-3">
              <FolderOpen className="w-4 h-4 text-[#2a64b8]" />
              <span className="font-medium text-sm">{e.folio}</span>
              <span className="text-xs text-[#5b6b80]">Incidente {e.incidente_folio} · inició {e.responsable}</span>
              <span className="ml-auto text-[11px] px-2 py-0.5 rounded-full bg-[#dbe7f7] text-[#16386a]">{nombreEstado(e.estado)}</span>
            </Link>
            {es_validador && (
              <button type="button" disabled={busy} onClick={() => eliminar(e)} aria-label={`Eliminar investigación ${e.folio}`} title="Eliminar investigación" className="p-2.5 rounded-md hover:bg-[#f6e4e0] disabled:opacity-50">
                <Trash2 className="w-4 h-4 text-[#9b3b2e]" />
              </button>
            )}
          </div>
        ))}
      </section>
      {es_validador && eliminadas.length > 0 && (
        <section className={card + " p-5 flex flex-col gap-2"}>
          <div className="font-mono text-[10.5px] tracking-[.12em] text-[#9b3b2e]">INVESTIGACIONES ELIMINADAS</div>
          <div className="text-xs text-[#6b7778]">Solo Jefatura las ve. Se conservan completas y se pueden restaurar.</div>
          {eliminadas.map((e) => (
            <div key={e.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-[#e8c3bb] bg-[#fbf6f4] p-3">
              <span className="font-medium text-sm">{e.folio}</span>
              <span className="text-xs text-[#5b6b80] flex-1 min-w-[200px]">Eliminó {e.eliminado?.usuario} el {fechaCl(e.eliminado?.fecha)} · {e.eliminado?.motivo}</span>
              <Link to={`/investigacion?id=${e.id}`} className="text-sm text-[#2a64b8] font-medium">Ver</Link>
              <button type="button" disabled={busy} onClick={() => run("restaurar", { id: e.id }, "Investigación restaurada")} className="text-sm text-[#16386a] font-medium inline-flex items-center gap-1 disabled:opacity-50">
                <RotateCcw className="w-3.5 h-3.5" /> Restaurar
              </button>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
