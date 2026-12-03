// Tarjeta de una de las nueve secciones del formato R2-D-004-PR.
export default function Seccion({ titulo, nota, children }) {
  return (
    <section className="rounded-xl bg-white border border-[#dde5e4] p-4 md:p-5 flex flex-col gap-3.5">
      <div>
        <h3 className="font-heading text-[19px] md:text-xl text-[#16386a] leading-tight">{titulo}</h3>
        {nota && <p className="text-xs text-[#6b7778] mt-1">{nota}</p>}
      </div>
      {children}
    </section>
  );
}