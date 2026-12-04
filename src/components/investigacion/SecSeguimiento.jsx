import Bloque from "@/components/investigacion/Bloque";
import AccionCard from "@/components/investigacion/AccionCard";
import ExportarInv from "@/components/investigacion/ExportarInv";

// R2 · Seguimiento de la implementación de las medidas de control.
export default function SecSeguimiento({ d, refresh }) {
  const e = d.expediente;
  const acciones = e.acciones || [];
  const causas = Object.fromEntries((e.causas || []).map((c) => [c.id, c]));
  const activo = e.estado === "en_seguimiento";
  const verificadas = acciones.filter((a) => a.estado === "verificada").length;
  return (
    <div className="flex flex-col gap-6">
      <Bloque titulo="Seguimiento de medidas" nota="El responsable registra la ejecución con evidencias y solicita el cierre; el Comité Paritario verifica cada medida.">
        {!activo && <div className="text-xs rounded-md bg-[#eef1f1] text-[#3c4849] px-3 py-2">{["en_investigacion", "pendiente_validacion", "informe_validado"].includes(e.estado) ? "El seguimiento comienza cuando el informe está validado y se inicia desde «Validación y cierre»." : "El seguimiento de este expediente está cerrado para cambios."}</div>}
        <div className="text-sm text-[#3c4849]">{verificadas} de {acciones.length} medidas verificadas</div>
        {acciones.map((a) => (
          <AccionCard key={a.id} expId={e.id} a={a} causa={causas[a.causa_id]} refresh={refresh}
            puedeAvanzar={activo && (d.es_equipo || a.responsable_email === d.mail)} puedeVerificar={activo && d.es_cphs} />
        ))}
        {!acciones.length && <div className="text-sm text-[#6b7778]">Aún no hay medidas en el plan.</div>}
      </Bloque>
      <ExportarInv d={d} />
    </div>
  );
}