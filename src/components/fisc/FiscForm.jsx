import Seccion from "@/components/fisc/Seccion";
import CamposFisc from "@/components/fisc/CamposFisc";
import TablaEval from "@/components/fisc/TablaEval";
import AccionesFisc from "@/components/fisc/AccionesFisc";
import FiscEvidencias from "@/components/fisc/FiscEvidencias";
import TextoFisc from "@/components/fisc/TextoFisc";
import PersonalFisc from "@/components/fisc/PersonalFisc";
import { DATOS, REPRESENTANTES, DOCUMENTOS, CONDICIONES, OPC_DOC, OPC_COND, SECCIONES } from "@/lib/fiscalizacion";

const T = Object.fromEntries(SECCIONES);

// Las nueve secciones del formato R2-D-004-PR.
export default function FiscForm({ f, set, editable, recId, onSeguir }) {
  return (
    <div className="flex flex-col gap-4">
      <Seccion titulo={T.datos}><CamposFisc campos={DATOS} f={f} set={set} editable={editable} /></Seccion>
      <Seccion titulo={T.repr}><CamposFisc campos={REPRESENTANTES} f={f} set={set} editable={editable} /></Seccion>
      <Seccion titulo={T.personal} nota="Registra la cantidad y, si es posible, identifica a cada trabajador.">
        <CamposFisc campos={[["trabajadores", "N° de Trabajadores", "number"]]} f={f} set={set} editable={editable} />
        <PersonalFisc personal={f.personal || []} total={f.trabajadores} onChange={(personal) => set({ personal })} editable={editable} />
      </Seccion>
      <Seccion titulo={T.doc} nota="Marcar Cumple / No Cumple / N/A para cada documento.">
        <TablaEval filas={f.documental} opciones={OPC_DOC} onChange={(documental) => set({ documental })} editable={editable} />
      </Seccion>
      <Seccion titulo={T.cond} nota="Marcar Adecuado / Deficiente para cada aspecto evaluado.">
        <TablaEval filas={f.condiciones} opciones={OPC_COND} onChange={(condiciones) => set({ condiciones })} editable={editable} />
      </Seccion>
      <Seccion titulo={T.hallazgos} nota="Describe otros hallazgos y adjunta fotografías como evidencia.">
        <TextoFisc value={f.otros_hallazgos} onChange={(otros_hallazgos) => set({ otros_hallazgos })} editable={editable} placeholder="Otros hallazgos observados en terreno" rows={4} />
        <FiscEvidencias items={f.evidencias} onChange={(evidencias) => set({ evidencias })} editable={editable} recId={recId} />
      </Seccion>
      <Seccion titulo={T.acciones}>
        <AccionesFisc acciones={f.acciones} onChange={(acciones) => set({ acciones })} editable={editable} onSeguir={onSeguir} fid={recId} />
      </Seccion>
      <Seccion titulo={T.cierre}>
        <TextoFisc value={f.resultado} onChange={(resultado) => set({ resultado })} editable={editable} placeholder="Resultado de la fiscalización" />
      </Seccion>
      <Seccion titulo={T.equipo}>
        <TextoFisc value={f.equipo} onChange={(equipo) => set({ equipo })} editable={editable} placeholder="Integrantes del equipo fiscalizador" rows={2} />
      </Seccion>
    </div>
  );
}