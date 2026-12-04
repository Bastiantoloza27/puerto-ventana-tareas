import { useState } from "react";
import { ESTADOS_ACC, vencida, fechaCl, fechaCorta } from "@/lib/investigacion";
import useAccionInv from "@/hooks/useAccionInv";
import EvidenceList from "@/components/apr/EvidenceList";
import AccionAvanceForm from "@/components/investigacion/AccionAvanceForm";
import DecisionForm from "@/components/investigacion/DecisionForm";

// Medida del plan con su seguimiento: avance del responsable y verificación del Comité Paritario.
export default function AccionCard({ expId, a, causa, puedeAvanzar, puedeVerificar, refresh }) {
  const [abierto, setAbierto] = useState(false);
  const { busy, run } = useAccionInv(refresh);
  const [est, cls] = ESTADOS_ACC[a.estado || "pendiente"] || ESTADOS_ACC.pendiente;
  const editable = puedeAvanzar && ["pendiente", "en_ejecucion"].includes(a.estado || "pendiente");
  return (
    <div className="rounded-lg border border-[#dde5e4] p-3 flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-sm text-[#2a64b8]">N° {a.numero}</span>
        <span className={"text-[11px] px-2 py-0.5 rounded-full " + cls}>{est}</span>
        {vencida(a) && <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#f6e4e0] text-[#9b3b2e]">Vencida</span>}
        <span className="text-[11px] text-[#6b7778] capitalize">{a.tipo || "correctiva"}</span>
      </div>
      <div className="text-sm">{a.medida}</div>
      <div className="text-xs text-[#5b6b80]">
        {causa && <>Causa {causa.codigo} · </>}{a.relacionada && <>{a.relacionada} · </>}Responsable: {a.responsable || "—"} · Plazo: {fechaCorta(a.plazo)}
        {a.ejecucion_fecha && <> · Implementada: {fechaCorta(a.ejecucion_fecha)} ({a.aplicada === "si" ? "aplicada" : a.aplicada === "no" ? "no aplicada" : "sin indicar"})</>}
      </div>
      {a.razones && <div className="text-xs text-[#7a5d0e]">Razones de demora: {a.razones}</div>}
      {a.avance_obs && <div className="text-xs text-[#3c4849]">{a.avance_obs}</div>}
      {(a.evidencias || []).length > 0 && <EvidenceList items={a.evidencias} />}
      {a.solicitud && <div className="text-[11px] text-[#46386e]">Cierre solicitado por {a.solicitud.usuario} el {fechaCl(a.solicitud.fecha)}</div>}
      {a.verificacion && <div className={"text-[11px] " + (a.verificacion.resultado === "verificada" ? "text-[#1f6b40]" : "text-[#9b3b2e]")}>{a.verificacion.resultado === "verificada" ? "Verificada" : "No verificada"} por {a.verificacion.usuario} el {fechaCl(a.verificacion.fecha)}{a.verificacion.obs ? `: ${a.verificacion.obs}` : ""}</div>}
      {editable && (abierto
        ? <AccionAvanceForm expId={expId} a={a} onSaved={() => { setAbierto(false); refresh(); }} />
        : <button onClick={() => setAbierto(true)} className="self-start text-sm text-[#2a64b8] font-medium">Registrar avance o solicitar cierre</button>)}
      {puedeVerificar && a.estado === "cierre_solicitado" && (
        <DecisionForm titulo="Verificación del Comité Paritario" aprobar="Verificar cumplimiento" devolver="No verificar y devolver" busy={busy}
          onDecide={(r, obs) => run("verificar_accion", { id: expId, accion_id: a.id, resultado: r === "aprobado" ? "verificada" : "rechazada", observaciones: obs }, r === "aprobado" ? "Medida verificada" : "Medida devuelta al responsable")} />
      )}
    </div>
  );
}