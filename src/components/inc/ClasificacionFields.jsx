import { TIPOS_INC, CRITERIOS_GRAVE } from "@/lib/incidentes";
import Opciones, { Campo } from "@/components/inc/Opciones";

const SI_NO = [[true, "Sí"], [false, "No"]];

export default function ClasificacionFields({ f, set }) {
  const crit = f.criterios_grave || [];
  const toggle = (k) => set({ criterios_grave: crit.includes(k) ? crit.filter((x) => x !== k) : [...crit, k] });
  return (
    <div className="flex flex-col gap-4">
      <Campo label="Tipo de incidente" hint="clasificación preliminar, Coordinación la confirma">
        <Opciones value={f.tipo} opciones={TIPOS_INC} onPick={(tipo) => set({ tipo })} />
      </Campo>
      <Campo label="¿Es de alto potencial?" hint="pudo causar una lesión grave o fatal, o un impacto ambiental significativo">
        <Opciones value={f.alto_potencial} opciones={SI_NO} onPick={(alto_potencial) => set({ alto_potencial })} tono="rojo" />
      </Campo>
      <Campo label="¿Ocurrió en el muelle?" hint="jurisdicción de la Autoridad Marítima">
        <Opciones value={f.jurisdiccion_maritima} opciones={SI_NO} onPick={(jurisdiccion_maritima) => set({ jurisdiccion_maritima })} />
      </Campo>
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium">Criterios de accidente grave <span className="font-normal text-[#6b7778]">· marca solo si aplica</span></span>
        <div className="grid sm:grid-cols-2 gap-1.5">
          {CRITERIOS_GRAVE.map(([k, l]) => (
            <label key={k} className={"flex items-start gap-2 rounded-md border px-3 py-2 text-sm cursor-pointer transition-colors " + (crit.includes(k) ? "border-[#b9574a] bg-[#fbf6f4]" : "border-[#dde5e4] bg-white hover:border-[#b9574a]")}>
              <input type="checkbox" checked={crit.includes(k)} onChange={() => toggle(k)} className="mt-0.5 accent-[#b9574a]" />{l}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}