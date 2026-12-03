// Maqueta estática del chequeo de una unidad, solo para la vista previa.
const ITEMS = [["Cajonera 1", "Comando cascada", "1/1", "OK"], ["Cajonera 1", "Estanque de espuma", "1/1", "OK"], ["Cajonera 2 – Superior", "Hacha", "1/2", "Faltante"], ["Cajonera 2 – Superior", "Pala antichispa", "1/1", "OK"], ["Cajonera 2 – Inferior", "Kit derrame de hidrocarburos", "2/2", "Revisar"], ["Cajonera 3", "Bidón de diésel", "1/1", "OK"]];
const STATS = [["Materiales", "42"], ["OK", "38"], ["Faltantes", "2"], ["Por revisar", "2"]];
const COLOR = { OK: "bg-[#e1f3e8] text-[#1f7a46]", Faltante: "bg-[#fbe3e1] text-[#a3302a]", Revisar: "bg-[#fbf1d9] text-[#8a6410]" };

export default function CheqMuestra() {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {STATS.map(([l, v]) => <div key={l} className="rounded-md border border-[#dde5e4] p-3"><div className="text-[11px] text-[#6b7778]">{l}</div><div className="font-heading text-2xl text-[#16386a]">{v}</div></div>)}
      </div>
      <div className="rounded-md border border-[#dde5e4] divide-y divide-[#eef1f1]">
        {ITEMS.map(([u, m, c, e]) => (
          <div key={m} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm">
            <span><span className="block text-[11px] text-[#6b7778]">{u}</span><span className="text-[#1c2526]">{m}</span></span>
            <span className="flex items-center gap-3"><span className="font-mono text-xs text-[#5b6b80]">{c}</span><span className={"px-2.5 py-1 rounded-full text-xs font-medium " + COLOR[e]}>{e}</span></span>
          </div>
        ))}
      </div>
    </div>
  );
}