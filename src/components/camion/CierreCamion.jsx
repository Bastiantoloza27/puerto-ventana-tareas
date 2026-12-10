const OPC = [["aprobado", "Aprobado", "bg-[#1f6b40] border-[#1f6b40]"], ["rechazado", "Rechazado", "bg-[#9b2c1f] border-[#9b2c1f]"]];

// Observaciones y resultado final de la revisión del camión.
export default function CierreCamion({ f, set }) {
  return (
    <section className="rounded-xl bg-white border border-[#dde5e4] p-4 flex flex-col gap-3">
      <h3 className="font-heading text-lg text-[#16386a]">Observaciones y resultado</h3>
      <textarea value={f.observaciones} onChange={(e) => set("observaciones", e.target.value)} rows={3}
        className="rounded-md border border-[#cdd4d4] bg-white px-3 py-2 text-sm" placeholder="Observaciones de la inspección" />
      <div className="flex gap-2">
        {OPC.map(([v, l, on]) => (
          <button key={v} type="button" onClick={() => set("resultado", v)}
            className={"flex-1 min-h-[48px] rounded-md border text-sm font-semibold " + (f.resultado === v ? on + " text-white" : "bg-white border-[#cdd4d4] text-[#4b5b70]")}>{l}</button>
        ))}
      </div>
    </section>
  );
}