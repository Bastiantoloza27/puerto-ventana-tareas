import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { card, SH } from "@/lib/apr";
import { sugeridoRol, primerNombre } from "@/lib/rolSeguridad";
import NombresVig from "@/components/vig/NombresVig";

// Al abrir el turno con la cuenta compartida: quién está de turno. Sin elegir, no se muestran las tareas.
// Si Jefatura ya eligió al vigilante se muestra ese; si no, el que corresponde según la rotativa (solo sugerencia).
export default function QuienTurno({ fecha, turno, onPick }) {
  const [manual, setManual] = useState(false);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["vig-nombres", fecha, turno],
    queryFn: async () => {
      const d = (await base44.functions.invoke("turnoVigilante", { accion: "lista", fecha, turno })).data || {};
      return { nombres: d.nombres || [], asignado: d.asignado || null };
    },
    staleTime: 60 * 1000,
  });
  const nombres = data?.nombres || [];
  const rol = sugeridoRol(fecha, turno);
  const propuesto = data?.asignado || (rol && nombres.includes(rol) ? rol : null);
  return (
    <div className={card + " p-5 flex flex-col gap-4 max-w-2xl"}>
      <div className="flex flex-col gap-1">
        <span className="font-heading text-2xl">¿Quién está de turno?</span>
        <span className="text-sm text-[#5b6b80]">{SH[turno].name} · {SH[turno].hours}. Lo que registres quedará a tu nombre.</span>
      </div>
      {isLoading && <div className="py-6 grid place-items-center"><div className="w-6 h-6 border-[3px] border-[#cdd4d4] border-t-[#2a64b8] rounded-full animate-spin" /></div>}
      {error && (
        <div className="text-sm text-[#9b3b2e] flex flex-col gap-2">
          No se pudo cargar la lista de vigilantes.
          <button onClick={() => refetch()} className="self-start px-4 py-2 rounded-md border border-[#cdd4d4] text-[#1c2526]">Reintentar</button>
        </div>
      )}
      {data && !nombres.length && <div className="text-sm text-[#5b6b80]">Aún no hay vigilantes en el equipo. Jefatura los agrega en Usuarios y perfiles.</div>}
      {nombres.length > 0 && propuesto && !manual && (
        <div className="flex flex-col gap-3 rounded-lg bg-[#f4f7fc] border border-[#dde5e4] p-4">
          <span className="text-sm text-[#5b6b80]">{data.asignado ? "Jefatura asignó este turno a" : "Según la rotativa corresponde"}</span>
          <span className="font-heading text-2xl text-[#16386a]">{propuesto}</span>
          <div className="grid sm:grid-cols-2 gap-2.5">
            <button onClick={() => onPick(propuesto)} className="min-h-[56px] rounded-lg bg-[#2a64b8] hover:bg-[#16386a] text-white text-lg font-medium transition-colors">Elegir a {primerNombre(propuesto)}</button>
            <button onClick={() => setManual(true)} className="min-h-[56px] rounded-lg border-2 border-[#cdd4d4] hover:border-[#2a64b8] bg-white text-lg font-medium text-[#16386a] transition-colors">Elegir manualmente</button>
          </div>
        </div>
      )}
      {nombres.length > 0 && (!propuesto || manual) && (
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-[#16386a]">Toca tu nombre</span>
          <NombresVig nombres={nombres} onPick={onPick} />
          {propuesto && <button onClick={() => setManual(false)} className="self-start text-sm text-[#5b6b80] underline">Volver a la sugerencia</button>}
        </div>
      )}
      <button onClick={() => base44.auth.logout(window.location.origin + "/login")} className="self-start text-sm text-[#5b6b80] underline">Cerrar sesión</button>
    </div>
  );
}
