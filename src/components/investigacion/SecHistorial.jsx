import { format } from "date-fns";
import Bloque from "@/components/investigacion/Bloque";

// Registro de cada cambio del expediente: quién, cuándo y qué se modificó.
export default function SecHistorial({ items }) {
  return (
    <Bloque titulo="Historial de cambios" nota="Se registra qué cambió y quién lo hizo. No se copia aquí el contenido de las declaraciones.">
      <div className="flex flex-col">
        {items.map((h) => (
          <div key={h.id} className="flex gap-4 py-2.5 border-t border-[#e3e9f1] first:border-t-0 text-sm">
            <div className="font-mono text-xs text-[#5b6b80] w-[120px] flex-none pt-0.5">{h.fecha ? format(new Date(h.fecha), "dd-MM-yyyy HH:mm") : ""}</div>
            <div className="min-w-0">
              <div className="font-medium">{h.accion}</div>
              {h.detalle && <div className="text-xs text-[#5b6b80] break-words">{h.detalle}</div>}
              <div className="text-xs text-[#6b7778]">{h.usuario}</div>
            </div>
          </div>
        ))}
      </div>
    </Bloque>
  );
}