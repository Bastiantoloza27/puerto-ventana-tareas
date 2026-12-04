import { Plus, Trash2, UserRound } from "lucide-react";
import { inp, btnS } from "@/lib/coord";
import { nuevoTrabajador } from "@/lib/fiscalizacion";

const CAMPO = inp + " min-h-[44px] text-base md:text-sm";

// Sección 3: trabajadores identificados en terreno (nombre, RUT y cargo).
export default function PersonalFisc({ personal = [], total, onChange, editable }) {
  const upd = (i, patch) => onChange(personal.map((p, j) => (j === i ? { ...p, ...patch } : p)));
  const n = Number(total) || 0;
  return (
    <div className="flex flex-col gap-2.5">
      <div className="text-xs text-[#4b5b70]">Trabajadores identificados: <b>{personal.length}</b>{n ? ` de ${n}` : ""}</div>
      {!editable && !personal.length && <p className="text-sm text-[#6b7778]">Sin trabajadores identificados.</p>}
      {personal.map((p, i) => editable ? (
        <div key={i} className="rounded-lg border border-[#e3e9f1] p-2.5 grid grid-cols-1 md:grid-cols-[1fr_160px_200px_auto] gap-2">
          <input value={p.nombre} onChange={(e) => upd(i, { nombre: e.target.value })} placeholder="Nombre completo" className={CAMPO} />
          <input value={p.rut} onChange={(e) => upd(i, { rut: e.target.value })} placeholder="RUT" className={CAMPO} />
          <input value={p.cargo} onChange={(e) => upd(i, { cargo: e.target.value })} placeholder="Cargo / oficio" className={CAMPO} />
          <button type="button" onClick={() => onChange(personal.filter((_, j) => j !== i))} className="min-h-[44px] px-3 rounded-md text-[#9b2c1f] hover:bg-[#fbeceb] inline-flex items-center justify-center gap-1.5 text-sm">
            <Trash2 className="w-4 h-4" /><span className="md:hidden">Quitar trabajador</span>
          </button>
        </div>
      ) : (
        <div key={i} className="flex items-center gap-2.5 text-sm rounded-md bg-[#f5f8fc] border border-[#e3e9f1] px-3 py-2">
          <UserRound className="w-4 h-4 text-[#7088aa] flex-none" />
          <span className="font-medium">{p.nombre || "—"}</span>
          <span className="text-xs text-[#4b5b70]">{[p.rut, p.cargo].filter(Boolean).join(" · ")}</span>
        </div>
      ))}
      {editable && (
        <button type="button" onClick={() => onChange([...personal, nuevoTrabajador()])} className={btnS + " self-start min-h-[44px]"}>
          <Plus className="w-4 h-4" /> Agregar trabajador
        </button>
      )}
    </div>
  );
}