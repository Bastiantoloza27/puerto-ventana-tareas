import { analisisPendientes, analisisTexto } from "@/lib/analisis";

const APLICA = [["aplica", "Aplica"], ["no_aplica", "No aplica"]];
const SI_NO = [["si", "Sí"], ["no", "No"]];
const ON = { aplica: "bg-[#2a64b8] border-[#2a64b8] text-white", si: "bg-[#2a64b8] border-[#2a64b8] text-white", no_aplica: "bg-[#5b6667] border-[#5b6667] text-white", no: "bg-[#b9574a] border-[#b9574a] text-white" };

function Botones({ value, opciones, onPick, disabled }) {
  return (
    <div className="flex gap-1.5" role="group">
      {opciones.map(([v, l]) => (
        <button key={v} type="button" disabled={disabled} aria-pressed={value === v} onClick={() => onPick(v)}
          className={"flex-1 md:flex-none min-h-[44px] md:min-h-0 px-3.5 py-2.5 md:py-1.5 rounded-[14px] border text-sm md:text-[13px] transition-colors disabled:opacity-60 " + (value === v ? ON[v] : "bg-white border-[#cdd4d4] text-[#1c2526] hover:border-[#2a64b8]")}>{l}</button>
      ))}
    </div>
  );
}

function Fila({ label, falta, nested, children }) {
  const cls = "flex flex-col gap-1.5 rounded-md py-1.5 px-2 " + (nested ? "ml-2.5 border-l-2 border-[#cdd9ec] " : "") + (falta ? "bg-[#fbfaf6] ring-1 ring-[#e3c77a]" : "");
  return (
    <div className={cls}>
      <span className={"text-xs font-medium " + (falta ? "text-[#7a5d0e]" : "text-[#1c2526]")}>{label}{falta ? " · falta responder" : ""}</span>
      {children}
    </div>
  );
}

export default function AnalisisTarea({ e = {}, editable, requerido, onChange }) {
  if (!editable) {
    const t = analisisTexto(e);
    return (
      <div className="flex flex-col gap-1.5 rounded-lg border border-[#e3e9f3] bg-white p-3">
        <span className="font-mono text-[10.5px] tracking-[.1em] text-[#2a64b8]">ANÁLISIS DE TAREA</span>
        {[["Permiso de trabajo", t.permiso], ["ART", t.art], ["Bloqueo", t.bloqueo]].map(([l, v]) => (
          <div key={l} className="flex justify-between items-baseline gap-3 text-xs">
            <span className="text-[#6b7778]">{l}</span>
            <span className={v === "Sin registro" ? "text-[#9aa5a6]" : "font-medium text-[#1c2526]"}>{v}</span>
          </div>
        ))}
      </div>
    );
  }

  const pend = requerido ? analisisPendientes(e) : [];
  const faltaPermiso = requerido && !e.permiso_trabajo;
  const faltaValidado = requerido && e.permiso_trabajo === "aplica" && !e.permiso_validado;

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-[#cdd9ec] bg-white p-3">
      <div className="flex flex-wrap justify-between items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10.5px] tracking-[.1em] text-[#2a64b8]">ANÁLISIS DE TAREA</span>
        {pend.length > 0 && <span className="text-[11px] text-[#7a5d0e]">Falta responder: {pend.join(" · ")}</span>}
      </div>
      <Fila label="Permiso de trabajo" falta={faltaPermiso}>
        <Botones value={e.permiso_trabajo} opciones={APLICA} disabled={!editable}
          onPick={(v) => onChange(v === "no_aplica" ? { permiso_trabajo: v, permiso_validado: "" } : { permiso_trabajo: v })} />
      </Fila>
      {e.permiso_trabajo === "aplica" && (
        <Fila label="¿El permiso de trabajo está correctamente validado?" falta={faltaValidado} nested>
          <Botones value={e.permiso_validado} opciones={SI_NO} disabled={!editable} onPick={(v) => onChange({ permiso_validado: v })} />
        </Fila>
      )}
      <Fila label="ART · Análisis de Riesgo en Tarea" falta={requerido && !e.art}>
        <Botones value={e.art} opciones={APLICA} disabled={!editable} onPick={(v) => onChange({ art: v })} />
      </Fila>
      <Fila label="Bloqueo" falta={requerido && !e.bloqueo}>
        <Botones value={e.bloqueo} opciones={APLICA} disabled={!editable} onPick={(v) => onChange({ bloqueo: v })} />
      </Fila>
    </div>
  );
}