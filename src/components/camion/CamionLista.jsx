import { useQuery } from "@tanstack/react-query";
import { Loader2, Truck } from "lucide-react";
import { camion } from "@/lib/camiones";
import CamionCard from "@/components/camion/CamionCard";

// Checklists de camiones registrados (Coordinación ve todos; el inspector, los suyos).
export default function CamionLista() {
  const q = useQuery({ queryKey: ["camiones"], queryFn: () => camion("listar") });
  const items = q.data?.items || [];
  if (q.isLoading) return <div className="py-16 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-[#2a64b8]" /></div>;
  if (!items.length) return (
    <div className="rounded-xl border border-dashed border-[#cdd4d4] bg-white/60 py-14 px-6 text-center">
      <Truck className="w-7 h-7 mx-auto text-[#7088aa]" />
      <p className="mt-3 text-sm text-[#4b5b70]">Aún no hay checklists de camiones. Regístralos al inicio de cada faena de porteo.</p>
    </div>
  );
  return <div className="flex flex-col gap-2.5">{items.map((c) => <CamionCard key={c.id} c={c} />)}</div>;
}