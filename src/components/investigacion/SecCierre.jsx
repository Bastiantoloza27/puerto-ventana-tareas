import Bloque from "@/components/investigacion/Bloque";
import EstadoFlujo from "@/components/investigacion/EstadoFlujo";
import CierrePanel from "@/components/investigacion/CierrePanel";
import ValidacionesLista from "@/components/investigacion/ValidacionesLista";
import ExportarInv from "@/components/investigacion/ExportarInv";
import AlertasConsistencia from "@/components/investigacion/AlertasConsistencia";

// Validación del informe y cierre definitivo, separados como pide el P-011.
export default function SecCierre({ d, refresh }) {
  const e = d.expediente;
  return (
    <div className="flex flex-col gap-6">
      <Bloque titulo="Estado del expediente"><EstadoFlujo estado={e.estado} /></Bloque>
      <AlertasConsistencia d={d} />
      <Bloque titulo="Siguiente paso" nota="Jefatura valida el informe y luego verifica el cumplimiento de las acciones correctivas. El Comité Paritario conduce su investigación legal por separado.">
        <CierrePanel d={d} refresh={refresh} />
      </Bloque>
      <Bloque titulo="Registro de validaciones"><ValidacionesLista items={e.validaciones} /></Bloque>
      <ExportarInv d={d} />
    </div>
  );
}