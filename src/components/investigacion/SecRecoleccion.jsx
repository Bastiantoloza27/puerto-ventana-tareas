import useSeccion from "@/hooks/useSeccion";
import { R3, visible } from "@/lib/r3";
import { noAplica } from "@/lib/investigacion";
import Bloque from "@/components/investigacion/Bloque";
import R3Pregunta from "@/components/investigacion/R3Pregunta";
import NoAplica, { Atenuado } from "@/components/investigacion/NoAplica";
import SeccionPie from "@/components/investigacion/SeccionPie";

// Formulario de recolección de información: las preguntas condicionadas aparecen según las respuestas.
// Las preguntas sobre la persona accidentada quedan en "No aplica" si no hubo lesionados, sin bloquear el avance.
export default function SecRecoleccion({ d, refresh }) {
  const e = d.expediente;
  const s = useSeccion(e.id, "recoleccion", e.recoleccion, refresh);
  const na = noAplica(s.v, "na_persona", e.antecedentes, d.incidente);
  const auto = typeof s.v.na_persona !== "boolean";
  return (
    <div className="flex flex-col gap-7">
      <div className="text-xs text-[#6b7778]">Formulario de recolección de información para incidentes de alto potencial. Los datos de la persona accidentada están en Antecedentes generales.</div>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-[#f5f8fc] border border-[#e3e9f1] px-3 py-2">
        <span className="text-sm">Preguntas sobre la persona accidentada</span>
        <NoAplica activo={na} auto={na && auto} onChange={(x) => s.set("na_persona", x)} />
      </div>
      {R3.map((g) => (
        <Bloque key={g.titulo} titulo={g.titulo} nota={g.ayuda} extra={g.persona && na ? <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#eef1f1] text-[#3c4849]">No aplica</span> : null}>
          <Atenuado activo={g.persona && na}>
            <div className="flex flex-col gap-5">
              {g.preguntas.filter((p) => visible(p, s.v)).map((p) => (
                <Atenuado key={p.k} activo={!g.persona && p.persona && na}><R3Pregunta p={p} v={s.v} set={s.set} /></Atenuado>
              ))}
            </div>
          </Atenuado>
        </Bloque>
      ))}
      <SeccionPie id={e.id} seccion="recoleccion" lista={(e.secciones_listas || []).includes("recoleccion")} dirty={s.dirty} busy={s.busy} onGuardar={s.guardar} refresh={refresh} />
    </div>
  );
}
