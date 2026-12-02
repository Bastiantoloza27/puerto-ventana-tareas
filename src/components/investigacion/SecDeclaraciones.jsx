import { useState } from "react";
import { Plus } from "lucide-react";
import { attempt } from "@/lib/safe";
import { shortDate } from "@/lib/apr";
import { btnP } from "@/lib/coord";
import { inv } from "@/lib/investigacion";
import Bloque from "@/components/investigacion/Bloque";
import DeclaracionForm from "@/components/investigacion/DeclaracionForm";
import SeccionPie from "@/components/investigacion/SeccionPie";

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
      <Bloque titulo="Declaraciones de testigos y afectados" nota="Los jefes de área gestionan las declaraciones de todos los involucrados. Una declaración anulada se conserva con su motivo.">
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