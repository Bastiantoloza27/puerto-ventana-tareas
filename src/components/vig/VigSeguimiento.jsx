import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { card, SH } from "@/lib/apr";
import { PUESTOS, tareasPuesto, avance, corto } from "@/lib/vigilantes";
import PuestoAvance from "@/components/vig/PuestoAvance";
import KpiRow from "@/components/apr/KpiRow";

const hora = (iso) => { try { return new Date(iso).toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit", timeZone: "America/Santiago" }); } catch { return ""; } };

// Quién abrió el turno con la cuenta compartida y desde qué equipo. Solo Jefatura.
function Aperturas({ fecha, turno }) {
  const { data = [], isLoading } = useQuery({
    queryKey: ["vig-aperturas", fecha, turno],
    queryFn: async () => (await base44.entities.AperturaTurnoVigilante.filter({ fecha, turno }, { sort: "inicio", limit: 50 })).items,
  });
  return (
    <div className={card + " p-4 flex flex-col gap-2"}>
      <span className="font-medium text-[#16386a]">Quién abrió el turno y desde qué equipo</span>
      {isLoading ? <span className="text-sm text-[#6b7778]">Cargando…</span> : !data.length ? <span className="text-sm text-[#6b7778]">Nadie ha abierto este turno todavía.</span> : (
        <div className="flex flex-col divide-y divide-[#eef1f1]">
          {data.map((x) => (
            <div key={x.id} className="py-2 flex flex-wrap gap-x-4 gap-y-0.5 text-sm">
              <span className="font-mono w-12">{hora(x.inicio)}</span>
              <span className="font-medium min-w-[160px]">{x.vigilante}</span>
              <span className="text-[#3c4849] min-w-[120px]">{corto(x.puesto)}</span>
              <span className="text-[#5b6b80]">{[x.tipo_equipo, x.sistema, x.navegador].filter(Boolean).join(" · ")}</span>
              <span className="text-xs text-[#6b7778] w-full">Equipo {x.dispositivo_id || "sin código"}{x.ip ? ` · red ${x.ip}` : ""}{x.cuenta_email ? ` · cuenta ${x.cuenta_email}` : ""}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function VigSeguimiento({ v, fecha, turno }) {
  const total = avance(PUESTOS.flatMap(([p]) => tareasPuesto(v, fecha, turno, p)));
  return (
    <div className="flex flex-col gap-4">
      <span className="font-heading text-xl">Cumplimiento en vivo · {SH[turno].name}</span>
      <KpiRow k={total} />
      <div className="grid md:grid-cols-2 gap-3 items-start">
        {PUESTOS.map(([p]) => <PuestoAvance key={p} v={v} fecha={fecha} turno={turno} puesto={p} />)}
      </div>
      <Aperturas fecha={fecha} turno={turno} />
    </div>
  );
}