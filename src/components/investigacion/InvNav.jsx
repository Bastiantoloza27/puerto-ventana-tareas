import { CheckCircle2, Circle } from "lucide-react";
import { card } from "@/lib/apr";
import { SECCIONES } from "@/lib/investigacion";

const GRUPOS = { antecedentes: "INVESTIGACIÓN", relato: "ANÁLISIS DE CAUSAS", seguimiento: "SEGUIMIENTO Y CIERRE" };

// Navegación lateral por las secciones del expediente.
export default function InvNav({ e, sec, setSec }) {
  const listas = e.secciones_listas || [];
  return (
    <nav className={card + " p-2.5 flex flex-col gap-0.5 lg:sticky lg:top-4"}>
      {SECCIONES.map(([k, l, origen]) => (
        <div key={k}>
          {GRUPOS[k] && <div className="font-mono text-[10px] tracking-[.12em] text-[#6b7778] px-3 pt-3 pb-1">{GRUPOS[k]}</div>}
          <button onClick={() => setSec(k)} className={"w-full flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm text-left transition-colors " + (sec === k ? "bg-[#16386a] text-white" : "text-[#16386a] hover:bg-[#e3e9f1]")}>
            {listas.includes(k) ? <CheckCircle2 className="w-4 h-4 flex-none text-[#3f9c6a]" /> : <Circle className="w-4 h-4 flex-none opacity-40" />}
            <span className="flex-1">{l}</span>
            {origen && <span className="font-mono text-[10px] opacity-70">{origen}</span>}
          </button>
        </div>
      ))}
    </nav>
  );
}