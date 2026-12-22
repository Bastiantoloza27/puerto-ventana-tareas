import useSeccion from "@/hooks/useSeccion";
import { attempt } from "@/lib/safe";
import { inv, OBSERVACION, noAplica } from "@/lib/investigacion";
import NoAplica from "@/components/investigacion/NoAplica";
import EvidenceList from "@/components/apr/EvidenceList";
import Bloque from "@/components/investigacion/Bloque";
import Campos from "@/components/investigacion/Campos";
import SeccionPie from "@/components/investigacion/SeccionPie";

// R2 · Cuadro de observación y levantamiento fotográfico.
export default function SecObservacion({ d, refresh }) {
  const e = d.expediente;
  const s = useSeccion(e.id, "observacion", e.observacion, refresh);
  const fotos = e.evidencias || [];
  // El campo "Persona" sigue lo respondido en Antecedentes generales, salvo que se marque a mano.
  const na = noAplica(s.v, "na_persona", e.antecedentes, d.incidente);
  const auto = typeof s.v.na_persona !== "boolean";
  const guardarFotos = async (lista) => {
    if (await attempt(() => inv("evidencias", { id: e.id, evidencias: lista }), "Levantamiento fotográfico actualizado")) refresh();
  };
  return (
    <div className="flex flex-col gap-6">
      <Bloque titulo="Cuadro de observación" extra={<NoAplica activo={na} auto={na && auto} etiqueta="«Persona» como No aplica" onChange={(x) => s.set("na_persona", x)} />}>
        <Campos campos={OBSERVACION} valores={s.v} onChange={s.set} bloqueados={na ? ["persona"] : []} />
      </Bloque>
      <Bloque titulo="Levantamiento fotográfico" nota="Los archivos se guardan de forma privada y solo los abre el equipo investigador.">
        <EvidenceList items={fotos} editable onAdd={(nuevos) => guardarFotos([...fotos, ...nuevos])} onRemove={(i) => guardarFotos(fotos.filter((_, j) => j !== i))} />
      </Bloque>
      <SeccionPie id={e.id} seccion="observacion" lista={(e.secciones_listas || []).includes("observacion")} dirty={s.dirty} busy={s.busy} onGuardar={s.guardar} refresh={refresh} />
    </div>
  );
}