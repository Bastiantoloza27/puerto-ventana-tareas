import useSeccion from "@/hooks/useSeccion";
import { attempt } from "@/lib/safe";
import { inv, OBSERVACION } from "@/lib/investigacion";
import EvidenceList from "@/components/apr/EvidenceList";
import Bloque from "@/components/investigacion/Bloque";
import Campos from "@/components/investigacion/Campos";
import SeccionPie from "@/components/investigacion/SeccionPie";

// R2 · Cuadro de observación y levantamiento fotográfico.
export default function SecObservacion({ d, refresh }) {
  const e = d.expediente;
  const s = useSeccion(e.id, "observacion", e.observacion, refresh);
  const fotos = e.evidencias || [];
  const guardarFotos = async (lista) => {
    if (await attempt(() => inv("evidencias", { id: e.id, evidencias: lista }), "Levantamiento fotográfico actualizado")) refresh();
  };
  return (
    <div className="flex flex-col gap-6">
      <Bloque titulo="Cuadro de observación">
        <Campos campos={OBSERVACION} valores={s.v} onChange={s.set} />
      </Bloque>
      <Bloque titulo="Levantamiento fotográfico" nota="Los archivos se guardan de forma privada y solo los abre el equipo investigador.">
        <EvidenceList items={fotos} editable onAdd={(nuevos) => guardarFotos([...fotos, ...nuevos])} onRemove={(i) => guardarFotos(fotos.filter((_, j) => j !== i))} />
      </Bloque>
      <SeccionPie id={e.id} seccion="observacion" lista={(e.secciones_listas || []).includes("observacion")} dirty={s.dirty} busy={s.busy} onGuardar={s.guardar} refresh={refresh} />
    </div>
  );
}