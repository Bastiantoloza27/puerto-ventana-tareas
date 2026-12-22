import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { attempt } from "@/lib/safe";
import { toast } from "@/components/ui/use-toast";
import { cheq, nuevoChequeo, faltantes, resumen, fechaCorta } from "@/lib/chequeo";
import { inp } from "@/lib/coord";
import CheqDatos from "@/components/cheq/CheqDatos";
import CheqItem from "@/components/cheq/CheqItem";
import CheqResumen from "@/components/cheq/CheqResumen";
import CheqEvidencias from "@/components/cheq/CheqEvidencias";
import CheqBarra from "@/components/cheq/CheqBarra";

// Registro de un chequeo: encabezado, materiales por ubicación, evidencias y cierre.
export default function CheqEditor({ id, unidad, onClose }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [f, setF] = useState(id ? null : nuevoChequeo(user, unidad));
  const [recId, setRecId] = useState(id);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState("");
  useEffect(() => {
    if (id) attempt(() => cheq("obtener", { id }), null, "No se pudo abrir el chequeo").then((r) => (r ? setF(r.item) : onClose()));
  }, [id]);
  if (!f) return <div className="py-24 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-[#2a64b8]" /></div>;

  const mio = !f.inspector_email || f.inspector_email === String(user?.email || "").toLowerCase() || user?.role === "admin";
  const editable = f.estado === "borrador" && mio;
  const set = (patch) => { setF((p) => ({ ...p, ...patch })); setDirty(true); };
  const setItem = (idx, patch) => set({ items: f.items.map((x, j) => (j === idx ? { ...x, ...patch } : x)) });
  const listo = (r) => { if (!r) return; setF(r.item); setRecId(r.item.id); setDirty(false); qc.invalidateQueries({ queryKey: ["cheq"] }); };

  const guardar = async (finalizar) => {
    if (finalizar) {
      const falta = faltantes(f);
      if (falta.length) return toast({ variant: "destructive", title: "Faltan datos para finalizar", description: falta.join(" · ") });
      if (!confirm("Al finalizar, el chequeo ya no se podrá editar. ¿Continuar?")) return;
    }
    setBusy(finalizar ? "fin" : "save");
    listo(await attempt(() => cheq("guardar", { id: recId, datos: f, finalizar }), finalizar ? "Chequeo finalizado" : "Borrador guardado"));
    setBusy("");
  };
  const eliminar = async () => {
    if (!confirm("¿Eliminar este borrador?")) return;
    if (await attempt(() => cheq("eliminar", { id: recId }), "Borrador eliminado")) { qc.invalidateQueries({ queryKey: ["cheq"] }); onClose(); }
  };
  const salir = () => (!dirty || confirm("Hay cambios sin guardar. ¿Salir de todas formas?")) && onClose();

  const grupos = f.items.reduce((out, it, idx) => {
    const g = out.find((x) => x.ubicacion === it.ubicacion);
    if (g) g.items.push({ it, idx });
    else out.push({ ubicacion: it.ubicacion, items: [{ it, idx }] });
    return out;
  }, []);

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-300">
      <div className="flex items-center gap-3 flex-wrap">
        <button onClick={salir} className="inline-flex items-center gap-1.5 text-sm text-[#2a64b8] hover:text-[#16386a] min-h-[40px]"><ArrowLeft className="w-4 h-4" /> Volver</button>
        <div className="ml-auto flex items-center gap-2 text-xs text-[#4b5b70]">
          {f.folio && <span className="font-mono">{f.folio}</span>}
          <span className={"px-2 py-1 rounded-full font-medium " + (f.estado === "finalizada" ? "bg-[#e3f4ea] text-[#1f6b40]" : "bg-[#f6ecd0] text-[#6d5310]")}>{f.estado === "finalizada" ? "Finalizado" : "Borrador"}</span>
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-xl md:text-2xl text-[#16386a]">{f.unidad}</h2>
        <p className="text-xs text-[#6b7778]">{f.inspector ? `Registrado por ${f.inspector} · ` : ""}{fechaCorta(f.fecha)}{f.hora ? " " + f.hora : ""}</p>
      </div>

      <div className="rounded-xl bg-white border border-[#dde5e4] p-4 md:p-5 flex flex-col gap-3">
        <h3 className="font-heading text-[19px] text-[#16386a]">Datos del chequeo</h3>
        <CheqDatos f={f} set={set} editable={editable} />
      </div>

      <div className="rounded-xl bg-white border border-[#dde5e4] p-4 md:p-5 flex flex-col gap-3">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <h3 className="font-heading text-[19px] text-[#16386a]">Resumen</h3>
          <CheqResumen r={resumen(f.items)} />
        </div>
      </div>

      {grupos.map((g) => (
        <section key={g.ubicacion} className="rounded-xl bg-white border border-[#dde5e4] p-4 md:p-5 flex flex-col gap-2.5">
          <h3 className="font-heading text-[19px] text-[#16386a]">{g.ubicacion}</h3>
          {g.items.map(({ it, idx }) => <CheqItem key={it.material + idx} item={it} index={idx + 1} onChange={(patch) => setItem(idx, patch)} editable={editable} permiteNa={!!f.permite_na} />)}
        </section>
      ))}

      <section className="rounded-xl bg-white border border-[#dde5e4] p-4 md:p-5 flex flex-col gap-3">
        <h3 className="font-heading text-[19px] text-[#16386a]">Evidencia fotográfica</h3>
        <CheqEvidencias items={f.evidencias || []} onChange={(evidencias) => set({ evidencias })} editable={editable} recId={recId} />
      </section>

      <section className="rounded-xl bg-white border border-[#dde5e4] p-4 md:p-5 flex flex-col gap-3">
        <h3 className="font-heading text-[19px] text-[#16386a]">Observaciones generales</h3>
        {editable ? (
          <textarea rows={3} value={f.observaciones || ""} onChange={(e) => set({ observaciones: e.target.value })} placeholder="Observaciones generales del chequeo" className={inp + " text-base md:text-sm resize-y"} />
        ) : <div className="rounded-md bg-[#f5f8fc] border border-[#e3e9f1] px-3 py-2.5 text-sm whitespace-pre-wrap">{f.observaciones || "—"}</div>}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[["firma_responsable", "Firma responsable"], ["visto_bueno", "V°B° Oficial"]].map(([k, l]) => (
            <label key={k} className="flex flex-col gap-1.5">
              <span className="text-[13px] font-medium text-[#3c4849]">{l}</span>
              {editable ? (
                <input value={f[k] || ""} onChange={(e) => set({ [k]: e.target.value })} className={inp + " min-h-[46px] text-base md:text-sm"} />
              ) : <div className="min-h-[42px] rounded-md bg-[#f5f8fc] border border-[#e3e9f1] px-3 py-2.5 text-sm">{f[k] || "—"}</div>}
            </label>
          ))}
        </div>
      </section>

      <CheqBarra f={f} recId={recId} editable={editable} dirty={dirty} busy={busy} onGuardar={guardar} onEliminar={eliminar} />
    </div>
  );
}