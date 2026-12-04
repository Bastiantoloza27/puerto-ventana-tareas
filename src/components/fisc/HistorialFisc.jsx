import { History } from "lucide-react";
import Seccion from "@/components/fisc/Seccion";

const cuando = (iso) => new Date(iso).toLocaleString("es-CL", { timeZone: "America/Santiago", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

// Trazabilidad: cada creación, edición, finalización y seguimiento, del más reciente al más antiguo.
export default function HistorialFisc({ historial = [] }) {
  if (!historial.length) return null;
  return (
    <Seccion titulo="Historial de cambios" nota="Registro automático de quién modificó la fiscalización y cuándo.">
      <ol className="flex flex-col divide-y divide-[#e3e9f1] border border-[#e3e9f1] rounded-lg">
        {[...historial].reverse().map((h, i) => (
          <li key={i} className="p-3 flex gap-3 text-sm">
            <History className="w-4 h-4 text-[#7088aa] mt-0.5 flex-none" />
            <div className="min-w-0">
              <div><span className="font-medium">{h.accion}</span> <span className="text-xs text-[#6b7778]">· {h.usuario} · {cuando(h.fecha)}</span></div>
              {h.detalle && <div className="text-xs text-[#4b5b70] mt-0.5 break-words">{h.detalle}</div>}
            </div>
          </li>
        ))}
      </ol>
    </Seccion>
  );
}