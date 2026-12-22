import { inp } from "@/lib/coord";

// Formulario a partir de una lista de campos: [clave, etiqueta, tipo, ayuda].
// bloqueados: claves que quedan en "No aplica" (atenuadas y de solo lectura).
export default function Campos({ campos, valores, onChange, bloqueados = [] }) {
  return (
    <div className="grid sm:grid-cols-2 gap-x-4 gap-y-3">
      {campos.map(([k, l, tipo, ayuda]) => {
        const off = bloqueados.includes(k);
        const ph = off ? "No aplica" : undefined;
        return (
          <label key={k} className={"flex flex-col gap-1 " + (tipo === "area" ? "sm:col-span-2 " : "") + (off ? "opacity-50" : "")}>
            <span className="text-xs font-medium text-[#3c4849]">{l}{off && <span className="font-normal text-[#6b7778]"> · No aplica</span>}</span>
            {ayuda && <span className="text-xs text-[#6b7778]">{ayuda}</span>}
            {tipo === "area" ? (
              <textarea rows={3} disabled={off} placeholder={ph} value={valores[k] || ""} onChange={(e) => onChange(k, e.target.value)} className={inp} />
            ) : tipo === "sexo" ? (
              <select disabled={off} value={valores[k] || ""} onChange={(e) => onChange(k, e.target.value)} className={inp}>
                <option value="">{off ? "No aplica" : "Sin indicar"}</option><option value="F">F</option><option value="M">M</option>
              </select>
            ) : (
              <input type={tipo || "text"} disabled={off} placeholder={ph} value={valores[k] || ""} onChange={(e) => onChange(k, e.target.value)} className={inp} />
            )}
          </label>
        );
      })}
    </div>
  );
}