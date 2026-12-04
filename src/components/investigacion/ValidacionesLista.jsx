import { fechaCl } from "@/lib/investigacion";

// Registro de cada validación y verificación: quién, cuándo, resultado y observaciones.
export default function ValidacionesLista({ items = [] }) {
  if (!items.length) return <div className="text-sm text-[#6b7778]">Aún no hay validaciones registradas.</div>;
  return (
    <div className="flex flex-col gap-2">
      {[...items].reverse().map((v, i) => (
        <div key={i} className="rounded-lg border border-[#dde5e4] p-3 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className={"text-[11px] px-2 py-0.5 rounded-full " + (v.resultado === "aprobado" ? "bg-[#e3f4ea] text-[#1f6b40]" : "bg-[#f6e4e0] text-[#9b3b2e]")}>{v.resultado === "aprobado" ? "Aprobado" : "Observado"}</span>
            <span className="font-medium">{v.etapa === "informe" ? "Informe de investigación" : "Cierre definitivo"}</span>
            <span className="text-xs text-[#6b7778]">· {v.rol === "cphs" ? "Comité Paritario" : "Jefatura"} · ronda {v.ronda}</span>
          </div>
          <div className="text-xs text-[#5b6b80] mt-1">{v.usuario} · {v.email} · {fechaCl(v.fecha)}</div>
          {v.observaciones && <div className="text-xs mt-1 whitespace-pre-wrap">{v.observaciones}</div>}
        </div>
      ))}
    </div>
  );
}