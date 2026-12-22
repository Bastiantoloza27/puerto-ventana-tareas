import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { card, SH } from "@/lib/apr";

// Al abrir el turno con la cuenta compartida: quién está de turno. Sin elegir, no se muestran las tareas.
export default function QuienTurno({ turno, onPick }) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["vig-nombres"],
    queryFn: async () => (await base44.functions.invoke("turnoVigilante", { accion: "lista" })).data?.nombres || [],
    staleTime: 5 * 60 * 1000,
  });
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
      {data && !data.length && <div className="text-sm text-[#5b6b80]">Aún no hay vigilantes en el equipo. Jefatura los agrega en Usuarios y perfiles.</div>}
      {data?.length > 0 && (
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium text-[#16386a]">Vigilante de turno</span>
          <select defaultValue="" onChange={(e) => e.target.value && onPick(e.target.value)} className="min-h-[56px] rounded-lg border-2 border-[#cdd4d4] focus:border-[#2a64b8] px-3 bg-white text-lg text-[#16386a]">
            <option value="" disabled>Elige tu nombre…</option>
            {data.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
      )}
      <button onClick={() => base44.auth.logout(window.location.origin + "/login")} className="self-start text-sm text-[#5b6b80] underline">Cerrar sesión</button>
    </div>
  );
}
