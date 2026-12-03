import { Plus, Trash2, CheckCircle2, RotateCcw } from "lucide-react";
import { inp, btnS } from "@/lib/coord";
import { nuevaAccion, fechaCorta } from "@/lib/fiscalizacion";
import AccionEstado from "@/components/fisc/AccionEstado";

// Sección 7: varias acciones correctivas con responsable y plazo; seguimiento una vez finalizada.
export default function AccionesFisc({ acciones, onChange, editable, onSeguir }) {
  const upd = (i, patch) => onChange(acciones.map((a, j) => (j === i ? { ...a, ...patch } : a)));
  if (!editable && !acciones.length) return <p className="text-sm text-[#6b7778]">Sin acciones correctivas registradas.</p>;
  return (
    <div className="flex flex-col gap-2.5">
      {acciones.map((a, i) => editable ? (
        <div key={a.id} className="rounded-lg border border-[#e3e9f1] p-3 grid grid-cols-1 md:grid-cols-[1fr_220px_170px_auto] gap-2">
          <textarea rows={2} value={a.accion} onChange={(e) => upd(i, { accion: e.target.value })} placeholder="Acción correctiva" className={inp + " text-base md:text-sm resize-y"} />
          <input value={a.responsable} onChange={(e) => upd(i, { responsable: e.target.value })} placeholder="Responsable" className={inp + " min-h-[44px] text-base md:text-sm"} />
          <input type="date" value={a.plazo} onChange={(e) => upd(i, { plazo: e.target.value })} aria-label="Plazo" className={inp + " min-h-[44px] text-base md:text-sm"} />
          <button type="button" onClick={() => onChange(acciones.filter((_, j) => j !== i))} className="min-h-[44px] px-3 rounded-md text-[#9b2c1f] hover:bg-[#fbeceb] inline-flex items-center justify-center gap-1.5 text-sm">
            <Trash2 className="w-4 h-4" /><span className="md:hidden">Quitar acción</span>
          </button>
        </div>
      ) : (
        <div key={a.id} className="rounded-lg border border-[#e3e9f1] p-3 flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
          <div className="flex-1 text-sm">{a.accion}</div>
          <div className="text-xs text-[#4b5b70] md:w-[180px]">{a.responsable}</div>
          <div className="text-xs font-mono text-[#4b5b70] md:w-[90px]">{fechaCorta(a.plazo)}</div>
          <AccionEstado a={a} />
          {onSeguir && (
            <button type="button" onClick={() => onSeguir(a)} className={btnS + " min-h-[40px] justify-center"}>
              {a.estado === "cumplida" ? <><RotateCcw className="w-4 h-4" /> Reabrir</> : <><CheckCircle2 className="w-4 h-4" /> Marcar cumplida</>}
            </button>
          )}
        </div>
      ))}
      {editable && (
        <button type="button" onClick={() => onChange([...acciones, nuevaAccion()])} className={btnS + " self-start min-h-[44px]"}>
          <Plus className="w-4 h-4" /> Agregar acción correctiva
        </button>
      )}
    </div>
  );
}