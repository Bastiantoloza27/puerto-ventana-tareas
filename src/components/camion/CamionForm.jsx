import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2, Send } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { toast } from "@/components/ui/use-toast";
import { camion, nuevoCamion, faltanCamion, SECCIONES } from "@/lib/camiones";
import DatosCamion from "@/components/camion/DatosCamion";
import DocsCamion from "@/components/camion/DocsCamion";
import SiNoGrupo from "@/components/camion/SiNoGrupo";
import CierreCamion from "@/components/camion/CierreCamion";
import useCamposBase from "@/components/camion/useCamposBase";
import AlertaPorteo from "@/components/camion/AlertaPorteo";

// Checklist R-001-PEM: se completa a demanda al inicio de cada faena de porteo y envía copia al área.
export default function CamionForm({ onClose }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [f, setF] = useState(nuevoCamion);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const baseP = useCamposBase(f, setF);
  const ahora = new Date().toLocaleString("es-CL", { timeZone: "America/Santiago", dateStyle: "short", timeStyle: "short" });

  const enviar = async () => {
    const falta = faltanCamion(f);
    if (falta.length) return setError("Faltan datos: " + falta.join(", "));
    setEnviando(true); setError("");
    const r = await camion("registrar", { datos: f }).catch((e) => ({ error: e?.response?.data?.error || e.message }));
    setEnviando(false);
    if (r?.error) return setError(r.error);
    toast({ title: `Checklist ${r.item.folio} registrado`, description: "Se envió copia con el PDF a Prevención de Riesgos." });
    qc.invalidateQueries({ queryKey: ["camiones"] });
    onClose();
  };

  return (
    <div className="flex flex-col gap-3 max-w-3xl">
      <button onClick={onClose} className="self-start inline-flex items-center gap-1.5 text-sm text-[#2a64b8] hover:underline"><ArrowLeft className="w-4 h-4" /> Volver</button>
      <div>
        <div className="font-mono text-[11px] tracking-[.1em] text-[#6b7778]">R-001-PEM · VERSIÓN 01</div>
        <h2 className="font-heading text-2xl text-[#16386a]">Checklist de camiones · Porteo</h2>
      </div>
      <DatosCamion f={f} set={set} ahora={ahora} inspector={user?.full_name || user?.email} especiales={baseP.campos} />
      <AlertaPorteo f={f} reg={baseP.reg} cargada={baseP.cargada && !baseP.vacia} />
      <DocsCamion documentos={f.documentos} onChange={(v) => set("documentos", v)} />
      {SECCIONES.map(([s]) => <SiNoGrupo key={s} titulo={s} respuestas={f.respuestas} onChange={(v) => set("respuestas", v)} />)}
      <CierreCamion f={f} set={set} />
      {error && <p className="text-sm text-[#9b2c1f] bg-[#fbeceb] rounded-md px-3 py-2">{error}</p>}
      <button onClick={enviar} disabled={enviando} className="min-h-[48px] rounded-md bg-[#16386a] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60">
        {enviando ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Registrar y enviar copia
      </button>
    </div>
  );
}