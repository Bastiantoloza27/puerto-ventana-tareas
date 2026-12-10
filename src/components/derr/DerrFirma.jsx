// Cierre de la ficha: observaciones generales, nombre y firma del inspector.
export default function DerrFirma({ obs, setObs, nombre, setNombre, firmado, setFirmado }) {
  const inp = "min-h-[44px] px-3 rounded-md border border-[#cdd4d4] bg-white text-sm focus:outline-none focus:border-[#2a64b8]";
  return (
    <section className="rounded-xl bg-white border border-[#dde5e4] p-4 flex flex-col gap-3">
      <h3 className="font-heading text-lg text-[#16386a]">Observaciones generales</h3>
      <textarea value={obs} onChange={(e) => setObs(e.target.value)} rows={4} className={inp + " py-2"} placeholder="Observaciones generales de la inspección" />
      <h3 className="font-heading text-lg text-[#16386a] mt-1">Nombre y firma inspector</h3>
      <input value={nombre} onChange={(e) => setNombre(e.target.value)} className={inp} placeholder="Nombre del inspector" />
      <label className="flex items-start gap-2.5 text-sm text-[#3c4849] cursor-pointer min-h-[44px]">
        <input type="checkbox" checked={firmado} onChange={(e) => setFirmado(e.target.checked)} className="mt-0.5 w-5 h-5 accent-[#16386a] flex-none" />
        Firmo esta ficha y declaro que la inspección se realizó en terreno.
      </label>
    </section>
  );
}