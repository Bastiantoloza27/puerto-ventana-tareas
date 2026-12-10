import { TIPOS } from "@/lib/derrames";

// Filtros del historial: equipo, rango de fechas e inspector (este último solo para supervisores).
export default function DerrFiltros({ f, set, supervisor }) {
  const cls = "w-full min-w-0 min-h-[46px] md:min-h-[42px] px-3 rounded-md border border-[#cdd4d4] bg-white text-sm focus:outline-none focus:border-[#2a64b8]";
  const lb = "flex flex-col gap-1 text-[11px] text-[#5b6b80]";
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
      <label className={lb + " col-span-2 md:col-span-1"}>Equipo
        <select value={f.tipo} onChange={(e) => set({ ...f, tipo: e.target.value })} className={cls}>
          <option value="">Todos los equipos</option>
          {TIPOS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </label>
      <label className={lb}>Desde<input type="date" value={f.desde} onChange={(e) => set({ ...f, desde: e.target.value })} className={cls} /></label>
      <label className={lb}>Hasta<input type="date" value={f.hasta} onChange={(e) => set({ ...f, hasta: e.target.value })} className={cls} /></label>
      {supervisor && <label className={lb + " col-span-2 md:col-span-1"}>Inspector<input value={f.inspector} onChange={(e) => set({ ...f, inspector: e.target.value })} placeholder="Nombre" className={cls} /></label>}
    </div>
  );
}