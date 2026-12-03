import { inp } from "@/lib/coord";

const CAMPO = inp + " min-h-[44px] text-base md:text-sm";

// Filtros por fecha, empresa contratista, fiscalizador, resultado y estado.
export default function FiscFiltros({ v, set, panel }) {
  const c = (k) => ({ value: v[k] || "", onChange: (e) => set({ ...v, [k]: e.target.value }) });
  return (
    <div className="rounded-xl bg-white border border-[#dde5e4] p-3 md:p-4 grid grid-cols-2 md:grid-cols-6 gap-2.5">
      <label className="flex flex-col gap-1 text-xs text-[#4b5b70]">Desde<input type="date" {...c("desde")} className={CAMPO} /></label>
      <label className="flex flex-col gap-1 text-xs text-[#4b5b70]">Hasta<input type="date" {...c("hasta")} className={CAMPO} /></label>
      <label className="flex flex-col gap-1 text-xs text-[#4b5b70] col-span-2 md:col-span-1">Empresa<input placeholder="Contratista" {...c("empresa")} className={CAMPO} /></label>
      {panel && <label className="flex flex-col gap-1 text-xs text-[#4b5b70]">Fiscalizador<input placeholder="Nombre" {...c("fiscalizador")} className={CAMPO} /></label>}
      <label className="flex flex-col gap-1 text-xs text-[#4b5b70]">Resultado<input placeholder="Contiene…" {...c("resultado")} className={CAMPO} /></label>
      <label className="flex flex-col gap-1 text-xs text-[#4b5b70]">Estado
        <select {...c("estado")} className={CAMPO}><option value="">Todos</option><option value="borrador">Borrador</option><option value="finalizada">Finalizada</option></select>
      </label>
    </div>
  );
}