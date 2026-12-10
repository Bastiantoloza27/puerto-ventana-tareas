import { SUAVE, estLabel } from "@/lib/derrames";

// Conteo por estado de una ficha o inventario.
export default function DerrResumen({ r }) {
  const orden = r.tipo === "inventario" ? ["presente", "faltante", "danado"] : ["bueno", "regular", "malo"];
  return (
    <div className="flex flex-wrap gap-1.5">
      {orden.filter((k) => r.resumen?.[k]).map((k) => (
        <span key={k} className={"text-xs font-medium px-2 py-1 rounded-md " + SUAVE[k]}>{r.resumen[k]} {estLabel(k).toLowerCase()}</span>
      ))}
    </div>
  );
}