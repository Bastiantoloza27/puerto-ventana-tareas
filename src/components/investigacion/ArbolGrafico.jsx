import { svgArbol, disposicion } from "@/lib/arbol";

// Esquema del árbol de causas con la simbología del método.
export default function ArbolGrafico({ hechos, finalId }) {
  if (!finalId) return <div className="text-sm text-[#6b7778] rounded-lg border border-dashed border-[#cdd4d4] p-4">Elige el último hecho (la lesión o daño) para dibujar el árbol.</div>;
  const { sueltos } = disposicion(hechos, finalId);
  const num = Object.fromEntries(hechos.map((h, i) => [h.id, i + 1]));
  return (
    <div className="flex flex-col gap-2">
      <div className="overflow-x-auto rounded-lg border border-[#dde5e4] bg-[#fbfcfd] p-2" dangerouslySetInnerHTML={{ __html: svgArbol(hechos, finalId) }} />
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#5b6b80]">
        <span>○ Hecho o variación</span><span>□ Hecho permanente</span><span>→ Vinculación</span><span>⇢ Vinculación aparente</span><span className="text-[#9b3b2e]">Rojo: último hecho</span>
      </div>
      {sueltos.length > 0 && <div className="text-xs text-[#7a5d0e] bg-[#fbf3dc] rounded-md px-3 py-2">Sin vincular al árbol: hechos {sueltos.map((h) => num[h.id]).join(", ")}.</div>}
    </div>
  );
}