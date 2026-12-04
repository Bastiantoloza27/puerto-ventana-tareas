import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import CabeceraModulo from "@/components/apr/CabeceraModulo";
import Conversacion from "@/components/soporte/Conversacion";
import { horaMensaje, nombreCorto } from "@/lib/soporte";

// Panel de Jefatura: un hilo privado por asesor.
export default function SoporteAdmin({ user }) {
  const [asesores, setAsesores] = useState([]);
  const [mensajes, setMensajes] = useState([]);
  const [sel, setSel] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let vivo = true;
    Promise.all([
      base44.entities.Integrante.filter({ perfil: "asesor" }, { sort: "nombre" }),
      base44.entities.SoporteMensaje.filter({}, { sort: "-fecha", limit: 300 }),
    ])
      .then(([ints, page]) => {
        if (!vivo) return;
        const lista = (ints.items || ints).map((i) => ({ nombre: i.nombre, email: i.email }));
        setAsesores(lista);
        setMensajes(page.items || []);
        setSel((s) => s || lista[0]?.email || null);
      })
      .finally(() => { if (vivo) setCargando(false); });

    const un = base44.entities.SoporteMensaje.subscribe((e) => {
      setMensajes((prev) => {
        if (e.type === "create") return prev.some((m) => m.id === e.data.id) ? prev : [e.data, ...prev];
        if (e.type === "update") return prev.map((m) => (m.id === e.data.id ? e.data : m));
        return prev.filter((m) => m.id !== e.id);
      });
    });
    return () => { vivo = false; un(); };
  }, []);

  const delAsesor = (email) => mensajes.filter((m) => m.asesor_email === email);
  const noLeidos = (email) => delAsesor(email).filter((m) => m.autor_perfil === "asesor" && !m.leido_admin).length;
  const hilo = sel ? delAsesor(sel).slice().reverse() : [];

  useEffect(() => {
    if (!sel) return;
    base44.entities.SoporteMensaje
      .updateMany({ asesor_email: sel, autor_perfil: "asesor", leido_admin: false }, { $set: { leido_admin: true } })
      .then(() => setMensajes((prev) => prev.map((m) => (m.asesor_email === sel && m.autor_perfil === "asesor" ? { ...m, leido_admin: true } : m))))
      .catch(() => {});
  }, [sel, hilo.length]);

  const enviar = async (texto) => {
    const asesor = asesores.find((a) => a.email === sel);
    const rec = await base44.entities.SoporteMensaje.create({
      asesor_email: sel,
      asesor_nombre: asesor?.nombre || "",
      autor: user?.full_name || user?.email,
      autor_email: user?.email,
      autor_perfil: "jefatura",
      texto,
      fecha: new Date().toISOString(),
      leido_admin: true,
      leido_asesor: false,
    });
    setMensajes((prev) => (prev.some((m) => m.id === rec.id) ? prev : [rec, ...prev]));
  };

  return (
    <div className="flex flex-col gap-4">
      <CabeceraModulo
        eyebrow="SOPORTE INDIVIDUAL"
        titulo="Soporte a asesores"
        texto="Conversaciones privadas con cada asesor de prevención: dudas, bloqueos o acompañamiento en terreno."
      />
      <div className="grid md:grid-cols-[300px_1fr] gap-4 items-start">
        <div className="rounded-xl border border-[#dde5e4] bg-white overflow-hidden">
          <div className="px-4 py-3 border-b border-[#e3e9f1] font-mono text-[10.5px] tracking-[.12em] text-[#2a64b8]">ASESORES ({asesores.length})</div>
          <div className="max-h-[300px] md:max-h-[476px] overflow-y-auto divide-y divide-[#eef2f6]">
            {cargando && <div className="p-4 text-sm text-[#6b7778]">Cargando…</div>}
            {!cargando && !asesores.length && <div className="p-4 text-sm text-[#6b7778]">No hay asesores registrados.</div>}
            {asesores.map((a) => {
              const h = delAsesor(a.email);
              const n = noLeidos(a.email);
              const ultimo = h[0];
              const activo = a.email === sel;
              return (
                <button
                  key={a.email}
                  onClick={() => setSel(a.email)}
                  className={"w-full text-left px-4 py-3 transition-colors " + (activo ? "bg-[#eaf1fb]" : "hover:bg-[#f7f9fc]")}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-[#1c2526] truncate">{nombreCorto(a.nombre)}</span>
                    {n > 0 && <span className="font-mono text-[10px] px-1.5 rounded-full bg-[#e3c77a] text-[#0f2340] flex-none">{n}</span>}
                  </div>
                  <div className="text-xs text-[#6b7778] truncate mt-0.5">
                    {ultimo ? `${ultimo.autor_perfil === "asesor" ? "" : "Tú: "}${ultimo.texto}` : "Sin mensajes"}
                  </div>
                  {ultimo && <div className="font-mono text-[10px] text-[#8a97a8] mt-1">{horaMensaje(ultimo.fecha)}</div>}
                </button>
              );
            })}
          </div>
        </div>
        <Conversacion
          user={user}
          mensajes={hilo}
          onEnviar={enviar}
          bloqueado={!sel}
          titulo={sel ? asesores.find((a) => a.email === sel)?.nombre || sel : "Selecciona un asesor"}
          subtitulo={sel ? `${sel} · hilo privado` : "Un hilo privado por asesor"}
          vacio="Aún no hay mensajes con este asesor. Escribe el primero para iniciar el acompañamiento."
        />
      </div>
    </div>
  );
}