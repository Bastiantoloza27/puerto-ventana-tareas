import { inp } from "@/lib/coord";

const CAMPO = inp + " min-h-[44px] text-base md:text-sm";

// Filtros del panel de supervisión.
export default function CheqFiltros({ v, set }) {
  const c = (k) => ({ value: v[k] || "", onChange: (e) => set({ ...v, [k]: e.target.value }) });
  return (
    <div className="rounded-xl bg-white border border-[#dde5e4] p-3 md:p-4 grid grid-cols-2 md:grid-cols-4 gap-2.5">
      <label className="flex flex-col gap-1 text-xs text-[#4b5b70]">Desde<input type="date" {...c("desde")} className={CAMPO} /></label>
      <label className="flex flex-col gap-1 text-xs text-[#4b5b70]">Hasta<input type="date" {...c("hasta")} className={CAMPO} /></label>
      <label className="flex flex-col gap-1 text-xs text-[#4b5b70]">Inspector<input placeholder="Nombre" {...c("inspector")} className={CAMPO} /></label>
      <label className="flex flex-col gap-1 text-xs text-[#4b5b70]">Estado
        <select {...c("estado")} className={CAMPO}><option value="">Todos</option><option value="borrador">Borrador</option><option value="finalizada">Finalizado</option></select>
      </label>
      <label className="col-span-2 md:col-span-4 inline-flex items-center gap-2 min-h-[40px] text-sm text-[#3c4849]">
        <input type="checkbox" checked={!!v.con_hallazgos} onChange={(e) => set({ ...v, con_hallazgos: e.target.checked })} className="w-4 h-4 accent-[#2a64b8]" />
        Mostrar solo chequeos con hallazgos
      </label>
    </div>
  );
}