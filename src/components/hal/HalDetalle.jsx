import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, MapPin, User, CalendarClock, Mail } from "lucide-react";
import { card } from "@/lib/apr";
import { hal, ESTADOS, vencido, fDia, lbl } from "@/lib/hallazgos";
import FotoThumb from "@/components/hal/FotoThumb";
import HalSeguimiento from "@/components/hal/HalSeguimiento";
import HalCerrar from "@/components/hal/HalCerrar";
import HalHistorial from "@/components/hal/HalHistorial";

const Dato = ({ t, children }) => <div><div className={lbl}>{t}</div><div className="text-[15px] text-[#0f2340] mt-1">{children || "—"}</div></div>;

// Ficha del hallazgo con su seguimiento y cierre.
export default function HalDetalle({ id, onClose }) {
  const q = useQuery({ queryKey: ["hallazgo", id], queryFn: () => hal("obtener", { id }) });
  const volver = <button onClick={onClose} className="self-start inline-flex items-center gap-1.5 text-sm text-[#2a64b8] font-medium min-h-[40px]"><ArrowLeft className="w-4 h-4" /> Volver a reportes</button>;
  if (q.isLoading) return <div className="py-24 grid place-items-center"><div className="w-7 h-7 border-[3px] border-[#cdd4d4] border-t-[#2a64b8] rounded-full animate-spin" /></div>;
  if (q.error) return <div className="flex flex-col gap-3">{volver}<div className={card + " p-6 text-sm"}>{q.error.response?.data?.error || "No se pudo abrir el reporte"}</div></div>;
  const h = q.data.item;
  const [est, cls] = ESTADOS[h.estado] || ESTADOS.abierto;
  const refresh = () => q.refetch();
  return (
    <div className="flex flex-col gap-4 max-w-5xl animate-in fade-in slide-in-from-bottom-2 duration-300">
      {volver}
      <div className="flex flex-wrap items-center gap-2">
        <span className={"text-xs font-semibold px-2.5 py-1 rounded-full " + cls}>{est}</span>
        {vencido(h) && <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#f6e4e0] text-[#9b3b2e]">Plazo vencido</span>}
        <span className="font-mono text-xs text-[#7088aa]">{h.folio}</span>
      </div>
      <h2 className="font-heading text-[28px] leading-tight text-[#0f2340] inline-flex items-start gap-2"><MapPin className="w-5 h-5 mt-2 text-[#2a64b8] flex-none" />{h.sector} · {h.lugar}</h2>
      <div className="grid lg:grid-cols-[1.3fr_1fr] gap-4 items-start">
        <div className="flex flex-col gap-4">
          <div className={card + " p-5 flex flex-col gap-4"}>
            <Dato t="Descripción del hallazgo"><span className="whitespace-pre-wrap">{h.descripcion}</span></Dato>
            <div className="grid grid-cols-3 gap-2">{(h.fotos || []).map((f) => <FotoThumb key={f.uri} foto={f} />)}</div>
            <div className="grid sm:grid-cols-2 gap-4 pt-1 border-t border-[#eef1f1]">
              <Dato t="Reportado por">{h.reportante}</Dato>
              <Dato t="Fecha y hora">{fDia(h.fecha)} · {h.hora}</Dato>
            </div>
            <div className="text-xs text-[#6b7778] inline-flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> Ficha enviada a {h.correo_enviados || 0} de 7 destinatarios</div>
          </div>
          <div className={card + " p-5"}><div className={lbl + " mb-3"}>Historial</div><HalHistorial items={h.historial} /></div>
        </div>
        <div className={card + " p-5 flex flex-col gap-4 lg:sticky lg:top-4"}>
          <div className="grid grid-cols-2 gap-4">
            <Dato t="Responsable"><span className="inline-flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-[#2a64b8]" />{h.responsable || "Por definir"}</span></Dato>
            <Dato t="Plazo"><span className="inline-flex items-center gap-1.5"><CalendarClock className="w-3.5 h-3.5 text-[#2a64b8]" />{fDia(h.plazo) || "Por definir"}</span></Dato>
          </div>
          {h.estado === "cerrado" ? (
            <div className="rounded-lg bg-[#e3f1e8] text-[#1f6b40] p-4 text-sm">
              <div className="font-semibold">Cerrado por {h.cerrado_por}</div>
              <div>{new Date(h.cerrado_en).toLocaleString("es-CL", { timeZone: "America/Santiago" })}</div>
              {h.cierre_obs && <div className="mt-1.5 text-[#2b4a37]">{h.cierre_obs}</div>}
              {!!h.cierre_evidencias?.length && <div className="grid grid-cols-3 gap-2 mt-3">{h.cierre_evidencias.map((f) => <FotoThumb key={f.uri} foto={f} />)}</div>}
            </div>
          ) : (
            <>
              <div className="border-t border-[#eef1f1] pt-4"><div className={lbl + " mb-3"}>Seguimiento</div><HalSeguimiento key={h.updated_date} h={h} refresh={refresh} /></div>
              <div className="border-t border-[#eef1f1] pt-4"><HalCerrar h={h} refresh={refresh} /></div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}