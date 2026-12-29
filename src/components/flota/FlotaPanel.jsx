import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, FileStack, Loader2, Plus, Search, Truck, UserRound, Container } from "lucide-react";
import { flota, DOCS_VEHICULO, DOCS_CONDUCTOR, ROL, estadoDoc, normTexto, normPatente } from "@/lib/flota";
import FlotaFicha from "@/components/flota/FlotaFicha";
import CargaRapida from "@/components/flota/CargaRapida";
import GuiaCarga from "@/components/flota/GuiaCarga";

const PESTANAS = [["tracto", "Tractos", Truck], ["acoplado", "Acoplados", Container], ["conductor", "Conductores", UserRound]];

// Configuración de la base de camiones y conductores (solo Jefatura). El checklist de porteo la usa para autocompletar y alertar.
export default function FlotaPanel({ onFoco }) {
  const [pest, setPest] = useState("tracto");
  const [busca, setBusca] = useState("");
  const [abierto, setAbierto] = useState(null); // { rol, item } | "carga"
  const q = useQuery({ queryKey: ["flota", "base"], queryFn: () => flota("base") });
  const abrir = (v) => { setAbierto(v); onFoco?.(!!v); };

  if (abierto === "carga") return <CargaRapida onClose={() => abrir(null)} />;
  if (abierto) return <FlotaFicha key={abierto.item?.id || "nuevo"} rol={abierto.rol} item={abierto.item} onClose={() => abrir(null)} />;

  const vehiculos = q.data?.vehiculos || [], conductores = q.data?.conductores || [];
  const regs = { tracto: vehiculos.filter((v) => v.tipo === "tracto"), acoplado: vehiculos.filter((v) => v.tipo === "acoplado"), conductor: conductores };
  const clavesDe = (rol) => (rol === "conductor" ? DOCS_CONDUCTOR : DOCS_VEHICULO);
  const conteo = (rol, k) => regs[rol].filter((r) => r.activo).reduce((s, r) => s + clavesDe(rol).filter(([c]) => estadoDoc(r.docs[c]?.vence).k === k).length, 0);
  const vencidos = ["tracto", "acoplado", "conductor"].reduce((s, r) => s + conteo(r, "vencido"), 0);
  const pronto = ["tracto", "acoplado", "conductor"].reduce((s, r) => s + conteo(r, "pronto"), 0);
  const t = normTexto(busca), p = normPatente(busca);
  const lista = regs[pest].filter((r) => !t || (pest === "conductor" ? normTexto(r.nombre).includes(t) || (p && normPatente(r.rut).includes(p)) : p && r.patente.includes(p)) || normTexto(r.empresa).includes(t));

  return (
    <div className="flex flex-col gap-3">
      <GuiaCarga onIr={() => abrir("carga")} />
      <div className="flex flex-col sm:flex-row gap-2">
        <button onClick={() => abrir("carga")} className="min-h-[48px] px-4 rounded-md bg-[#16386a] text-white text-sm font-semibold inline-flex items-center justify-center gap-2">
          <FileStack className="w-4 h-4" /> Carga rápida de documentos
        </button>
        <button onClick={() => abrir({ rol: pest, item: null })} className="min-h-[48px] px-4 rounded-md border border-[#cdd4d4] bg-white text-[#16386a] hover:border-[#2a64b8] text-sm font-semibold inline-flex items-center justify-center gap-2">
          <Plus className="w-4 h-4" /> Agregar {ROL[pest].toLowerCase()}
        </button>
      </div>

      {(vencidos > 0 || pronto > 0) && (
        <div className={"rounded-xl border px-4 py-3 text-sm flex items-start gap-2 " + (vencidos ? "border-[#f0d9d6] bg-[#fbeceb] text-[#9b2c1f]" : "border-[#f3e2b8] bg-[#fdf3dc] text-[#8a5a00]")}>
          <AlertTriangle className="w-4 h-4 mt-0.5 flex-none" />
          <span>{vencidos > 0 && <b>{vencidos} documento{vencidos === 1 ? "" : "s"} vencido{vencidos === 1 ? "" : "s"}: incumplimiento para porteo. </b>}{pronto > 0 && `${pronto} vence${pronto === 1 ? "" : "n"} en los próximos 30 días.`}</span>
        </div>
      )}

      <div className="flex gap-1 p-1 rounded-lg bg-white border border-[#dde5e4] md:self-start overflow-x-auto [scrollbar-width:none]">
        {PESTANAS.map(([k, l, Icon]) => (
          <button key={k} onClick={() => setPest(k)} className={"flex-none min-h-[44px] md:min-h-[40px] px-3 md:px-4 rounded-md text-[13px] md:text-sm font-medium whitespace-nowrap inline-flex items-center gap-1.5 " + (pest === k ? "bg-[#16386a] text-white" : "text-[#4b5b70] hover:text-[#16386a]")}>
            <Icon className="w-4 h-4" /> {l} <span className="opacity-70">({regs[k].length})</span>
          </button>
        ))}
      </div>

      <label className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#6b7778]" />
        <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder={pest === "conductor" ? "Buscar por nombre, RUT o empresa" : "Buscar por patente o empresa"}
          className="w-full min-h-[44px] rounded-md border border-[#cdd4d4] bg-white pl-9 pr-3 text-sm" />
      </label>

      {q.isLoading ? <div className="py-16 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-[#2a64b8]" /></div>
        : q.error ? <p className="text-sm text-[#9b2c1f] bg-[#fbeceb] rounded-md px-3 py-2">{q.error?.response?.data?.error || q.error.message}</p>
        : !lista.length ? (
          <div className="rounded-xl border border-dashed border-[#cdd4d4] bg-white/60 py-12 px-6 text-center text-sm text-[#4b5b70]">
            {busca ? "Sin resultados." : `Aún no hay ${pest === "conductor" ? "conductores" : pest === "tracto" ? "tractos" : "acoplados"}. Usa la carga rápida o agrégalos uno por uno.`}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {lista.map((r) => (
              <button key={r.id} onClick={() => abrir({ rol: pest, item: r })} className={"text-left rounded-xl bg-white border border-[#dde5e4] hover:border-[#2a64b8] p-3.5 flex flex-col gap-2 " + (r.activo ? "" : "opacity-60")}>
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-[#16386a]">{pest === "conductor" ? r.nombre : r.patente}</span>
                  <span className="text-xs text-[#6b7778]">{[pest === "conductor" ? r.rut : r.subtipo && r.subtipo[0].toUpperCase() + r.subtipo.slice(1), r.empresa].filter(Boolean).join(" · ")}{r.activo ? "" : " · Inactivo"}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {clavesDe(pest).map(([k, l]) => {
                    const e = estadoDoc(r.docs[k]?.vence);
                    return <span key={k} className={"text-[11px] font-medium px-2 py-0.5 rounded-md " + e.cls}>{l}: {e.txt}</span>;
                  })}
                </div>
              </button>
            ))}
          </div>
        )}
    </div>
  );
}
