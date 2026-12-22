import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { card, shortDate } from "@/lib/apr";
import { tipoInc } from "@/lib/incidentes";
import { AVANCE, nombreEstado } from "@/lib/investigacion";

// Cabecera del expediente: incidente de origen, responsable, versiones y avance.
export default function InvCabecera({ d }) {
  const e = d.expediente;
  const r = d.incidente || { folio: e.incidente_folio };
  const hechas = AVANCE.filter((s) => (e.secciones_listas || []).includes(s)).length;
  const pct = Math.round((hechas / AVANCE.length) * 100);
  return (
    <div className={card + " p-5 flex flex-col gap-4"}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link to="/investigacion" className="inline-flex items-center gap-1 text-xs text-[#2a64b8] font-medium"><ArrowLeft className="w-3.5 h-3.5" /> Investigaciones</Link>
        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#16386a] text-white">{nombreEstado(e.estado)}{e.no_amerita?.motivo ? " · No amerita investigación" : ""}</span>
      </div>
      {e.eliminado?.motivo && (
        <div className="rounded-md bg-[#f6e4e0] border border-[#e8c3bb] text-[#9b3b2e] text-sm px-3.5 py-2.5">
          Investigación eliminada por {e.eliminado.usuario}: {e.eliminado.motivo}. Queda en solo lectura; puedes restaurarla desde la lista de investigaciones.
        </div>
      )}
      {(!d.incidente || r.anulado) && (
        <div className="rounded-md bg-[#f6e4e0] border border-[#e8c3bb] text-[#9b3b2e] text-sm px-3.5 py-2.5">
          {d.incidente ? `El reporte de origen fue anulado${r.anulacion?.motivo ? `: ${r.anulacion.motivo}` : ""}. El expediente se conserva para trazabilidad.` : "No se encontró el reporte de origen. El expediente se conserva para trazabilidad."}
        </div>
      )}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="font-mono text-xs text-[#2a64b8]">{e.folio} · INCIDENTE {r.folio}</div>
          <div className="font-heading text-2xl mt-1">{tipoInc(r.tipo_confirmado || r.tipo)}</div>
          <div className="text-sm text-[#5b6b80] mt-1">{shortDate(r.fecha)} · {r.hora} · {r.lugar}{r.alto_potencial ? " · Alto potencial" : ""}</div>
        </div>
        <div className="text-sm md:text-right">
          <div className="text-[11px] uppercase tracking-wide text-[#6b7778]">Inició la investigación</div>
          <div>{e.responsable}</div>
          <div className="text-xs text-[#5b6b80]">{(e.equipo || []).length} integrante(s) en el equipo</div>
        </div>
      </div>
      <div>
        <div className="flex justify-between text-xs text-[#5b6b80] mb-1.5">
          <span>{hechas} de {AVANCE.length} secciones marcadas completas</span><span className="font-mono">{pct}%</span>
        </div>
        <div className="h-2 rounded-full bg-[#e3e9f1] overflow-hidden"><div className="h-full bg-[#2a64b8] transition-all" style={{ width: pct + "%" }} /></div>
        <div className="text-[11px] text-[#6b7778] mt-1.5">El avance refleja lo que el equipo marcó como completo; no reemplaza la validación del procedimiento. Formularios: {Object.values(e.versiones || {}).join(" · ")}</div>
      </div>
    </div>
  );
}