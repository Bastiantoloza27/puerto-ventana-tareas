// Bloque titulado dentro de una sección del expediente.
export default function Bloque({ titulo, nota, children }) {
  return (
    <section className="flex flex-col gap-3">
      <div>
        <div className="font-mono text-[10.5px] tracking-[.12em] text-[#2a64b8] uppercase">{titulo}</div>
        {nota && <div className="text-xs text-[#6b7778] mt-1">{nota}</div>}
      </div>
      {children}
    </section>
  );
}