import { useQuery } from "@tanstack/react-query";
import { Loader2, Truck, Lock } from "lucide-react";
import { camion } from "@/lib/camiones";
import CamionCard from "@/components/camion/CamionCard";

// Checklists de camiones registrados (Coordinación ve todos; el inspector, los suyos).
// abrirId: checklist que viene del enlace del correo; se abre desplegado si la persona tiene acceso.
export default function CamionLista({ abrirId }) {
  const q = useQuery({ queryKey: ["camiones"], queryFn: () => camion("listar") });
  const uno = useQuery({
    queryKey: ["camiones", "uno", abrirId],
    queryFn: () => camion("obtener", { id: abrirId }).catch((e) => ({ error: e?.response?.data?.error || "No se pudo abrir el checklist" })),
    enabled: !!abrirId,
  });
  const lista = q.data?.items || [];
  const extra = uno.data?.item && !lista.some((c) => c.id === uno.data.item.id) ? [uno.data.item] : [];
  const items = [...extra, ...lista];
  if (q.isLoading || (abrirId && uno.isLoading)) return <div className="py-16 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-[#2a64b8]" /></div>;
  const aviso = abrirId && uno.data?.error && (
    <div className="rounded-xl border border-[#f0d9d6] bg-[#fbeceb] px-4 py-3 text-sm text-[#9b2c1f] flex items-center gap-2">
      <Lock className="w-4 h-4 flex-none" /> {uno.data.error}. Lo pueden ver Jefatura, coordinadores y quien lo registró.
    </div>
  );
  if (!items.length) return (
    <div className="flex flex-col gap-2.5">
      {aviso}
      <div className="rounded-xl border border-dashed border-[#cdd4d4] bg-white/60 py-14 px-6 text-center">
        <Truck className="w-7 h-7 mx-auto text-[#7088aa]" />
        <p className="mt-3 text-sm text-[#4b5b70]">Aún no hay checklists de camiones. Regístralos al inicio de cada faena de porteo.</p>
      </div>
    </div>
  );
  return (
    <div className="flex flex-col gap-2.5">
      {aviso}
      {items.map((c) => <CamionCard key={c.id} c={c} destacado={!!uno.data?.item && c.id === uno.data.item.id} />)}
    </div>
  );
}
