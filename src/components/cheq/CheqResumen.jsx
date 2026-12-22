// Resumen automático del chequeo, con los contadores de la planilla.
const CHIPS = [
  ["ok", "OK", "bg-[#e3f4ea] text-[#1f6b40]"],
  ["faltante", "Faltante", "bg-[#fbeceb] text-[#9b2c1f]"],
  ["danado", "Dañado", "bg-[#f6ecd0] text-[#6d5310]"],
  ["revisar", "Revisar", "bg-[#dbe7f7] text-[#16386a]"],
  ["sin_chequear", "Sin chequear", "bg-[#eceff3] text-[#4b5b70]"],
  ["incompletos", "Cant. incompleta", "bg-[#fdf6f5] text-[#9b2c1f] border border-[#e6b8b2]"],
];

export default function CheqResumen({ r }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {CHIPS.map(([k, l, cls]) => (
        <span key={k} className={"text-[11px] font-medium px-2.5 py-1 rounded-full whitespace-nowrap " + cls}>{l} · {r[k] || 0}</span>
      ))}
      {r.na > 0 && <span className="text-[11px] font-medium px-2.5 py-1 rounded-full whitespace-nowrap bg-[#eceff3] text-[#4b5b70]">No aplica · {r.na}</span>}
      <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#0f2340] text-white whitespace-nowrap">Total · {r.total || 0}</span>
    </div>
  );
}