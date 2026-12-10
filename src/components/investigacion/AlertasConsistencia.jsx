import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { alertasExpediente } from "@/lib/invAlertas";
import Bloque from "@/components/investigacion/Bloque";

// Sugerencias para detectar inconsistencias antes de exportar el informe. Solo los datos
// obligatorios de un trabajador lesionado impiden enviar a validación.
export default function AlertasConsistencia({ d }) {
  const items = alertasExpediente(d);
  return (
    <Bloque titulo="Revisión de consistencia" nota="Compara el expediente con los datos exigidos por el formato corporativo. Las sugerencias no bloquean el cierre.">
      {!items.length && <div className="text-sm text-[#1f6b40] inline-flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" /> Sin inconsistencias detectadas.</div>}
      <div className="flex flex-col gap-1.5">
        {items.map((x, i) => (
          <div key={i} className={"text-sm rounded-md px-3 py-2 flex gap-2 " + (x.bloquea ? "bg-[#f6e4e0] text-[#9b3b2e]" : "bg-[#fbf3dc] text-[#5c4710]")}>
            {x.bloquea ? <XCircle className="w-4 h-4 flex-none mt-0.5" /> : <AlertTriangle className="w-4 h-4 flex-none mt-0.5" />}
            <span>{x.msg}{x.bloquea && " Obligatorio para enviar a validación."}</span>
          </div>
        ))}
      </div>
    </Bloque>
  );
}