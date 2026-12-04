import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import CabeceraModulo from "@/components/apr/CabeceraModulo";
import Conversacion from "@/components/soporte/Conversacion";

// Vista del asesor: su conversación privada con Jefatura.
export default function SoporteAsesor({ user }) {
  const [mensajes, setMensajes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const email = user?.email;

  useEffect(() => {
    if (!email) return;
    let vivo = true;
    base44.entities.SoporteMensaje
      .filter({ asesor_email: email }, { sort: "fecha", limit: 200 })
      .then((page) => { if (vivo) setMensajes(page.items || []); })
      .finally(() => { if (vivo) setCargando(false); });

    const un = base44.entities.SoporteMensaje.subscribe((e) => {
      if (e.data?.asesor_email && e.data.asesor_email !== email) return;
      setMensajes((prev) => {
        if (e.type === "create") return prev.some((m) => m.id === e.data.id) ? prev : [...prev, e.data];
        if (e.type === "update") return prev.map((m) => (m.id === e.data.id ? e.data : m));
        return prev.filter((m) => m.id !== e.id);
      });
    });
    return () => { vivo = false; un(); };
  }, [email]);

  const pendientes = mensajes.filter((m) => m.autor_perfil === "jefatura" && !m.leido_asesor).length;
  useEffect(() => {
    if (!email || !pendientes) return;
    base44.entities.SoporteMensaje
      .updateMany({ asesor_email: email, autor_perfil: "jefatura", leido_asesor: false }, { $set: { leido_asesor: true } })
      .then(() => setMensajes((prev) => prev.map((m) => (m.autor_perfil === "jefatura" ? { ...m, leido_asesor: true } : m))))
      .catch(() => {});
  }, [email, pendientes]);

  const enviar = async (texto) => {
    const rec = await base44.entities.SoporteMensaje.create({
      asesor_email: email,
      asesor_nombre: user?.full_name || "",
      autor: user?.full_name || email,
      autor_email: email,
      autor_perfil: "asesor",
      texto,
      fecha: new Date().toISOString(),
      leido_admin: false,
      leido_asesor: true,
    });
    setMensajes((prev) => (prev.some((m) => m.id === rec.id) ? prev : [...prev, rec]));
  };

  return (
    <div className="flex flex-col gap-4">
      <CabeceraModulo
        eyebrow="SOPORTE INDIVIDUAL"
        titulo="Soporte de Jefatura"
        texto="Tu canal privado con Jefatura de Prevención para resolver dudas o bloqueos en terreno."
      />
      <div className="max-w-2xl w-full">
        {cargando ? (
          <div className="rounded-xl border border-[#dde5e4] bg-white h-[520px] grid place-items-center">
            <div className="w-7 h-7 border-[3px] border-[#cdd4d4] border-t-[#2a64b8] rounded-full animate-spin" />
          </div>
        ) : (
          <Conversacion
            user={user}
            mensajes={mensajes}
            onEnviar={enviar}
            titulo="Jefatura de Prevención"
            subtitulo="Conversación privada · solo tú y Jefatura"
            vacio="Aún no hay mensajes. Escríbenos si necesitas apoyo con tus turnos, evidencias o procedimientos."
          />
        )}
      </div>
    </div>
  );
}