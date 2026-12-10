import { DOC_ESTADOS } from "@/lib/camiones";

const IN = "min-h-[40px] rounded-md border border-[#cdd4d4] bg-white px-2.5 text-sm";

// Documentos del conductor y del equipo: estado y fecha de vencimiento.
export default function DocsCamion({ documentos, onChange }) {
  const set = (i, k, v) => onChange(documentos.map((d, j) => (j === i ? { ...d, [k]: v } : d)));
  return (
    <section className="rounded-xl bg-white border border-[#dde5e4] p-4">
      <h3 className="font-heading text-lg text-[#16386a] mb-2">Documentos</h3>
      <div className="divide-y divide-[#eef1f1]">
        {documentos.map((d, i) => (
          <div key={d.item} className="grid grid-cols-1 sm:grid-cols-[1fr_auto_auto] gap-2 items-center py-2">
            <span className="text-sm">{d.item}</span>
            <select value={d.estado} onChange={(e) => set(i, "estado", e.target.value)} className={IN}>
              <option value="">Estado…</option>
              {DOC_ESTADOS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <label className="flex items-center gap-2 text-xs text-[#6b7778]">Vence
              <input type="date" value={d.vencimiento} onChange={(e) => set(i, "vencimiento", e.target.value)} disabled={d.estado === "na"} className={IN} />
            </label>
          </div>
        ))}
      </div>
    </section>
  );
}