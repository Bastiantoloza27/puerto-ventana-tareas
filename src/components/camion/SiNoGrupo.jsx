import { INVERSOS } from "@/lib/camiones";

const BTN = "min-h-[40px] min-w-[52px] px-3 rounded-md border text-sm font-medium transition-colors";

// Una sección SI/NO del R-001-PEM. "Todo conforme" marca la respuesta sin hallazgo en cada ítem.
export default function SiNoGrupo({ titulo, respuestas, onChange }) {
  const filas = respuestas.filter((r) => r.seccion === titulo);
  const set = (item, valor) => onChange(respuestas.map((r) => (r.seccion === titulo && r.item === item ? { ...r, valor } : r)));
  const conforme = () => onChange(respuestas.map((r) => (r.seccion === titulo ? { ...r, valor: INVERSOS.includes(r.item) ? "no" : "si" } : r)));
  return (
    <section className="rounded-xl bg-white border border-[#dde5e4] p-4">
      <div className="flex justify-between items-center gap-2 mb-2">
        <h3 className="font-heading text-lg text-[#16386a]">{titulo}</h3>
        <button type="button" onClick={conforme} className="text-xs font-medium text-[#2a64b8] hover:underline">Todo conforme</button>
      </div>
      <div className="divide-y divide-[#eef1f1]">
        {filas.map((r) => (
          <div key={r.item} className="flex items-center justify-between gap-3 py-2">
            <span className="text-sm text-[#1c2526]">{r.item}</span>
            <div className="flex gap-1.5 flex-none">
              {[["si", "Sí"], ["no", "No"]].map(([v, l]) => (
                <button key={v} type="button" onClick={() => set(r.item, v)}
                  className={BTN + " " + (r.valor === v ? "bg-[#16386a] text-white border-[#16386a]" : "bg-white text-[#4b5b70] border-[#cdd4d4] hover:border-[#2a64b8]")}>{l}</button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}