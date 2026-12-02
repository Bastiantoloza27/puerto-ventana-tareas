import { shortDate } from "@/lib/apr";

// Historial del reporte: cada cambio de estado, gestión y comentario queda registrado.
export default function Seguimiento({ items = [] }) {
  if (!items.length) return <span className="text-sm text-[#6b7778]">Sin movimientos.</span>;
  return (
    <ol className="flex flex-col gap-3 border-l-2 border-[#dbe7f7] pl-4">
      {[...items].reverse().map((s, i) => (
        <li key={i} className="relative">
          <span className={"absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full " + (i === 0 ? "bg-[#2a64b8]" : "bg-[#b8c9e0]")} />
          <div className="text-xs text-[#5b6b80]"><span className="font-mono text-[#2a64b8]">{shortDate(s.fecha)} {s.hora}</span> · {s.autor}</div>
          <div className="text-sm whitespace-pre-wrap">{s.texto}</div>
        </li>
      ))}
    </ol>
  );
}