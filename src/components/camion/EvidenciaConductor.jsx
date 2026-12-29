import { useQuery } from "@tanstack/react-query";
import { Eye, Lock } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import usePerfil from "@/hooks/usePerfil";
import { flota, abrirArchivo, DOCS_CONDUCTOR, estadoDoc, fechaCl } from "@/lib/flota";

// Evidencia del conductor guardada con el checklist (licencia, cédula y antecedentes a esa fecha). Solo la ve la Jefatura.
export default function EvidenciaConductor({ checklistId }) {
  const { isAdmin } = usePerfil();
  const q = useQuery({ queryKey: ["flota", "evidencia", checklistId], queryFn: () => flota("evidencia", { checklist_id: checklistId }), enabled: isAdmin && !!checklistId });
  const ev = q.data?.item;
  if (!isAdmin || !ev) return null;
  const ver = (k) => abrirArchivo("evidencia", ev.id, k).catch((e) => toast({ title: "No se pudo abrir el archivo", description: e?.response?.data?.error || e.message, variant: "destructive" }));
  return (
    <div className="mt-2 rounded-lg border border-[#dde5e4] bg-[#f7f9fb] px-3 py-2.5 flex flex-col gap-1.5">
      <div className="text-xs font-medium text-[#16386a] inline-flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" /> Evidencia del conductor · solo Jefatura</div>
      {DOCS_CONDUCTOR.map(([k, l]) => {
        const d = ev.docs?.[k] || {};
        const e = estadoDoc(d.vence);
        return (
          <div key={k} className="flex items-center justify-between gap-2 text-xs">
            <span className="text-[#4b5b70]">{l}{d.clase ? ` clase ${d.clase}` : ""}{d.vence ? ` · vence ${fechaCl(d.vence)}` : ""} <span className={"ml-1 px-1.5 py-0.5 rounded " + e.cls}>{e.txt}</span></span>
            {d.archivo ? <button onClick={() => ver(k)} className="inline-flex items-center gap-1 text-[#2a64b8] hover:underline flex-none"><Eye className="w-3.5 h-3.5" /> Ver</button> : <span className="text-[#6b7778] flex-none">Sin archivo</span>}
          </div>
        );
      })}
    </div>
  );
}
