// Grupo de botones de selección única, usado en el formulario de incidentes.
export default function Opciones({ value, opciones, onPick, tono = "azul" }) {
  const on = tono === "rojo" ? "bg-[#b9574a] border-[#b9574a] text-white" : "bg-[#2a64b8] border-[#2a64b8] text-white";
  return (
    <div className="flex flex-wrap gap-1.5" role="group">
      {opciones.map(([v, l]) => (
        <button key={String(v)} type="button" aria-pressed={value === v} onClick={() => onPick(v)}
          className={"min-h-[40px] px-3 py-2 rounded-[14px] border text-sm transition-colors " + (value === v ? on : "bg-white border-[#cdd4d4] text-[#1c2526] hover:border-[#2a64b8]")}>{l}</button>
      ))}
    </div>
  );
}

export const Campo = ({ label, hint, children }) => (
  <label className="flex flex-col gap-1.5">
    <span className="text-xs font-medium text-[#1c2526]">{label}{hint && <span className="font-normal text-[#6b7778]"> · {hint}</span>}</span>
    {children}
  </label>
);