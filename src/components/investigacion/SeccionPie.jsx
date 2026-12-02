import { useState } from "react";
import { Loader2, Save, CheckCircle2, RotateCcw } from "lucide-react";
import { attempt } from "@/lib/safe";
import { btnP, btnS } from "@/lib/coord";
import { inv } from "@/lib/investigacion";

// Pie de cada sección: guardar avances y marcar la sección como completa.
export default function SeccionPie({ id, seccion, lista, dirty, busy, onGuardar, refresh }) {
  const [marcando, setMarcando] = useState(false);
  const marcar = async () => {
    setMarcando(true);
    const ok = await attempt(() => inv("completar", { id, seccion, lista: !lista }), lista ? "Sección reabierta" : "Sección marcada completa");
    setMarcando(false);
    if (ok) refresh();
  };
  return (
    <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#e3e9f1]">
      {onGuardar && (
        <button disabled={busy || !dirty} onClick={onGuardar} className={btnP}>
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Guardar avances
        </button>
      )}
      {onGuardar && <span className="text-xs text-[#6b7778]">{dirty ? "Hay cambios sin guardar" : "Sin cambios pendientes"}</span>}
      <button disabled={marcando || !!dirty} onClick={marcar} className={btnS + " ml-auto disabled:opacity-50"}>
        {lista ? <RotateCcw className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
        {lista ? "Reabrir sección" : "Marcar sección completa"}
      </button>
    </div>
  );
}