import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { card, LUG, turnoActual } from "@/lib/apr";
import { inp, btnP, btnS } from "@/lib/coord";
import { attempt } from "@/lib/safe";
import { ahora, nuevoFolio } from "@/lib/incidentes";
import { Campo } from "@/components/inc/Opciones";
import ClasificacionFields from "@/components/inc/ClasificacionFields";
import PersonasFields from "@/components/inc/PersonasFields";
import AvisoProcedimiento from "@/components/inc/AvisoProcedimiento";
import EvidenceList from "@/components/apr/EvidenceList";

const Seccion = ({ n, titulo, children }) => (
  <section className="flex flex-col gap-3.5 pt-4 border-t border-[#e3e9f1] first:border-0 first:pt-0">
    <span className="font-mono text-[10.5px] tracking-[.12em] text-[#2a64b8]">{n} · {titulo}</span>{children}
  </section>
);

export default function IncidenteForm({ onClose, onSaved }) {
  const { user } = useAuth();
  const [f, setF] = useState({ ...ahora(), evidencias: [], criterios_grave: [] });
  const [busy, setBusy] = useState(false);
  const set = (p) => setF((x) => ({ ...x, ...p }));
  const faltan = [["lugar", "lugar"], ["proceso", "proceso"], ["descripcion", "descripción"], ["tipo", "tipo"], ["acciones_inmediatas", "acciones inmediatas"]]
    .filter(([k]) => !String(f[k] || "").trim()).map(([, l]) => l)
    .concat(f.alto_potencial == null ? ["alto potencial"] : [], f.jurisdiccion_maritima == null ? ["muelle"] : []);
  const enviar = async () => {
    setBusy(true);
    const t = ahora();
    const ok = await attempt(() => base44.entities.ReporteIncidente.create({
      ...f, folio: nuevoFolio(), turno: turnoActual().turno, estado: "recibido",
      reportante: user?.full_name || "", reportante_email: (user?.email || "").toLowerCase(),
      seguimiento: [{ ...t, texto: "Reporte enviado", autor: user?.full_name || "", estado: "recibido" }],
    }), "Reporte enviado a Coordinación", "No se pudo enviar el reporte");
    setBusy(false);
    if (ok) { onSaved(); onClose(); }
  };
  return (
    <div className={card + " p-4 md:p-6 flex flex-col gap-4"}>
      <div className="flex justify-between items-baseline gap-3"><h2 className="font-heading text-xl">Nuevo reporte de incidente</h2><button onClick={onClose} className="text-sm text-[#5b6b80] hover:underline">Cancelar</button></div>
      <AvisoProcedimiento r={f} />
      <Seccion n="01" titulo="QUÉ PASÓ">
        <div className="grid sm:grid-cols-3 gap-3">
          <Campo label="Fecha"><input type="date" value={f.fecha} onChange={(e) => set({ fecha: e.target.value })} className={inp} /></Campo>
          <Campo label="Hora aproximada"><input type="time" value={f.hora} onChange={(e) => set({ hora: e.target.value })} className={inp} /></Campo>
          <Campo label="Lugar o área"><input list="inc-lugares" value={f.lugar || ""} onChange={(e) => set({ lugar: e.target.value })} className={inp} /></Campo>
        </div>
        <datalist id="inc-lugares">{LUG.map((l) => <option key={l} value={l} />)}</datalist>
        <Campo label="Proceso que se estaba ejecutando"><input value={f.proceso || ""} onChange={(e) => set({ proceso: e.target.value })} className={inp} placeholder="Ej. Descarga de granel en Sitio 3" /></Campo>
        <Campo label="Descripción de lo sucedido"><textarea rows={4} value={f.descripcion || ""} onChange={(e) => set({ descripcion: e.target.value })} className={inp + " resize-y"} /></Campo>
      </Seccion>
      <Seccion n="02" titulo="CLASIFICACIÓN"><ClasificacionFields f={f} set={set} /></Seccion>
      <Seccion n="03" titulo="PERSONAS"><PersonasFields f={f} set={set} /></Seccion>
      <Seccion n="04" titulo="ACCIONES INMEDIATAS Y EVIDENCIA">
        <Campo label="Acciones inmediatas para controlar la situación"><textarea rows={3} value={f.acciones_inmediatas || ""} onChange={(e) => set({ acciones_inmediatas: e.target.value })} className={inp + " resize-y"} /></Campo>
        <EvidenceList items={f.evidencias} editable onAdd={(n) => set({ evidencias: [...f.evidencias, ...n] })} onRemove={(i) => set({ evidencias: f.evidencias.filter((_, j) => j !== i) })} />
      </Seccion>
      <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#e3e9f1]">
        {faltan.length > 0 && <span className="text-xs text-[#7a5d0e] mr-auto">Falta: {faltan.join(" · ")}</span>}
        <button onClick={onClose} className={btnS}>Cancelar</button>
        <button onClick={enviar} disabled={busy || faltan.length > 0} className={btnP}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Enviar reporte</button>
      </div>
    </div>
  );
}