import { Trash2 } from "lucide-react";
import { inp } from "@/lib/coord";

const L = ({ t, children, className = "" }) => <label className={"flex flex-col gap-1 " + className}><span className="text-xs font-medium text-[#3c4849]">{t}</span>{children}</label>;

// Una medida del plan: causa que ataca, responsable y plazo.
export default function AccionFila({ a, n, opcionesCausa, onChange, onRemove }) {
  const set = (k) => (e) => onChange({ ...a, [k]: e.target.value });
  return (
    <div className="rounded-lg border border-[#dde5e4] p-3 flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <span className="font-mono text-sm text-[#2a64b8]">Medida N° {n}</span>
        <button onClick={onRemove} aria-label="Quitar medida" className="ml-auto p-2 rounded-md hover:bg-[#f6e4e0]"><Trash2 className="w-4 h-4 text-[#9b3b2e]" /></button>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <L t="Causa asociada">
          <select value={a.causa_id || ""} onChange={set("causa_id")} className={inp}>
            <option value="">Elegir causa…</option>
            {opcionesCausa.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </L>
        <L t="Tipo de medida">
          <select value={a.tipo || "correctiva"} onChange={set("tipo")} className={inp}>
            <option value="correctiva">Correctiva (sobre este accidente)</option>
            <option value="preventiva">Preventiva (otros puestos con el mismo factor)</option>
          </select>
        </L>
        <L t="Medida adoptada" className="sm:col-span-2"><textarea rows={2} value={a.medida || ""} onChange={set("medida")} className={inp} /></L>
        <L t="Relacionada (puesto, equipo, taller)"><input value={a.relacionada || ""} onChange={set("relacionada")} className={inp} /></L>
        <L t="Plazo de implementación"><input type="date" value={a.plazo || ""} onChange={set("plazo")} className={inp} /></L>
        <L t="Responsable"><input value={a.responsable || ""} onChange={set("responsable")} className={inp} /></L>
        <L t="Correo del responsable (para que registre avances)"><input type="email" value={a.responsable_email || ""} onChange={set("responsable_email")} className={inp} /></L>
      </div>
    </div>
  );
}