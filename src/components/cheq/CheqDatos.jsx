import { inp } from "@/lib/coord";
import { TURNOS } from "@/lib/chequeo";

const CAMPOS = [["fecha", "Fecha", "date"], ["hora", "Hora", "time"], ["responsable", "Responsable"], ["kilometraje", "Kilometraje", "number"]];

// Encabezado del formulario: fecha, hora, turno, responsable y kilometraje.
export default function CheqDatos({ f, set, editable }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {CAMPOS.map(([k, l, type = "text"]) => (
        <label key={k} className={"flex flex-col gap-1.5 " + (k === "responsable" ? "col-span-2" : "")}>
          <span className="text-[13px] font-medium text-[#3c4849]">{l}</span>
          {editable ? (
            <input type={type} inputMode={type === "number" ? "numeric" : undefined} min={type === "number" ? 0 : undefined} value={f[k] ?? ""} onChange={(e) => set({ [k]: e.target.value })} className={inp + " min-h-[46px] text-base md:text-sm"} />
          ) : (
            <div className="min-h-[42px] rounded-md bg-[#f5f8fc] border border-[#e3e9f1] px-3 py-2.5 text-sm">{f[k] === "" || f[k] == null ? "—" : f[k]}</div>
          )}
        </label>
      ))}
      <label className="flex flex-col gap-1.5 col-span-2">
        <span className="text-[13px] font-medium text-[#3c4849]">Turno</span>
        {editable ? (
          <select value={f.turno || ""} onChange={(e) => set({ turno: e.target.value })} className={inp + " min-h-[46px] text-base md:text-sm"}>
            <option value="">Selecciona el turno</option>
            {TURNOS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        ) : (
          <div className="min-h-[42px] rounded-md bg-[#f5f8fc] border border-[#e3e9f1] px-3 py-2.5 text-sm">{f.turno || "—"}</div>
        )}
      </label>
    </div>
  );
}