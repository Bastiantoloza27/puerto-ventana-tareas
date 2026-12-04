import { Switch } from "@/components/ui/switch";
import useAccionInv from "@/hooks/useAccionInv";
import Bloque from "@/components/investigacion/Bloque";
import EstadoFlujo from "@/components/investigacion/EstadoFlujo";
import CierrePanel from "@/components/investigacion/CierrePanel";
import ValidacionesLista from "@/components/investigacion/ValidacionesLista";
import ExportarInv from "@/components/investigacion/ExportarInv";

// Validación del informe y cierre definitivo, separados como pide el P-011.
export default function SecCierre({ d, refresh }) {
  const e = d.expediente;
  const { busy, run } = useAccionInv(refresh);
  return (
    <div className="flex flex-col gap-6">
      <Bloque titulo="Estado del expediente"><EstadoFlujo estado={e.estado} /></Bloque>
      <Bloque titulo="Siguiente paso" nota="El Comité Paritario valida el informe y luego verifica el cumplimiento de las acciones correctivas.">
        <CierrePanel d={d} refresh={refresh} />
      </Bloque>
      {d.es_admin && (
        <Bloque titulo="Aprobación adicional de Jefatura" nota="Configurable mientras Puerto Ventanas confirma si se exige. Aplica a la validación del informe y al cierre definitivo.">
          <label className="flex items-center gap-3 text-sm">
            <Switch checked={!!d.jefatura_requerida} disabled={busy} onCheckedChange={(v) => run("config_jefatura", { requerida: v }, v ? "Aprobación de Jefatura exigida" : "Aprobación de Jefatura desactivada")} />
            {d.jefatura_requerida ? "Exigida en todos los expedientes" : "No exigida"}
          </label>
        </Bloque>
      )}
      <Bloque titulo="Registro de validaciones"><ValidacionesLista items={e.validaciones} /></Bloque>
      <ExportarInv d={d} />
    </div>
  );
}