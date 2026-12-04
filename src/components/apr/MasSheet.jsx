import { NavLink } from "react-router-dom";
import { Lock, LogOut, Eye } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import usePerfil from "@/hooks/usePerfil";
import { setViewAs } from "@/components/apr/ViewAsSwitch";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

// Menú "Más" del móvil: secciones agrupadas, cambio de vista y cierre de sesión.
export default function MasSheet({ open, onOpenChange, grupos, badges }) {
  const { user } = useAuth();
  const { realAdmin, perfil } = usePerfil();
  const cerrar = () => onOpenChange(false);
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-2xl max-h-[85vh] overflow-y-auto px-4 pt-5 pb-[calc(env(safe-area-inset-bottom)+1rem)]">
        <SheetHeader className="text-left mb-2">
          <SheetTitle className="font-heading text-xl text-[#16386a]">Más opciones</SheetTitle>
          <p className="text-xs text-[#6b7778]">{user?.full_name || user?.email}</p>
        </SheetHeader>
        {grupos.map(([titulo, items]) => (
          <div key={titulo} className="mt-3">
            <div className="font-mono text-[10px] tracking-[.14em] text-[#7088aa] px-1 pb-1.5">{titulo.toUpperCase()}</div>
            <div className="grid grid-cols-2 gap-2">
              {items.map(({ to, label, full, Icon, badge, lock }) => (
                <NavLink key={to} to={to} end onClick={cerrar} className={({ isActive }) => "relative flex items-center gap-2.5 min-h-[56px] px-3 rounded-xl border text-sm font-medium " + (isActive ? "bg-[#16386a] border-[#16386a] text-white" : "bg-white border-[#dde5e4] text-[#1c2526]")}>
                  <Icon className="w-5 h-5 flex-none" />
                  <span className="leading-tight flex-1">{full || label}</span>
                  {lock && <Lock className="w-3.5 h-3.5 text-[#8fa3c0] flex-none" />}
                  {badges[badge] ? <span className="font-mono text-[10px] px-1.5 rounded-full bg-[#e3c77a] text-[#0f2340]">{badges[badge]}</span> : null}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
        <div className="mt-5 pt-4 border-t border-[#e3e9f1] flex flex-col gap-2">
          {realAdmin && (
            <button onClick={() => setViewAs(perfil === "jefatura" ? "asesor" : "jefatura")} className="min-h-[48px] px-3 rounded-xl border border-[#dde5e4] bg-white text-sm font-medium text-[#16386a] inline-flex items-center gap-2.5">
              <Eye className="w-5 h-5" /> {perfil === "jefatura" ? "Ver como asesor" : "Volver a Jefatura"}
            </button>
          )}
          <button onClick={() => base44.auth.logout(window.location.origin + "/login")} className="min-h-[48px] px-3 rounded-xl border border-[#f0d4d0] bg-white text-sm font-medium text-[#9b2c1f] inline-flex items-center gap-2.5">
            <LogOut className="w-5 h-5" /> Cerrar sesión
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}