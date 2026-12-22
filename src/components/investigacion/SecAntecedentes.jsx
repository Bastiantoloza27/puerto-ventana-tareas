import useSeccion from "@/hooks/useSeccion";
import { chipCls } from "@/lib/apr";
import { TRABAJADOR, ACCIDENTE, huboLesionados, noAplica } from "@/lib/investigacion";
import DetalleDatos from "@/components/inc/DetalleDatos";
import Bloque from "@/components/investigacion/Bloque";
import Campos from "@/components/investigacion/Campos";
import NoAplica from "@/components/investigacion/NoAplica";
import SeccionPie from "@/components/investigacion/SeccionPie";

const SN = [["si", "Sí"], ["no", "No"]];

// R2 · Antecedentes generales: el reporte original se muestra tal cual y se completan los datos que faltan.
// Si no hubo personas lesionadas, los datos del trabajador quedan en "No aplica" sin bloquear el avance.
export default function SecAntecedentes({ d, refresh }) {
  const e = d.expediente;
  const s = useSeccion(e.id, "antecedentes", e.antecedentes, refresh);
  const hubo = huboLesionados(s.v, d.incidente);
  const na = noAplica(s.v, "na_trabajador", s.v, d.incidente);
  const auto = typeof s.v.na_trabajador !== "boolean";
  // Al responder la pregunta, el bloque del trabajador vuelve a seguir la respuesta.
  const responder = (k) => { s.set("hubo_lesionados", k); s.set("na_trabajador", undefined); };
  return (
    <div className="flex flex-col gap-6">
      <Bloque titulo="Reporte original" nota="Solo lectura. El reporte se conserva tal como fue enviado, con su historial.">
        <DetalleDatos r={d.incidente} />
      </Bloque>
      <Bloque titulo="Personas lesionadas" nota={s.v.hubo_lesionados ? "Si respondes No, las preguntas sobre la persona accidentada quedan en «No aplica». Puedes desmarcarlas en cada bloque." : "Respuesta tomada del reporte original. Si respondes No, las preguntas sobre la persona accidentada quedan en «No aplica»."}>
        <div className="flex flex-col gap-2">
          <div className="text-sm">¿Hubo personas lesionadas o con daño a la salud en este incidente?</div>
          <div className="flex gap-2">{SN.map(([k, l]) => <button key={k} type="button" onClick={() => responder(k)} className={chipCls(hubo === k)}>{l}</button>)}</div>
        </div>
      </Bloque>
      <Bloque titulo="Datos del trabajador/a accidentado/a" extra={<NoAplica activo={na} auto={na && auto} onChange={(x) => s.set("na_trabajador", x)} />}>
        <Campos campos={TRABAJADOR} valores={s.v} onChange={s.set} bloqueados={na ? TRABAJADOR.map((c) => c[0]) : []} />
      </Bloque>
      <Bloque titulo="Datos del accidente" nota="Fecha, hora, lugar y criterio de gravedad se toman del reporte original.">
        <Campos campos={ACCIDENTE} valores={s.v} onChange={s.set} bloqueados={na ? ["horas_trabajo"] : []} />
      </Bloque>
      <SeccionPie id={e.id} seccion="antecedentes" lista={(e.secciones_listas || []).includes("antecedentes")} dirty={s.dirty} busy={s.busy} onGuardar={s.guardar} refresh={refresh} />
    </div>
  );
}
