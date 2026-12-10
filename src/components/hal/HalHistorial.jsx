// Trazabilidad del hallazgo, del más reciente al más antiguo.
const cuando = (iso) => new Date(iso).toLocaleString("es-CL", { timeZone: "America/Santiago", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default function HalHistorial({ items = [] }) {
  return (
    <ol className="flex flex-col">
      {[...items].reverse().map((p, i) => (
        <li key={i} className="relative pl-5 pb-4 last:pb-0 border-l border-[#dde5e4] ml-1.5">
          <span className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#2a64b8] ring-4 ring-white" />
          <div className="text-sm font-medium text-[#0f2340]">{p.accion}</div>
          {p.detalle && <div className="text-sm text-[#3c4849] whitespace-pre-wrap">{p.detalle}</div>}
          <div className="text-xs text-[#6b7778] mt-0.5">{p.usuario} · {cuando(p.fecha)}</div>
        </li>
      ))}
    </ol>
  );
}