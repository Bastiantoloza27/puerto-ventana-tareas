import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

// Cantidad de mensajes de soporte sin leer para la cuenta actual.
export default function useSoporteNoLeidos() {
  const { user } = useAuth();
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!user?.email) return;
    let vivo = true;
    const consulta = user.role === "admin"
      ? { autor_perfil: "asesor", leido_admin: false }
      : { asesor_email: user.email, autor_perfil: "jefatura", leido_asesor: false };
    const cargar = () => base44.entities.SoporteMensaje.count(consulta)
      .then((c) => { if (vivo) setN(c); })
      .catch(() => {});
    cargar();
    const un = base44.entities.SoporteMensaje.subscribe(cargar);
    return () => { vivo = false; un(); };
  }, [user?.email, user?.role]);

  return n;
}