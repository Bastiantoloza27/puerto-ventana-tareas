import { NavLink } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { LOGO } from "@/lib/apr";
import SecurityBadges from "@/components/apr/SecurityBadges";
import usePerfil from "@/hooks/usePerfil";
import useSoporteNoLeidos from "@/hooks/useSoporteNoLeidos";
import { Eye, Lock } from "lucide-react";
import { setViewAs } from "@/components/apr/ViewAsSwitch";

const Label = ({ children }) => <div className="font-mono text-[10px] font-medium tracking-[.14em] text-[#7088aa] px-2.5 pt-3.5 pb-1">{children}</div>;

function Item({ to, label, badge, amber, lock }) {
  return (
    <NavLink to={to} end className={({ isActive }) => "flex justify-between items-center px-2.5 py-[9px] rounded-md text-sm font-medium transition-colors " + (isActive ? "bg-[#1c3d68] text-white" : "text-[#a9b9d0] hover:text-white")}>
      <span className="inline-flex items-center gap-1.5">{label}{lock && <Lock className="w-3.5 h-3.5 text-[#8fa3c0] flex-none" aria-label="En implementación" />}</span>
      {badge != null && badge !== "" && (amber
        ? <span className="font-mono text-[11px] px-[7px] py-px rounded-[9px] bg-[#e3c77a] text-[#0f2340]">{badge}</span>
        : <span className="font-mono text-[11px] text-[#9cc0f0]">{badge}</span>)}
    </NavLink>
  );
}

export default function Sidebar({ turnoBadge, novBadge, progBadge }) {
  const { user } = useAuth();
  const { isAdmin, perfil, realAdmin } = usePerfil();
  const soporteNoLeido = useSoporteNoLeidos();
  const ini = (user?.full_name || "Jefatura Prevención").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <aside className="hidden md:flex md:w-[232px] md:flex-none bg-[#0f2340] text-[#e6efee] px-4 py-6 flex-col gap-1 md:sticky md:top-0 md:h-screen overflow-auto">
      <div className="flex flex-col gap-3 px-2 pb-[22px] mb-2.5 border-b border-[#1e3557]">
        <img src={LOGO} alt="PVSA Puerto Ventanas S.A." className="h-[42px] w-auto self-start" />
        <div className="text-[13px] leading-tight"><div className="font-semibold text-white">Programa APR</div><div className="text-[#8fa3c0] text-xs">Actividades prevencionistas por turno</div></div>
      </div>
      {perfil === "inspector" ? <><Label>EMERGENCIAS</Label><Item to="/chequeo-equipos" label="Chequeo de equipos" /></> : perfil === "vigilante" ? <><Label>VIGILANCIA</Label><Item to="/vigilantes" label="Mis tareas" /></> : <>
      <Label>GENERAL</Label>
      <Item to="/" label="Inicio" />
      {(user?.coordinador || perfil === "jefatura") && <Item to="/coordinacion" label="Coordinación" />}
      <Item to="/fiscalizacion" label="Fiscalización de Contratistas" lock={user?.role !== "admin"} />
      <Item to="/chequeo-equipos" label="Chequeo de equipos" lock={!(user?.coordinador || perfil === "jefatura")} />
      <Label>TURNO</Label>
      <Item to="/turno" label="Mi turno" badge={turnoBadge} />
      <Item to="/cierre" label="Novedades y cierre" badge={novBadge} />
      <Item to="/incidentes" label="Reporte de incidente" />
      <Item to="/hallazgos" label="Reporte de condiciones" />
      <Item to="/investigacion" label="Investigaciones" />
      {perfil !== "asesor" && <>
        <Label>PLANIFICACIÓN</Label>
        <Item to="/programacion" label="Programación" badge={progBadge || null} amber />
        <Item to="/catalogo" label="Catálogo de actividades" />
        <Label>VIGILANCIA</Label>
        <Item to="/vigilantes" label="Vigilantes" />
      </>}
      <Label>TRAZABILIDAD</Label>
      <Item to="/reportes" label="Reportes" />
      {isAdmin && <><Label>ADMINISTRACIÓN</Label><Item to="/usuarios" label="Usuarios y perfiles" /></>}
      <Item to="/soporte" label="Soporte" badge={soporteNoLeido || ""} />
      </>}
      {realAdmin && perfil === "jefatura" && (
        <button onClick={() => setViewAs("asesor")} className="mt-3 mx-2.5 inline-flex items-center gap-1.5 text-xs text-[#9cc0f0] hover:text-white">
          <Eye className="w-3.5 h-3.5" /> Vista de asesor
        </button>
      )}
      <div className="mt-auto px-2.5 pb-3"><SecurityBadges compact /></div>
      <div className="pt-3.5 px-2.5 border-t border-[#1e3557] text-xs text-[#8fa3c0] leading-snug flex gap-2.5 items-center">
        <span className="w-8 h-8 rounded-full bg-[#1c3d68] text-[#9cc0f0] grid place-items-center font-mono text-xs font-medium flex-none">{ini}</span>
        <span><span className="text-[#e6efee] block">{user?.full_name || "Jefatura de Prevención"}</span>{perfil === "jefatura" ? "Jefatura" : perfil === "vigilante" ? "Vigilante" : perfil === "inspector" ? "Inspector de equipos" : user?.coordinador ? "Coordinador" : "Asesor"}</span>
      </div>
    </aside>
  );
}