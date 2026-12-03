import { NavLink } from "react-router-dom";
import usePerfil from "@/hooks/usePerfil";
import { useAuth } from "@/lib/AuthContext";
import { Home, ClipboardCheck, AlertTriangle, CalendarDays, ListChecks, BarChart3, Shield, Briefcase, ShieldAlert, HardHat, LifeBuoy } from "lucide-react";

const ITEMS = [
  { to: "/", label: "Inicio", Icon: Home },
  { to: "/coordinacion", label: "Coordinar", Icon: Briefcase },
  { to: "/turno", label: "Mi turno", Icon: ClipboardCheck, badge: "turno" },
  { to: "/cierre", label: "Cierre", Icon: AlertTriangle, badge: "nov" },
  { to: "/incidentes", label: "Incidente", Icon: ShieldAlert },
  { to: "/fiscalizacion", label: "Fiscalizar", Icon: HardHat },
  { to: "/chequeo-equipos", label: "Chequeo", Icon: LifeBuoy },
  { to: "/programacion", label: "Programar", Icon: CalendarDays, badge: "prog" },
  { to: "/catalogo", label: "Catálogo", Icon: ListChecks },
  { to: "/vigilantes", label: "Vigilantes", Icon: Shield },
  { to: "/reportes", label: "Reportes", Icon: BarChart3 },
];
const COLS = { 4: "grid-cols-4", 5: "grid-cols-5", 6: "grid-cols-6", 7: "grid-cols-7", 8: "grid-cols-8", 9: "grid-cols-9", 10: "grid-cols-10", 11: "grid-cols-11" };

export default function MobileNav({ turnoBadge, novBadge, progBadge }) {
  const badges = { turno: turnoBadge, nov: novBadge, prog: progBadge };
  const { perfil } = usePerfil();
  const { user } = useAuth();
  if (perfil === "vigilante" || perfil === "inspector") return null;
  const items = ITEMS.filter((i) => {
    if (i.to === "/coordinacion") return user?.coordinador || perfil === "jefatura";
    if (i.to === "/chequeo-equipos") return user?.coordinador || perfil === "jefatura";
    return perfil !== "asesor" || !["/programacion", "/catalogo", "/vigilantes"].includes(i.to);
  });
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0f2340] border-t border-[#1e3557] pb-[env(safe-area-inset-bottom)]">
      <div className={"grid " + (COLS[items.length] || "grid-cols-7")}>
        {items.map(({ to, label, Icon, badge }) => (
          <NavLink key={to} to={to} end className="relative">
            {({ isActive }) => (
              <span className={"flex flex-col items-center justify-center gap-1 min-h-[58px] pt-2 pb-1.5 text-[10px] font-medium transition-colors " + (isActive ? "text-white" : "text-[#8fa3c0]")}>
                {isActive && <span className="absolute top-0 left-3 right-3 h-[3px] rounded-b bg-[#9cc0f0]" />}
                <Icon className="w-[21px] h-[21px]" />
                <span>{label}</span>
                {badges[badge] ? (
                  <span className="absolute top-1.5 left-[calc(50%+9px)] min-w-[16px] h-4 px-1 rounded-full bg-[#e3c77a] text-[#0f2340] font-mono text-[9px] leading-4 grid place-items-center">{badges[badge]}</span>
                ) : null}
              </span>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}