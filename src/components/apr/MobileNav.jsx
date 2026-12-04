import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import usePerfil from "@/hooks/usePerfil";
import { useAuth } from "@/lib/AuthContext";
import { navMovil } from "@/lib/navMovil";
import MasSheet from "@/components/apr/MasSheet";

const COLS = { 2: "grid-cols-2", 3: "grid-cols-3", 4: "grid-cols-4", 5: "grid-cols-5" };

function Tab({ active, Icon, label, badge }) {
  return (
    <span className={"relative flex flex-col items-center justify-center gap-1 min-h-[60px] pt-2 pb-1.5 text-[11px] font-medium transition-colors " + (active ? "text-white" : "text-[#8fa3c0]")}>
      {active && <span className="absolute top-0 left-4 right-4 h-[3px] rounded-b bg-[#9cc0f0]" />}
      <Icon className="w-[22px] h-[22px]" />
      <span className="truncate max-w-full px-1">{label}</span>
      {badge ? <span className="absolute top-1.5 left-[calc(50%+8px)] min-w-[16px] h-4 px-1 rounded-full bg-[#e3c77a] text-[#0f2340] font-mono text-[9px] leading-4 grid place-items-center">{badge}</span> : null}
    </span>
  );
}

// Barra inferior móvil: pocos accesos según el perfil y el resto en "Más".
export default function MobileNav({ turnoBadge, novBadge, progBadge, soporteBadge }) {
  const badges = { turno: turnoBadge, nov: novBadge, prog: progBadge, soporte: soporteBadge };
  const { perfil } = usePerfil();
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [mas, setMas] = useState(false);
  const { main, more } = navMovil(perfil, user);
  const enMas = more.some(([, items]) => items.some((i) => i.to === pathname));
  const masBadge = more.some(([, items]) => items.some((i) => badges[i.badge])) ? "•" : "";
  return (
    <>
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0f2340] border-t border-[#1e3557] pb-[env(safe-area-inset-bottom)]">
        <div className={"grid " + COLS[main.length + 1]}>
          {main.map(({ to, label, Icon, badge }) => (
            <NavLink key={to} to={to} end>{({ isActive }) => <Tab active={isActive} Icon={Icon} label={label} badge={badges[badge]} />}</NavLink>
          ))}
          <button type="button" onClick={() => setMas(true)} aria-label="Más opciones"><Tab active={enMas || mas} Icon={Menu} label="Más" badge={masBadge} /></button>
        </div>
      </nav>
      <MasSheet open={mas} onOpenChange={setMas} grupos={more} badges={badges} />
    </>
  );
}