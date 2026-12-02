import { inp } from "@/lib/coord";

// Formulario a partir de una lista de campos: [clave, etiqueta, tipo, ayuda].
export default function Campos({ campos, valores, onChange }) {
  return (
    <div className="grid sm:grid-cols-2 gap-x-4 gap-y-3">
      {campos.map(([k, l, tipo, ayuda]) => (
        <label key={k} className={"flex flex-col gap-1 " + (tipo === "area" ? "sm:col-span-2" : "")}>
          <span className="text-xs font-medium text-[#3c4849]">{l}</span>
          {ayuda && <span className="text-xs text-[#6b7778]">{ayuda}</span>}
          {tipo === "area" ? (
            <textarea rows={3} value={valores[k] || ""} onChange={(e) => onChange(k, e.target.value)} className={inp} />
          ) : tipo === "sexo" ? (
            <select value={valores[k] || ""} onChange={(e) => onChange(k, e.target.value)} className={inp}>
              <option value="">Sin indicar</option><option value="F">F</option><option value="M">M</option>
            </select>
          ) : (
            <input type={tipo || "text"} value={valores[k] || ""} onChange={(e) => onChange(k, e.target.value)} className={inp} />
          )}
        </label>
      ))}
    </div>
  );
}