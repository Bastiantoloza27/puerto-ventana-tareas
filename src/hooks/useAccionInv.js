import { useState } from "react";
import { attempt } from "@/lib/safe";
import { inv } from "@/lib/investigacion";

// Ejecuta una acción del expediente en el servidor, avisa el resultado y refresca.
export default function useAccionInv(refresh) {
  const [busy, setBusy] = useState(false);
  const run = async (accion, body, ok, fallo = "No se pudo completar") => {
    setBusy(true);
    const r = await attempt(() => inv(accion, body), ok, fallo);
    setBusy(false);
    if (r) refresh?.();
    return r;
  };
  return { busy, run };
}