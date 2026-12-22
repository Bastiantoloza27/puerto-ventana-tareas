import useSeccion from "@/hooks/useSeccion";
import { R3, visible } from "@/lib/r3";
import Bloque from "@/components/investigacion/Bloque";
import R3Pregunta from "@/components/investigacion/R3Pregunta";
import SeccionPie from "@/components/investigacion/SeccionPie";

// Formulario de recolección de información: las preguntas condicionadas aparecen según las respuestas.
// En las tablas de factores (ambiente de trabajo hacia abajo) cada fila admite Sí, No o No aplica.
export default function SecRecoleccion({ d, refresh }) {
  const e = d.expediente;
  const s = useSeccion(e.id, "recoleccion", e.recoleccion, refresh);
  return (
    <div className="flex flex-col gap-7">
      <div className="text-xs text-[#6b7778]">Formulario de recolección de información para incidentes de alto potencial. Los datos de la persona accidentada están en Antecedentes generales. En las tablas de factores puedes marcar «No aplica» en cada fila.</div>
      {R3.map((g) => (
        <Bloque key={g.titulo} titulo={g.titulo} nota={g.ayuda}>
          <div className="flex flex-col gap-5">
            {g.preguntas.filter((p) => visible(p, s.v)).map((p) => <R3Pregunta key={p.k} p={p} v={s.v} set={s.set} />)}
          </div>
        </Bloque>
      ))}
      <SeccionPie id={e.id} seccion="recoleccion" lista={(e.secciones_listas || []).includes("recoleccion")} dirty={s.dirty} busy={s.busy} onGuardar={s.guardar} refresh={refresh} />
    </div>
  );
}
