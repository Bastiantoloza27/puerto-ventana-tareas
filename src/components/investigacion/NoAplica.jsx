import { Ban, Undo2 } from "lucide-react";

// Marca "No aplica" de un bloque de preguntas sobre la persona: no bloquea el avance y se puede desmarcar.
export default function NoAplica({ activo, auto, etiqueta = "No aplica", onChange }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {activo && (
        <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#eef1f1] text-[#3c4849]">
          No aplica{auto ? " · sin personas lesionadas" : ""}
        </span>
      )}
      <button type="button" onClick={() => onChange(!activo)} className="text-xs text-[#2a64b8] font-medium inline-flex items-center gap-1 disabled:opacity-50">
        {activo ? <Undo2 className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
        {activo ? "Quitar «No aplica»" : `Marcar ${etiqueta.toLowerCase() === "no aplica" ? "«No aplica»" : etiqueta}`}
      </button>
    </div>
  );
}

// Contenido atenuado y de solo lectura mientras el bloque está en "No aplica".
export const Atenuado = ({ activo, children }) => (
  activo ? <fieldset disabled className="min-w-0 opacity-50">{children}</fieldset> : children
);
