import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ClipboardCheck, Loader2 } from "lucide-react";
import { cheq, hallazgos } from "@/lib/chequeo";
import CheqFiltros from "@/components/cheq/CheqFiltros";
import CheqCard from "@/components/cheq/CheqCard";

const STAT = "rounded-xl bg-white border border-[#dde5e4] p-3.5";

// Panel de supervisión: todos los chequeos, sus resultados y hallazgos.
export default function CheqPanel({ onOpen }) {
  const [filtros, setFiltros] = useState({});
  const q = useQuery({ queryKey: ["cheq", "panel", filtros], queryFn: () => cheq("listar", filtros) });
  const items = q.data?.items || [];
  const finalizados = items.filter((c) => c.estado === "finalizada").length;
  const conHallazgos = items.filter((c) => hallazgos(c.resumen) > 0).length;
  const faltantes = items.reduce((s, c) => s + (c.resumen?.faltante || 0), 0);
  const revisar = items.reduce((s, c) => s + (c.resumen?.danado || 0) + (c.resumen?.revisar || 0), 0);

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
        <div className={STAT}><div className="font-mono text-[10.5px] tracking-[.1em] text-[#6b7778]">CHEQUEOS</div><div className="font-heading text-2xl text-[#16386a] mt-1">{items.length}</div><div className="text-[11px] text-[#6b7778]">{finalizados} finalizados</div></div>
        <div className={STAT}><div className="font-mono text-[10.5px] tracking-[.1em] text-[#6b7778]">CON HALLAZGOS</div><div className="font-heading text-2xl text-[#9b2c1f] mt-1">{conHallazgos}</div><div className="text-[11px] text-[#6b7778]">chequeos a revisar</div></div>
        <div className={STAT}><div className="font-mono text-[10.5px] tracking-[.1em] text-[#6b7778]">FALTANTES</div><div className="font-heading text-2xl text-[#9b2c1f] mt-1">{faltantes}</div><div className="text-[11px] text-[#6b7778]">materiales marcados</div></div>
        <div className={STAT}><div className="font-mono text-[10.5px] tracking-[.1em] text-[#6b7778]">DAÑADOS / REVISAR</div><div className="font-heading text-2xl text-[#6d5310] mt-1">{revisar}</div><div className="text-[11px] text-[#6b7778]">materiales marcados</div></div>
      </div>
      <CheqFiltros v={filtros} set={setFiltros} />
      {q.isLoading ? (
        <div className="py-16 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-[#2a64b8]" /></div>
      ) : !items.length ? (
        <div className="rounded-xl border border-dashed border-[#cdd4d4] bg-white/60 py-14 px-6 text-center">
          <ClipboardCheck className="w-7 h-7 mx-auto text-[#7088aa]" />
          <p className="mt-3 text-sm text-[#4b5b70]">No hay chequeos con estos filtros.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">{items.map((c) => <CheqCard key={c.id} c={c} onOpen={onOpen} panel />)}</div>
      )}
    </div>
  );
}