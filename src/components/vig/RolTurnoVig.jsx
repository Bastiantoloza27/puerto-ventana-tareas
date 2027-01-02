import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { card, SH } from "@/lib/apr";
import { attempt } from "@/lib/safe";
import { sugeridoRol, primerNombre } from "@/lib/rolSeguridad";
import NombresVig from "@/components/vig/NombresVig";

// Jefatura elige qué vigilante queda en el turno. La rotativa de Seguridad solo sugiere.
export default function RolTurnoVig({ fecha, turno }) {
  const qc = useQueryClient();
  const [manual, setManual] = useState(false);
  const [busy, setBusy] = useState(false);
  const nombres = useQuery({
    queryKey: ["vig-nombres-jef"],
    queryFn: async () => (await base44.functions.invoke("turnoVigilante", { accion: "lista" })).data?.nombres || [],
    staleTime: 5 * 60 * 1000,
  });
  const rolQ = useQuery({
    queryKey: ["vig-rol", fecha, turno],
    queryFn: async () => (await base44.entities.RolVigilante.filter({ fecha, turno }, { limit: 1 })).items[0] || null,
  });
  const lista = nombres.data || [];
  const rec = rolQ.data;
  const sug = sugeridoRol(fecha, turno);
  const sugerido = sug && lista.includes(sug) ? sug : null;
  const asignado = rec?.asignado || null;

  const guardar = async (nombre) => {
    setBusy(true);
    const ok = await attempt(async () => {
      const me = await base44.auth.me().catch(() => null);
      const data = { asignado: nombre, sugerido: sug || "", asignado_por: me?.email || "" };
      if (rec) await base44.entities.RolVigilante.update(rec.id, data);
      else await base44.entities.RolVigilante.create({ fecha, turno, ...data });
      return true;
    }, nombre ? `Turno asignado a ${nombre}` : "Asignación quitada", "No se pudo guardar el vigilante del turno");
    setBusy(false);
    if (ok) { setManual(false); qc.invalidateQueries({ queryKey: ["vig-rol", fecha, turno] }); qc.invalidateQueries({ queryKey: ["vig-nombres"] }); }
  };

  const cargando = nombres.isLoading || rolQ.isLoading;
  return (
    <div className={card + " p-4 flex flex-col gap-3"}>
      <div className="flex justify-between items-baseline gap-2 flex-wrap">
        <span className="font-heading text-xl">Vigilante del turno</span>
        <span className="text-xs text-[#6b7778]">{SH[turno].name} · {fecha.split("-").reverse().join("-")}</span>
      </div>
      {cargando && <div className="py-4 grid place-items-center"><Loader2 className="w-5 h-5 animate-spin text-[#2a64b8]" /></div>}
      {!cargando && (
        <>
          {asignado && !manual && (
            <div className="flex flex-col gap-2 rounded-lg bg-[#eef3fb] border border-[#cfdcf0] p-3">
              <span className="text-sm text-[#5b6b80]">Asignado por Jefatura</span>
              <span className="font-heading text-xl text-[#16386a]">{asignado}</span>
              {sugerido && sugerido !== asignado && <span className="text-xs text-[#6b7778]">Según la rotativa correspondía {sugerido}.</span>}
              <div className="flex gap-2 flex-wrap">
                <button disabled={busy} onClick={() => setManual(true)} className="px-4 py-2.5 rounded-md text-sm border border-[#cdd4d4] hover:border-[#2a64b8] bg-white text-[#1c2526]">Cambiar</button>
                <button disabled={busy} onClick={() => guardar("")} className="px-4 py-2.5 rounded-md text-sm text-[#9b3b2e]">Quitar asignación</button>
              </div>
            </div>
          )}
          {!asignado && sugerido && !manual && (
            <div className="flex flex-col gap-3 rounded-lg bg-[#f4f7fc] border border-[#dde5e4] p-3">
              <span className="text-sm text-[#5b6b80]">Según la rotativa corresponde</span>
              <span className="font-heading text-xl text-[#16386a]">{sugerido}</span>
              <div className="grid sm:grid-cols-2 gap-2">
                <button disabled={busy} onClick={() => guardar(sugerido)} className="min-h-[48px] rounded-md bg-[#2a64b8] hover:bg-[#16386a] disabled:opacity-60 text-white font-medium flex items-center justify-center gap-2 transition-colors">
                  {busy && <Loader2 className="w-4 h-4 animate-spin" />}Elegir a {primerNombre(sugerido)}
                </button>
                <button disabled={busy} onClick={() => setManual(true)} className="min-h-[48px] rounded-md border-2 border-[#cdd4d4] hover:border-[#2a64b8] bg-white font-medium text-[#16386a] transition-colors">Elegir manualmente</button>
              </div>
            </div>
          )}
          {(manual || (!asignado && !sugerido)) && (
            <div className="flex flex-col gap-2">
              {!sugerido && !asignado && <span className="text-xs text-[#6b7778]">La rotativa no tiene sugerencia para este turno. Elige al vigilante.</span>}
              {lista.length ? <NombresVig nombres={lista} actual={asignado} onPick={guardar} disabled={busy} />
                : <span className="text-sm text-[#5b6b80]">Aún no hay vigilantes en el equipo. Agrégalos en Usuarios y perfiles.</span>}
              {(asignado || sugerido) && <button onClick={() => setManual(false)} className="self-start text-sm text-[#5b6b80] underline">Cancelar</button>}
            </div>
          )}
          <span className="text-xs text-[#6b7778]">El vigilante verá este nombre al abrir el turno y podrá confirmarlo.</span>
        </>
      )}
    </div>
  );
}
