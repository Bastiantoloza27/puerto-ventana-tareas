import { useQuery } from "@tanstack/react-query";
import { ClipboardList } from "lucide-react";
import { card } from "@/lib/apr";
import { hal } from "@/lib/hallazgos";
import HalCard from "@/components/hal/HalCard";

const VACIO = { abiertos: "No hay hallazgos abiertos.", cerrados: "Aún no hay hallazgos cerrados.", mios: "Todavía no has reportado condiciones." };

export default function HalLista({ filtro, onOpen }) {
  const q = useQuery({ queryKey: ["hallazgos", filtro], queryFn: () => hal("lista", { filtro }) });
  if (q.isLoading) return <div className="py-16 grid place-items-center"><div className="w-7 h-7 border-[3px] border-[#cdd4d4] border-t-[#2a64b8] rounded-full animate-spin" /></div>;
  const items = q.data?.items || [];
  if (!items.length) return (
    <div className={card + " p-10 flex flex-col items-center gap-2 text-center"}>
      <ClipboardList className="w-7 h-7 text-[#8fa3c0]" />
      <div className="text-sm text-[#5b6b80]">{VACIO[filtro]}</div>
    </div>
  );
  return <div className="grid lg:grid-cols-2 gap-3">{items.map((h) => <HalCard key={h.id} h={h} onOpen={onOpen} />)}</div>;
}