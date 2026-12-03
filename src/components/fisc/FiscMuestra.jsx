import { SECCIONES, DOCUMENTOS } from "@/lib/fiscalizacion";

// Maqueta estática del formulario de fiscalización, solo para la vista previa.
const DATOS = [["Fecha", "03-12-2026"], ["Empresa contratista", "Montajes del Pacífico Ltda."], ["Lugar / Faena", "Muelle N°2 · Sitio 3"], ["N° Permiso de trabajo", "PT-2026-1184"]];
const RES = ["Cumple", "Cumple", "No cumple", "Cumple", "N/A", "Cumple"];

export default function FiscMuestra() {
  return (
    <div className="grid md:grid-cols-[220px_1fr] gap-5">
      <div className="flex flex-col gap-1">
        {SECCIONES.map(([k, l], i) => <div key={k} className={"px-3 py-2 rounded-md text-sm " + (i === 3 ? "bg-[#0f2340] text-white" : "text-[#3c4849] bg-[#f3f6fa]")}>{l}</div>)}
      </div>
      <div className="flex flex-col gap-4">
        <div className="grid sm:grid-cols-2 gap-3">
          {DATOS.map(([l, v]) => <div key={l} className="rounded-md border border-[#dde5e4] p-3"><div className="text-[11px] text-[#6b7778]">{l}</div><div className="text-sm font-medium text-[#16386a] mt-0.5">{v}</div></div>)}
        </div>
        <div className="rounded-md border border-[#dde5e4] divide-y divide-[#eef1f1]">
          {DOCUMENTOS.slice(0, 6).map((d, i) => (
            <div key={d} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm">
              <span className="text-[#1c2526]">{d}</span>
              <span className={"px-2.5 py-1 rounded-full text-xs font-medium " + (RES[i] === "No cumple" ? "bg-[#fbe3e1] text-[#a3302a]" : RES[i] === "N/A" ? "bg-[#eef1f1] text-[#5b6b80]" : "bg-[#e1f3e8] text-[#1f7a46]")}>{RES[i]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}