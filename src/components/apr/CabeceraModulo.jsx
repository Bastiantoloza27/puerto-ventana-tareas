import { LOGO } from "@/lib/apr";

// Cabecera institucional de módulo, con el logo PVSA a la izquierda.
export default function CabeceraModulo({ eyebrow, titulo, texto, children }) {
  return (
    <div className="relative overflow-hidden rounded-xl bg-[#0f2340] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_12%_-30%,rgba(42,100,184,.55),transparent_62%)]" />
      <div className="relative p-5 md:p-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 md:gap-5 max-w-2xl">
          <div className="flex-none sm:pr-5 sm:border-r sm:border-white/20">
            <img src={LOGO} alt="PVSA · Puerto Ventanas S.A." className="h-10 sm:h-[58px] w-auto" />
            <div className="hidden sm:block font-mono text-[9px] tracking-[.18em] text-[#8fa3c0] mt-2">PUERTO VENTANAS S.A.</div>
          </div>
          <div>
            <div className="font-mono text-[10.5px] tracking-[.14em] text-[#9cc0f0]">{eyebrow}</div>
            <h2 className="font-heading text-2xl md:text-[28px] mt-1.5">{titulo}</h2>
            <p className="text-sm text-[#a9b9d0] mt-2 leading-relaxed">{texto}</p>
          </div>
        </div>
        {children}
      </div>
      <div className="relative h-1 bg-[#2a64b8]" />
    </div>
  );
}