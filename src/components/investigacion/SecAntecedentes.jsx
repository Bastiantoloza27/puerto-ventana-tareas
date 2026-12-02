import useSeccion from "@/hooks/useSeccion";
import { TRABAJADOR, ACCIDENTE } from "@/lib/investigacion";
import DetalleDatos from "@/components/inc/DetalleDatos";
import Bloque from "@/components/investigacion/Bloque";
import Campos from "@/components/investigacion/Campos";
import SeccionPie from "@/components/investigacion/SeccionPie";

// R2 · Antecedentes generales: el reporte original se muestra tal cual y se completan los datos que faltan.
export default function SecAntecedentes({ d, refresh }) {
  const e = d.expediente;
  const s = useSeccion(e.id, "antecedentes", e.antecedentes, refresh);
  return (
    <div className="flex flex-col gap-6">
      <Bloque titulo="Reporte original" nota="Solo lectura. El reporte se conserva tal como fue enviado, con su historial.">
        <DetalleDatos r={d.incidente} />
      </Bloque>
      <Bloque titulo="Datos del trabajador/a accidentado/a">
        <Campos campos={TRABAJADOR} valores={s.v} onChange={s.set} />
      </Bloque>
      <Bloque titulo="Datos del accidente" nota="Fecha, hora, lugar y criterio de gravedad se toman del reporte original.">
        <Campos campos={ACCIDENTE} valores={s.v} onChange={s.set} />
      </Bloque>
      <SeccionPie id={e.id} seccion="antecedentes" lista={(e.secciones_listas || []).includes("antecedentes")} dirty={s.dirty} busy={s.busy} onGuardar={s.guardar} refresh={refresh} />
    </div>
  );
}