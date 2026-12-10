import { useEffect, useState } from "react";
import { Outlet, useLocation, Navigate } from "react-router-dom";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import Sidebar from "@/components/apr/Sidebar";
import ShiftPills from "@/components/apr/ShiftPills";
import MobileNav from "@/components/apr/MobileNav";
import useDay from "@/hooks/useDay";
import usePerfil from "@/hooks/usePerfil";
import useSoporteNoLeidos from "@/hooks/useSoporteNoLeidos";
import ViewAsSwitch from "@/components/apr/ViewAsSwitch";
import { kpi, ORDER, today, turnoActual } from "@/lib/apr";
import ProgDatePicker from "@/components/apr/ProgDatePicker";
import PerfilGate from "@/components/apr/PerfilGate";
import TurnosReabiertos from "@/components/apr/TurnosReabiertos";
import FechaTurnoPicker from "@/components/apr/FechaTurnoPicker";

const TITLES = { "/": "Inicio", "/turno": "Mi turno", "/cierre": "Novedades y cierre", "/programacion": "Programación del turno", "/reportes": "Reportes", "/catalogo": "Catálogo de actividades", "/usuarios": "Usuarios y perfiles", "/configuracion": "Configuración inicial", "/vigilantes": "Vigilantes", "/coordinacion": "Coordinación", "/incidentes": "Reporte de incidente", "/investigacion": "Investigaciones de incidentes", "/fiscalizacion": "Fiscalización de Contratistas", "/chequeo-equipos": "Chequeo de Equipos de Emergencia", "/soporte": "Soporte", "/hallazgos": "Reporte de condiciones" };

export default function AppLayout() {
  return <PerfilGate><AppShell /></PerfilGate>;
}

function AppShell() {
  const { pathname } = useLocation();
  const [progDate, setProgDate] = useState(today());
  // Se fija al abrir la app, así el 3° turno no salta de día al pasar la medianoche ni a las 08:00 mientras se cierra.
  const [enCurso, setEnCurso] = useState(() => turnoActual());
  const day = useDay(pathname === "/programacion" ? progDate : enCurso.fecha);
  const { readOnly, canPlan, perfil } = usePerfil();
  const soporteNoLeido = useSoporteNoLeidos();
  const [shift, setShift] = useState(enCurso.turno);
  const irATurno = (t) => { setEnCurso(t); setShift(t.turno); };
  const [clock, setClock] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setClock(new Date()), 30000); return () => clearInterval(t); }, []);

  const plan = day.plans[shift];
  const k = kpi(plan, day.execs, day.catalog);
  const novCount = day.novs.filter((n) => n.programacion_id === plan?.id).length;
  const unpub = ORDER.filter((x) => !day.plans[x] || day.plans[x].estado === "borrador").length;
  const eyebrow = format(clock, "EEEE dd·MM·yyyy · HH:mm", { locale: es }).toUpperCase();

  const turnoBadge = plan?.estado !== "borrador" && k.prog ? `${k.prog - k.pend}/${k.prog}` : "";

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#eef2f6] text-[#1c2526] font-body">
      <Sidebar turnoBadge={turnoBadge} novBadge={novCount || ""} progBadge={unpub} />
      <main className="flex-1 min-w-0 px-4 md:px-8 pt-[calc(env(safe-area-inset-top)+1.25rem)] md:pt-7 pb-[calc(env(safe-area-inset-bottom)+6rem)] md:pb-10 flex flex-col gap-4 md:gap-5 bg-[linear-gradient(180deg,#dde6f1_0,#eef2f6_260px)]">
        <div className="flex flex-col md:flex-row md:flex-wrap justify-between md:items-end gap-3 md:gap-3.5">
          <div>
            <div className="font-mono text-[11px] md:text-xs font-medium text-[#2a64b8] tracking-[.08em]">{eyebrow}</div>
            <h1 className="font-heading text-[26px] md:text-[34px] leading-[1.1] mt-1 md:mt-1.5">{TITLES[pathname] || "Programa APR"}</h1>
          </div>
          {!["/", "/reportes", "/catalogo", "/usuarios", "/configuracion", "/vigilantes", "/coordinacion", "/incidentes", "/investigacion", "/fiscalizacion", "/chequeo-equipos", "/soporte", "/hallazgos"].includes(pathname) && <ShiftPills day={day} shift={shift} setShift={setShift} />}
        </div>
        <ViewAsSwitch />
        {perfil !== "inspector" && <TurnosReabiertos actual={{ fecha: enCurso.fecha, turno: shift }} onOpen={irATurno} />}
        {pathname === "/programacion" && canPlan && <ProgDatePicker value={progDate} onChange={setProgDate} />}
        {["/turno", "/cierre"].includes(pathname) && canPlan && <FechaTurnoPicker value={enCurso.fecha} onChange={(fecha) => setEnCurso({ fecha, turno: shift })} onReset={() => irATurno(turnoActual())} />}
        {perfil === "inspector" && pathname !== "/chequeo-equipos" ? (
          <Navigate to="/chequeo-equipos" replace />
        ) : perfil === "vigilante" && pathname !== "/vigilantes" ? (
          <Navigate to="/vigilantes" replace />
        ) : (perfil === "asesor" && ["/programacion", "/catalogo", "/vigilantes"].includes(pathname)) || (perfil !== "jefatura" && pathname === "/configuracion") ? (
          <Navigate to="/" replace />
        ) : day.loading && perfil !== "inspector" ? (
          <div className="py-24 grid place-items-center"><div className="w-7 h-7 border-[3px] border-[#cdd4d4] border-t-[#2a64b8] rounded-full animate-spin" /></div>
        ) : (
          <Outlet context={{ day, shift, plan, k, readOnly, canPlan, irATurno }} />
        )}
      </main>
      <MobileNav turnoBadge={turnoBadge} novBadge={novCount || ""} progBadge={unpub} soporteBadge={soporteNoLeido || ""} />
    </div>
  );
}