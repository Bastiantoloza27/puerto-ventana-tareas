import { useState } from "react";
import { Plus, ShieldCheck, Loader2 } from "lucide-react";
import { attempt } from "@/lib/safe";
import { shortDate, chipCls } from "@/lib/apr";
import { btnP, inp } from "@/lib/coord";
import { inv, fechaCl, JEFATURA_DECL } from "@/lib/investigacion";
import Bloque from "@/components/investigacion/Bloque";
import DeclaracionForm from "@/components/investigacion/DeclaracionForm";
import SeccionPie from "@/components/investigacion/SeccionPie";

// Registro de Jefatura: si hubo o no declaraciones. Es lo obligatorio para enviar el informe a validación;
// las declaraciones en sí no lo son.
function RegistroJefatura({ d, refresh }) {
  const e = d.expediente;
  const reg = e.decl_autorizacion || {};
  const [res, setRes] = useState(reg.resultado || "");
  const [obs, setObs] = useState(reg.obs || "");
  const [busy, setBusy] = useState(false);
  const puede = d.es_validador && e.estado !== "cerrado";
  const guardar = async () => {
    setBusy(true);
    const ok = await attempt(() => inv("autorizar_declaraciones", { id: e.id, resultado: res, observaciones: obs }), "Registro de Jefatura guardado");
    setBusy(false);
    if (ok) refresh();
  };
  return (
    <Bloque titulo="Registro de Jefatura" nota="Las declaraciones no son obligatorias. Lo obligatorio para enviar el informe a validación es que Jefatura registre si hubo o no declaraciones.">
      {reg.resultado ? (
        <div className="text-sm rounded-md bg-[#e3f4ea] text-[#1f6b40] px-3 py-2 flex gap-2">
          <ShieldCheck className="w-4 h-4 flex-none mt-0.5" />
          <span><b>{JEFATURA_DECL[reg.resultado]}</b> · registró {reg.usuario} el {fechaCl(reg.fecha)}{reg.obs ? ` · ${reg.obs}` : ""}</span>
        </div>
      ) : (
        <div className="text-sm rounded-md bg-[#fbf3dc] text-[#5c4710] px-3 py-2">Pendiente: Jefatura aún no registra si hubo o no declaraciones.</div>
      )}
      {puede && (
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            {Object.entries(JEFATURA_DECL).map(([k, l]) => <button key={k} type="button" onClick={() => setRes(k)} className={chipCls(res === k)}>{l}</button>)}
          </div>
          <input value={obs} onChange={(ev) => setObs(ev.target.value)} placeholder="Observaciones (opcional)" className={inp} />
          <button type="button" disabled={busy || !res || (res === reg.resultado && obs === (reg.obs || ""))} onClick={guardar} className={btnP + " self-start"}>
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />} {reg.resultado ? "Actualizar registro" : "Registrar"}
          </button>
        </div>
      )}
    </Bloque>
  );
}

// R1 · Declaraciones de testigos y afectados del expediente.
export default function SecDeclaraciones({ d, refresh }) {
  const e = d.expediente;
  const [edit, setEdit] = useState(null);
  const anular = async (x) => {
    const motivo = window.prompt(`Motivo para anular la declaración de ${x.nombre}:`);
    if (!motivo?.trim()) return;
    if (await attempt(() => inv("anular_declaracion", { id: e.id, declaracion_id: x.id, motivo }), "Declaración anulada")) refresh();
  };
  if (edit) return <DeclaracionForm id={e.id} inc={d.incidente} inicial={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); refresh(); }} />;
  return (
    <div className="flex flex-col gap-6">
      <RegistroJefatura d={d} refresh={refresh} />
      <Bloque titulo="Declaraciones de testigos y afectados" nota="Opcionales. Los jefes de área gestionan las declaraciones de todos los involucrados. Una declaración anulada se conserva con su motivo.">
        {!d.declaraciones.length && <div className="text-sm text-[#6b7778]">Aún no hay declaraciones registradas.</div>}
        {d.declaraciones.map((x) => (
          <div key={x.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-[#dde5e4] p-3">
            <div className="flex-1 min-w-[200px]">
              <div className="font-medium text-sm">{x.nombre}{x.anulada && <span className="ml-2 text-[11px] px-2 py-0.5 rounded-full bg-[#f6e4e0] text-[#9b3b2e]">Anulada</span>}</div>
              <div className="text-xs text-[#5b6b80]">{x.tipo === "afectado" ? "Afectado" : "Testigo"} · registrada el {shortDate(x.fecha)} por {x.registrada_por}{x.anulada ? ` · ${x.anulacion?.motivo}` : ""}</div>
            </div>
            {!x.anulada && <button onClick={() => setEdit(x)} className="text-sm text-[#2a64b8] font-medium">Abrir</button>}
            {!x.anulada && <button onClick={() => anular(x)} className="text-sm text-[#9b3b2e]">Anular</button>}
          </div>
        ))}
        <button onClick={() => setEdit({})} className={btnP + " self-start"}><Plus className="w-4 h-4" /> Nueva declaración</button>
      </Bloque>
      <SeccionPie id={e.id} seccion="declaraciones" lista={(e.secciones_listas || []).includes("declaraciones")} refresh={refresh} />
    </div>
  );
}