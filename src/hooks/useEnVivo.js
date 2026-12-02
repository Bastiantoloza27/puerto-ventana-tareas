import { useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";

// Refresca la pantalla cuando otra persona crea o cambia un registro de la entidad.
export default function useEnVivo(entity, onChange) {
  const cb = useRef(onChange);
  cb.current = onChange;
  useEffect(() => {
    const un = base44.entities[entity].subscribe(() => cb.current());
    return un;
  }, [entity]);
}