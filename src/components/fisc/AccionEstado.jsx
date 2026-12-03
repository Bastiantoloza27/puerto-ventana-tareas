// Estado de una acción correctiva: cumplida, pendiente o vencida según su plazo.
export default function AccionEstado({ a }) {
  const hoy = new Date().toLocaleDateString("en-CA", { timeZone: "America/Santiago" });
  const [l, cls] = a.estado === "cumplida"
    ? ["Cumplida", "bg-[#e3f4ea] text-[#1f6b40]"]
    : a.plazo && a.plazo < hoy ? ["Vencida", "bg-[#fbeceb] text-[#9b2c1f]"] : ["Pendiente", "bg-[#f6ecd0] text-[#6d5310]"];
  return (
    <span className={"self-start md:self-auto text-[11px] font-medium px-2 py-1 rounded-full whitespace-nowrap " + cls} title={a.cerrada_por ? `Cerrada por ${a.cerrada_por}` : undefined}>
      {l}
    </span>
  );
}