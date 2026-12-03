import { inp } from "@/lib/coord";

// Campos simples de las secciones 1, 2 y 3: [clave, etiqueta, tipo].
export default function CamposFisc({ campos, f, set, editable }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {campos.map(([k, l, type = "text"]) => (
        <label key={k} className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-[#3c4849]">{l}</span>
          {editable ? (
            <input
              type={type}
              inputMode={type === "number" ? "numeric" : undefined}
              min={type === "number" ? 0 : undefined}
              value={f[k] ?? ""}
              onChange={(e) => set({ [k]: e.target.value })}
              className={inp + " min-h-[46px] text-base md:text-sm"}
            />
          ) : (
            <div className="min-h-[42px] rounded-md bg-[#f5f8fc] border border-[#e3e9f1] px-3 py-2.5 text-sm">{f[k] === "" || f[k] == null ? "—" : f[k]}</div>
          )}
        </label>
      ))}
    </div>
  );
}