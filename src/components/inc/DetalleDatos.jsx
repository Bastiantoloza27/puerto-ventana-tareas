import { shortDate } from "@/lib/apr";
import { tipoInc, AFECTADOS, ATENCION, CRITERIOS_GRAVE, demoraReporte } from "@/lib/incidentes";
import EvidenceList from "@/components/apr/EvidenceList";

const lbl = (list, v) => list.find((x) => x[0] === v)?.[1] || "—";
const Dato = ({ l, v, full }) => (
  <div className={full ? "sm:col-span-2" : ""}>
    <div className="text-[11px] uppercase tracking-wide text-[#6b7778]">{l}</div>
    <div className="text-sm whitespace-pre-wrap">{v || "—"}</div>
  </div>
);

export default function DetalleDatos({ r }) {
  const demora = demoraReporte(r);
  const crit = (r.criterios_grave || []).map((k) => lbl(CRITERIOS_GRAVE, k));
  return (
    <div className="grid sm:grid-cols-2 gap-x-5 gap-y-3">
      <Dato l="Ocurrió" v={`${shortDate(r.fecha)} · ${r.hora} · Turno ${r.turno || "—"}`} />
      <Dato l="Reportado" v={demora == null ? "—" : demora < 60 ? `${demora} min después` : `${Math.floor(demora / 60)} h ${demora % 60} min después`} />
      <Dato l="Lugar" v={r.lugar} />
      <Dato l="Proceso" v={r.proceso} />
      <Dato l="Descripción" v={r.descripcion} full />
      <Dato l="Tipo reportado" v={tipoInc(r.tipo)} />
      <Dato l="Tipo confirmado" v={r.tipo_confirmado ? tipoInc(r.tipo_confirmado) : "Pendiente"} />
      <Dato l="Alto potencial" v={r.alto_potencial ? "Sí" : "No"} />
      <Dato l="En el muelle" v={r.jurisdiccion_maritima ? "Sí, jurisdicción marítima" : "No"} />
      {crit.length > 0 && <Dato l="Criterios de accidente grave" v={crit.join("\n")} full />}
      <Dato l="Afectados" v={lbl(AFECTADOS, r.afectados_tipo) + (r.empresa ? ` · ${r.empresa}` : "")} />
      <Dato l="Atención médica" v={lbl(ATENCION, r.atencion_medica)} />
      <Dato l="Supervisor a cargo" v={r.supervisor} />
      <Dato l="Personal involucrado" v={r.involucrados} />
      <Dato l="Acciones inmediatas" v={r.acciones_inmediatas} full />
      <Dato l="Reportado por" v={r.reportante} />
      {(r.evidencias || []).length > 0 && <div className="sm:col-span-2"><EvidenceList items={r.evidencias} /></div>}
    </div>
  );
}