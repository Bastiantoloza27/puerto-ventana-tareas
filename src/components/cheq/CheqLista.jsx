import { useQuery } from "@tanstack/react-query";
import { ClipboardCheck, Loader2 } from "lucide-react";
import { cheq } from "@/lib/chequeo";
import CheqCard from "@/components/cheq/CheqCard";

// Chequeos propios del inspector.
export default function CheqLista({ onOpen }) {
  const q = useQuery({ queryKey: ["cheq", "mias"], queryFn: () => cheq("listar", { solo_mias: true }) });
  const items = q.data?.items || [];
  if (q.isLoading) return <div className="py-16 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-[#2a64b8]" /></div>;
  if (!items.length) return (
    <div className="rounded-xl border border-dashed border-[#cdd4d4] bg-white/60 py-14 px-6 text-center">
      <ClipboardCheck className="w-7 h-7 mx-auto text-[#7088aa]" />
      <p className="mt-3 text-sm text-[#4b5b70]">Aún no tienes chequeos registrados.</p>
    </div>
  );
  return <div className="flex flex-col gap-2.5">{items.map((c) => <CheqCard key={c.id} c={c} onOpen={onOpen} />)}</div>;
}