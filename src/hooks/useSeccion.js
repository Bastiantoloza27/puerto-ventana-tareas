import { useState } from "react";
import { attempt } from "@/lib/safe";
import { inv } from "@/lib/investigacion";

// Estado de una sección del expediente: valores en pantalla, cambios pendientes y guardado de avances.
export default function useSeccion(id, seccion, inicial, refresh) {
  const [v, setV] = useState(inicial || {});
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k, val) => { setV((p) => ({ ...p, [k]: val })); setDirty(true); };
  const guardar = async () => {
    setBusy(true);
    const ok = await attempt(() => inv("guardar", { id, seccion, datos: v }), "Avances guardados");
    setBusy(false);
    if (ok) { setDirty(false); refresh(); }
  };
  return { v, set, dirty, busy, guardar };
}