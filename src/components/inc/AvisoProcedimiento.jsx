import { PhoneCall, AlertOctagon, Clock } from "lucide-react";
import { esGrave } from "@/lib/incidentes";

// Recordatorios del P-011 que cambian según lo que se va marcando en el reporte.
export default function AvisoProcedimiento({ r }) {
  const grave = esGrave(r);
  return (
    <div className="flex flex-col gap-2">
      {grave && (
        <div className="flex gap-2.5 rounded-lg bg-[#f6e4e0] border border-[#e3c9c3] p-3 text-sm text-[#7d2a1f]">
          <AlertOctagon className="w-4 h-4 flex-none mt-0.5" />
          <span><b>Accidente grave o fatal:</b> suspender de inmediato la faena afectada, evacuar si es necesario e informar de inmediato a la Inspección del Trabajo y a la SEREMI de Salud.</span>
        </div>
      )}
      {r.jurisdiccion_maritima && (
        <div className="flex gap-2.5 rounded-lg bg-[#fbf3dc] border border-[#e3c77a] p-3 text-sm text-[#6d5310]">
          <PhoneCall className="w-4 h-4 flex-none mt-0.5" />
          <span><b>Muelle (jurisdicción marítima):</b> el Responsable de informar debe avisar a Capitanía de Puerto Quintero antes de 10 minutos. Oficial de servicio +56 9 8248 2220 · Guardia +56 32 293 0057 · VHF C-16 · Emergencias 137.</span>
        </div>
      )}
      <div className="flex gap-2.5 rounded-lg bg-[#eef3fa] border border-[#d7e1f0] p-3 text-sm text-[#16386a]">
        <Clock className="w-4 h-4 flex-none mt-0.5" />
        <span>Primero asegura la atención médica de los afectados. Este reporte sirve de base para el Informe Flash, que debe enviarse antes de 2 horas de ocurrido el evento.</span>
      </div>
    </div>
  );
}