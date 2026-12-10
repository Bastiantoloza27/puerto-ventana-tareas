import { Home, ClipboardCheck, AlertTriangle, CalendarDays, ListChecks, BarChart3, Shield, Briefcase, ShieldAlert, HardHat, LifeBuoy, Users, FileSearch, MessageCircle, Eye } from "lucide-react";

// Navegación móvil por perfil: hasta 4 accesos principales en la barra y el resto agrupado en "Más".
const I = {
  inicio: { to: "/", label: "Inicio", Icon: Home },
  coord: { to: "/coordinacion", label: "Coordinar", full: "Coordinación", Icon: Briefcase },
  turno: { to: "/turno", label: "Mi turno", Icon: ClipboardCheck, badge: "turno" },
  cierre: { to: "/cierre", label: "Cierre", full: "Novedades y cierre", Icon: AlertTriangle, badge: "nov" },
  inc: { to: "/incidentes", label: "Incidente", full: "Reporte de incidente", Icon: ShieldAlert },
  hal: { to: "/hallazgos", label: "Condición", full: "Reporte de condiciones", Icon: Eye },
  invest: { to: "/investigacion", label: "Investigar", full: "Investigaciones", Icon: FileSearch },
  fisc: { to: "/fiscalizacion", label: "Fiscalizar", full: "Fiscalización de Contratistas", Icon: HardHat },
  cheq: { to: "/chequeo-equipos", label: "Chequeo", full: "Chequeo de equipos", Icon: LifeBuoy },
  prog: { to: "/programacion", label: "Programar", full: "Programación", Icon: CalendarDays, badge: "prog" },
  cat: { to: "/catalogo", label: "Catálogo", full: "Catálogo de actividades", Icon: ListChecks },
  vig: { to: "/vigilantes", label: "Vigilantes", Icon: Shield },
  vigMis: { to: "/vigilantes", label: "Mis tareas", Icon: Shield },
  rep: { to: "/reportes", label: "Reportes", Icon: BarChart3 },
  users: { to: "/usuarios", label: "Usuarios", full: "Usuarios y perfiles", Icon: Users },
  soporte: { to: "/soporte", label: "Soporte", full: "Soporte", Icon: MessageCircle, badge: "soporte" },
};

export function navMovil(perfil, user) {
  const admin = user?.role === "admin";
  const coord = !!user?.coordinador || perfil === "jefatura";
  const fisc = { ...I.fisc, lock: !admin };
  const cheq = { ...I.cheq, lock: !coord };
  if (perfil === "inspector") return { main: [I.cheq], more: [] };
  if (perfil === "vigilante") return { main: [I.vigMis], more: [] };
  if (perfil === "jefatura") return {
    main: [I.inicio, I.turno, I.prog, I.coord],
    more: [
      ["Turno", [I.cierre, I.inc, I.hal, I.invest]],
      ["Módulos", [fisc, cheq]],
      ["Planificación", [I.cat, I.vig]],
      ["Soporte", [I.soporte]],
      ["Trazabilidad", [I.rep]],
      ...(admin ? [["Administración", [I.users]]] : []),
    ],
  };
  if (coord) return {
    main: [I.inicio, I.coord, I.turno, I.cierre],
    more: [["Turno", [I.inc, I.hal, I.invest]], ["Módulos", [fisc, cheq]], ["Soporte", [I.soporte]], ["Trazabilidad", [I.rep]]],
  };
  return {
    main: [I.inicio, I.turno, I.cierre, I.inc],
    more: [["Turno", [I.hal, I.invest]], ["Módulos", [fisc, cheq]], ["Soporte", [I.soporte]], ["Trazabilidad", [I.rep]]],
  };
}