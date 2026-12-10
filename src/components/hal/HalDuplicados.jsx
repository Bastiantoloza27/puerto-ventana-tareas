import { useQuery } from "@tanstack/react-query";
import { AlertTriangle } from "lucide-react";
import { hal, fDia } from "@/lib/hallazgos";

// Antes de reportar, muestra lo que el equipo ya tiene abierto en el mismo sector para evitar duplicados entre turnos.
export default function HalDuplicados({ sector, onOpen }) {
  const q = useQuery({ queryKey: ["hallazgos", "abiertos"], queryFn: () => hal("lista", { filtro: "abiertos" }) });
  const items = (q.data?.items || []).filter((h) => h.sector === sector);
  if (!sector || !items.length) return null;
  return (
    <div className="rounded-lg bg-[#fbf3dc] text-[#5c4710] p-3 text-sm flex flex-col gap-1.5 animate-in fade-in duration-200">
      <div className="font-medium inline-flex items-center gap-1.5"><AlertTriangle className="w-4 h-4" /> {items.length} hallazgo(s) abiertos en este sector. Revisa que no esté reportado.</div>
      {items.slice(0, 4).map((h) => (
        <button key={h.id} type="button" onClick={() => onOpen(h.id)} className="text-left underline-offset-2 hover:underline truncate">
          {h.folio} · {h.lugar} · {fDia(h.fecha)} ({h.reportante})
        </button>
      ))}
    </div>
  );
}