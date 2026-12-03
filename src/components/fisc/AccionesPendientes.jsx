import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, CheckCircle2, ListChecks } from "lucide-react";
import { fis, fechaCorta } from "@/lib/fiscalizacion";
import { attempt } from "@/lib/safe";
import { btnS } from "@/lib/coord";
import AccionEstado from "@/components/fisc/AccionEstado";

// Seguimiento centralizado de acciones correctivas pendientes, ordenadas por plazo.
export default function AccionesPendientes({ onOpen }) {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["fisc", "pendientes"], queryFn: () => fis("listar", { pendientes: true }) });
  const filas = (q.data?.items || [])
    .flatMap((f) => (f.acciones || []).filter((a) => a.estado !== "cumplida").map((a) => ({ f, a })))
    .sort((x, y) => (x.a.plazo || "9999").localeCompare(y.a.plazo || "9999"));
  const cumplir = async (f, a) => {
    if (await attempt(() => fis("seguimiento", { id: f.id, accion_id: a.id, estado: "cumplida" }), "Acción marcada como cumplida")) qc.invalidateQueries({ queryKey: ["fisc"] });
  };
  if (q.isLoading) return <div className="py-16 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-[#2a64b8]" /></div>;
  if (!filas.length) return (
    <div className="rounded-xl border border-dashed border-[#cdd4d4] bg-white/60 py-14 text-center">
      <ListChecks className="w-7 h-7 mx-auto text-[#7088aa]" /><p className="mt-3 text-sm text-[#4b5b70]">No hay acciones correctivas pendientes.</p>
    </div>
  );
  return (
    <div className="flex flex-col gap-2.5">
      {filas.map(({ f, a }) => (
        <div key={f.id + a.id} className="rounded-xl bg-white border border-[#dde5e4] p-4 flex flex-col md:flex-row md:items-center gap-2.5 md:gap-4">
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium">{a.accion}</div>
            <button onClick={() => onOpen(f.id)} className="text-xs text-[#2a64b8] hover:underline mt-1 text-left">{f.empresa} · {f.folio} · {f.fiscalizador}</button>
          </div>
          <div className="text-xs text-[#4b5b70] md:w-[170px]">Responsable: {a.responsable || "—"}</div>
          <div className="text-xs font-mono text-[#4b5b70] md:w-[100px]">Plazo {fechaCorta(a.plazo)}</div>
          <AccionEstado a={a} />
          <button onClick={() => cumplir(f, a)} className={btnS + " min-h-[42px] justify-center"}><CheckCircle2 className="w-4 h-4" /> Marcar cumplida</button>
        </div>
      ))}
    </div>
  );
}