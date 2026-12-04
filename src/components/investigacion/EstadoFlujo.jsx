import { Check } from "lucide-react";
import { ESTADOS_EXP, estadoExp } from "@/lib/investigacion";

// Etapas formales del expediente, desde la investigación hasta el cierre.
export default function EstadoFlujo({ estado }) {
  const actual = ESTADOS_EXP.findIndex((x) => x[0] === estadoExp(estado));
  return (
    <ol className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5">
      {ESTADOS_EXP.map(([k, l], i) => {
        const hecho = i < actual || (i === actual && k === "cerrado");
        return (
          <li key={k} className={"flex items-center gap-2 rounded-md px-2.5 py-2 text-xs leading-tight border " + (i === actual ? "bg-[#16386a] border-[#16386a] text-white" : hecho ? "bg-[#e3f4ea] border-[#cde9d8] text-[#1f6b40]" : "bg-white border-[#dde5e4] text-[#6b7778]")}>
            <span className={"w-5 h-5 rounded-full grid place-items-center flex-none text-[10px] font-mono " + (i === actual ? "bg-white/20" : hecho ? "bg-[#3f9c6a] text-white" : "bg-[#eef1f1]")}>{hecho ? <Check className="w-3 h-3" /> : i + 1}</span>
            {l}
          </li>
        );
      })}
    </ol>
  );
}