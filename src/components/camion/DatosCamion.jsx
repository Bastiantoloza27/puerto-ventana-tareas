import { CAMPOS } from "@/lib/camiones";

const IN = "min-h-[44px] rounded-md border border-[#cdd4d4] bg-white px-3 text-sm text-[#1c2526]";

// Antecedentes generales. Fecha, hora e inspector los registra el sistema al enviar.
// especiales: campos que vienen con sugerencias de la base de camiones y conductores (patentes y conductor).
export default function DatosCamion({ f, set, ahora, inspector, especiales = {} }) {
  return (
    <section className="rounded-xl bg-white border border-[#dde5e4] p-4">
      <h3 className="font-heading text-lg text-[#16386a]">Antecedentes generales</h3>
      <p className="text-xs text-[#6b7778] mt-0.5 mb-3">Fecha y hora de inspección: <span className="font-medium text-[#16386a]">{ahora}</span> (automática) · Inspecciona: <span className="font-medium text-[#16386a]">{inspector}</span></p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {CAMPOS.map(([k, l]) => especiales[k] ? <div key={k}>{especiales[k]}</div> : (
          <label key={k} className="flex flex-col gap-1 text-xs text-[#4b5b70]">{l}{k === "patente_rampla" && " (opcional)"}
            <input value={f[k]} onChange={(e) => set(k, e.target.value)} className={IN + (k.startsWith("patente") ? " uppercase" : "")}
              placeholder={k === "buque" ? "Ej.: buque de fierro" : ""} />
          </label>
        ))}
      </div>
    </section>
  );
}