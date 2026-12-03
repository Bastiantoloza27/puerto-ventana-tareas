import { Lock } from "lucide-react";
import { FORMATO, OBJETIVO } from "@/lib/fiscalizacion";

// Módulo en construcción: se muestra bloqueado, igual que el resto de módulos en implementación.
export default function Fiscalizacion() {
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl bg-[#0f2340] text-white p-5 md:p-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <div className="font-mono text-[10.5px] tracking-[.14em] text-[#9cc0f0]">{FORMATO.codigo} · VERSIÓN {FORMATO.version}</div>
          <h2 className="font-heading text-2xl md:text-[28px] mt-1.5">Fiscalización en terreno</h2>
          <p className="text-sm text-[#a9b9d0] mt-2 leading-relaxed">{OBJETIVO}</p>
        </div>
        <span className="min-h-[48px] px-5 rounded-md bg-white/10 border border-white/20 text-white/80 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-not-allowed select-none">
          <Lock className="w-4 h-4" /> En implementación
        </span>
      </div>
      <div className="rounded-xl bg-white border border-[#dde5e4] p-6 md:p-10 flex flex-col items-center text-center gap-3">
        <span className="w-12 h-12 rounded-full bg-[#e3e9f1] text-[#16386a] grid place-items-center"><Lock className="w-6 h-6" /></span>
        <h3 className="font-heading text-xl md:text-2xl text-[#16386a]">Módulo en implementación</h3>
        <p className="text-sm text-[#4b5b70] max-w-lg leading-relaxed">
          Estamos terminando el registro de fiscalización en terreno del formato {FORMATO.codigo}. Cuando esté disponible podrás crear fiscalizaciones, adjuntar fotografías de evidencia, hacer seguimiento a las acciones correctivas y descargar el informe en PDF.
        </p>
      </div>
    </div>
  );
}