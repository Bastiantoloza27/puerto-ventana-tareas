import { Lock } from "lucide-react";

// Muestra el contenido de un módulo difuminado y no interactivo, con un aviso al centro.
export default function VistaPrevia({ titulo, texto, children }) {
  return (
    <div className="relative rounded-xl overflow-hidden border border-[#dde5e4] bg-white min-h-[460px]">
      <div aria-hidden className="pointer-events-none select-none blur-[3px] opacity-70 p-4 md:p-6">{children}</div>
      <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-white/40 to-white/90" />
      <div className="absolute inset-0 grid place-items-center p-4">
        <div className="max-w-md w-full rounded-xl bg-white/95 border border-[#d6dfeb] shadow-[0_18px_50px_-20px_rgba(15,35,64,.45)] p-6 flex flex-col items-center text-center gap-3">
          <span className="w-12 h-12 rounded-full bg-[#0f2340] text-white grid place-items-center"><Lock className="w-5 h-5" /></span>
          <div className="font-mono text-[10px] tracking-[.16em] text-[#2a64b8]">VISTA PREVIA</div>
          <h3 className="font-heading text-xl md:text-2xl text-[#16386a] -mt-1">{titulo}</h3>
          <p className="text-sm text-[#4b5b70] leading-relaxed">{texto}</p>
        </div>
      </div>
    </div>
  );
}