import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { flota, DOCS_VEHICULO, DOCS_CONDUCTOR, ROL, normPatente } from "@/lib/flota";
import DocCampo from "@/components/flota/DocCampo";

const IN = "min-h-[44px] rounded-md border border-[#cdd4d4] bg-white px-3 text-sm text-[#1c2526]";

// Ficha de un tracto, acoplado o conductor. Subir cada documento propone su fecha; la Jefatura la confirma al guardar.
export default function FlotaFicha({ rol, item, onClose }) {
  const qc = useQueryClient();
  const esConductor = rol === "conductor";
  const claves = esConductor ? DOCS_CONDUCTOR : DOCS_VEHICULO;
  const [f, setF] = useState(() => ({
    patente: item?.patente || "", subtipo: item?.subtipo || "", nombre: item?.nombre || "", rut: item?.rut || "",
    empresa: item?.empresa || "", marca: item?.marca || "", modelo: item?.modelo || "", notas: item?.notas || "", activo: item ? item.activo : true,
  }));
  const [docs, setDocs] = useState(() => Object.fromEntries(claves.map(([k]) => [k, { ...(item?.docs?.[k] || {}) }])));
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  // Lo leído del documento completa solo los campos vacíos.
  const alLeer = (l) => setF((p) => ({
    ...p,
    patente: p.patente || l.patente || "", nombre: p.nombre || l.nombre || "", rut: p.rut || l.rut || "",
    empresa: p.empresa || l.empresa || "", subtipo: p.subtipo || (rol === "acoplado" ? l.subtipo : "") || "",
  }));

  const guardar = async () => {
    setError("");
    if (esConductor ? f.nombre.trim().length < 3 : normPatente(f.patente).length < 4) return setError(esConductor ? "Falta el nombre del conductor." : "Falta la patente.");
    setGuardando(true);
    const documentos = Object.fromEntries(Object.entries(docs).map(([k, d]) => [k, { vence: d.vence || "", emision: d.emision || "", clase: d.clase || "", archivo: d.nuevo || undefined, quitar_archivo: !!d.quitar_archivo }]));
    const datos = esConductor
      ? { nombre: f.nombre, rut: f.rut, empresa: f.empresa, notas: f.notas, activo: f.activo, documentos }
      : { tipo: rol, patente: f.patente, subtipo: f.subtipo, empresa: f.empresa, marca: f.marca, modelo: f.modelo, notas: f.notas, activo: f.activo, documentos };
    try {
      await flota("guardar", { entidad: esConductor ? "conductor" : "vehiculo", id: item?.id, datos });
      toast({ title: `${ROL[rol]} guardado`, description: esConductor ? f.nombre : normPatente(f.patente) });
      qc.invalidateQueries({ queryKey: ["flota"] });
      onClose();
    } catch (e) {
      setError(e?.response?.data?.error || e.message);
    }
    setGuardando(false);
  };

  const campo = (k, l, extra = {}) => (
    <label className="flex flex-col gap-1 text-xs text-[#4b5b70]">{l}
      <input value={f[k]} onChange={(e) => set(k, e.target.value)} className={IN + (k === "patente" || k === "rut" ? " uppercase" : "")} {...extra} />
    </label>
  );

  return (
    <div className="flex flex-col gap-3 max-w-3xl">
      <button onClick={onClose} className="self-start inline-flex items-center gap-1.5 text-sm text-[#2a64b8] hover:underline"><ArrowLeft className="w-4 h-4" /> Volver a la base</button>
      <h2 className="font-heading text-2xl text-[#16386a]">{item ? `${ROL[rol]} ${esConductor ? item.nombre : item.patente}` : `Nuevo ${ROL[rol].toLowerCase()}`}</h2>
      <p className="text-xs text-[#6b7778] -mt-2">Sube cada documento y el sistema propone la fecha de vencimiento. Revísala antes de guardar.</p>

      <section className="rounded-xl bg-white border border-[#dde5e4] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {esConductor ? <>{campo("nombre", "Nombre completo")}{campo("rut", "N° de cédula (RUT)", { placeholder: "12.345.678-9" })}</> : <>
          {campo("patente", "Patente")}
          {rol === "acoplado" && (
            <label className="flex flex-col gap-1 text-xs text-[#4b5b70]">Tipo de acoplado
              <select value={f.subtipo} onChange={(e) => set("subtipo", e.target.value)} className={IN}>
                <option value="">Sin indicar</option><option value="rampla">Rampla</option><option value="batea">Batea</option>
              </select>
            </label>
          )}
          {campo("marca", "Marca (opcional)")}{campo("modelo", "Modelo (opcional)")}
        </>}
        {campo("empresa", "Empresa de transporte")}
        <label className="flex flex-col gap-1 text-xs text-[#4b5b70] sm:col-span-2">Notas (opcional)
          <textarea value={f.notas} onChange={(e) => set("notas", e.target.value)} rows={2} className="rounded-md border border-[#cdd4d4] bg-white px-3 py-2 text-sm" />
        </label>
        {item && (
          <label className="flex items-center gap-2 text-sm text-[#4b5b70] sm:col-span-2">
            <input type="checkbox" checked={f.activo} onChange={(e) => set("activo", e.target.checked)} className="w-4 h-4" />
            Activo (aparece al llenar el checklist)
          </label>
        )}
      </section>

      <section className="rounded-xl bg-white border border-[#dde5e4] px-4 py-1 divide-y divide-[#eef1f1]">
        {claves.map(([k, l]) => (
          <DocCampo key={k} clave={k} titulo={l} doc={docs[k]} onChange={(v) => setDocs((p) => ({ ...p, [k]: v }))} onLectura={alLeer}
            entidad={esConductor ? "conductor" : "vehiculo"} id={item?.id} />
        ))}
      </section>
      {esConductor && <p className="text-xs text-[#6b7778] px-1">Los archivos de licencia, cédula y antecedentes solo los ve la Jefatura. Quien llena el checklist ve el nombre, el RUT, la clase de licencia y las fechas.</p>}

      {error && <p className="text-sm text-[#9b2c1f] bg-[#fbeceb] rounded-md px-3 py-2">{error}</p>}
      <button onClick={guardar} disabled={guardando} className="min-h-[48px] rounded-md bg-[#16386a] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60">
        {guardando ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Guardar
      </button>
    </div>
  );
}
