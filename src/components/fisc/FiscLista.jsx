import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ClipboardList, Loader2 } from "lucide-react";
import { fis } from "@/lib/fiscalizacion";
import FiscFiltros from "@/components/fisc/FiscFiltros";
import FiscCard from "@/components/fisc/FiscCard";

// Listado filtrable: "mias" para el asesor, "todas" para el panel de Coordinación y Jefatura.
export default function FiscLista({ modo, panel, onOpen }) {
  const [filtros, setFiltros] = useState({});
  const q = useQuery({
    queryKey: ["fisc", modo, filtros],
    queryFn: () => fis("listar", { ...filtros, solo_mias: modo === "mias" }),
  });
  const items = q.data?.items || [];
  return (
    <div className="flex flex-col gap-3">
      <FiscFiltros v={filtros} set={setFiltros} panel={panel && modo === "todas"} />
      <div className="text-xs text-[#6b7778] px-1">{q.isLoading ? "Cargando…" : `${items.length} fiscalización(es)`}</div>
      {q.isLoading ? (
        <div className="py-16 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-[#2a64b8]" /></div>
      ) : !items.length ? (
        <div className="rounded-xl border border-dashed border-[#cdd4d4] bg-white/60 py-14 px-6 text-center">
          <ClipboardList className="w-7 h-7 mx-auto text-[#7088aa]" />
          <p className="mt-3 text-sm text-[#4b5b70]">No hay fiscalizaciones con estos filtros.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">{items.map((f) => <FiscCard key={f.id} f={f} onOpen={onOpen} panel={panel && modo === "todas"} />)}</div>
      )}
    </div>
  );
}