import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { attempt } from "@/lib/safe";
import { toast } from "@/components/ui/use-toast";
import { fis, vacia, faltantes, fechaCorta } from "@/lib/fiscalizacion";
import FiscForm from "@/components/fisc/FiscForm";
import FiscBarra from "@/components/fisc/FiscBarra";

// Crear, retomar o consultar una fiscalización.
export default function FiscEditor({ id, onClose }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [f, setF] = useState(id ? null : vacia(user));
  const [recId, setRecId] = useState(id);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState("");
  useEffect(() => {
    if (id) attempt(() => fis("obtener", { id }), null, "No se pudo abrir la fiscalización").then((r) => (r ? setF(r.item) : onClose()));
  }, [id]);
  if (!f) return <div className="py-24 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-[#2a64b8]" /></div>;

  const mio = !f.fiscalizador_email || f.fiscalizador_email === String(user?.email || "").toLowerCase() || user?.role === "admin";
  const editable = f.estado === "borrador" && mio;
  const set = (patch) => { setF((p) => ({ ...p, ...patch })); setDirty(true); };
  const listo = (r) => { if (!r) return; setF(r.item); setRecId(r.item.id); setDirty(false); qc.invalidateQueries({ queryKey: ["fisc"] }); };

  const guardar = async (finalizar) => {
    if (finalizar) {
      const falta = faltantes(f);
      if (falta.length) return toast({ variant: "destructive", title: "Faltan datos para finalizar", description: falta.join(" · ") });
      if (!confirm("Al finalizar, la fiscalización ya no se podrá editar. ¿Continuar?")) return;
    }
    setBusy(finalizar ? "fin" : "save");
    listo(await attempt(() => fis("guardar", { id: recId, datos: f, finalizar }), finalizar ? "Fiscalización finalizada" : "Borrador guardado"));
    setBusy("");
  };
  const seguir = async (a) => listo(await attempt(() => fis("seguimiento", { id: recId, accion_id: a.id, estado: a.estado === "cumplida" ? "pendiente" : "cumplida" }), "Seguimiento registrado"));
  const eliminar = async () => {
    if (!confirm("¿Eliminar este borrador?")) return;
    if (await attempt(() => fis("eliminar", { id: recId }), "Borrador eliminado")) { qc.invalidateQueries({ queryKey: ["fisc"] }); onClose(); }
  };
  const salir = () => (!dirty || confirm("Hay cambios sin guardar. ¿Salir de todas formas?")) && onClose();

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-300">
      <div className="flex items-center gap-3 flex-wrap">
        <button onClick={salir} className="inline-flex items-center gap-1.5 text-sm text-[#2a64b8] hover:text-[#16386a] min-h-[40px]"><ArrowLeft className="w-4 h-4" /> Volver</button>
        <div className="ml-auto flex items-center gap-2 text-xs text-[#4b5b70]">
          {f.folio && <span className="font-mono">{f.folio}</span>}
          <span className={"px-2 py-1 rounded-full font-medium " + (f.estado === "finalizada" ? "bg-[#e3f4ea] text-[#1f6b40]" : "bg-[#f6ecd0] text-[#6d5310]")}>{f.estado === "finalizada" ? "Finalizada" : "Borrador"}</span>
        </div>
      </div>
      {f.fiscalizador && <p className="text-xs text-[#6b7778] -mt-2">Registrada por {f.fiscalizador} · {fechaCorta(f.fecha)}</p>}
      <FiscForm f={f} set={set} editable={editable} recId={recId} onSeguir={f.estado === "finalizada" ? seguir : null} />
      <FiscBarra f={f} recId={recId} editable={editable} dirty={dirty} busy={busy} onGuardar={guardar} onEliminar={eliminar} />
    </div>
  );
}