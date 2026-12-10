import { useState } from "react";
import { ArrowLeft, Loader2, Send, Clock } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { card } from "@/lib/apr";
import { attempt } from "@/lib/safe";
import { hal, SECTORES, inp, lbl, MIN_FOTOS } from "@/lib/hallazgos";
import HalFotos from "@/components/hal/HalFotos";
import HalDuplicados from "@/components/hal/HalDuplicados";

const Campo = ({ t, children }) => <label className="flex flex-col gap-1.5"><span className={lbl}>{t}</span>{children}</label>;

// Registro rápido en terreno: reportante, fecha y hora las pone el sistema.
export default function HalForm({ onClose, onCreado }) {
  const { user } = useAuth();
  const [d, setD] = useState({ sector: "", lugar: "", descripcion: "", responsable: "", plazo: "" });
  const [fotos, setFotos] = useState([]);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setD((p) => ({ ...p, [k]: e.target.value }));
  const listo = d.sector && d.lugar.trim() && d.descripcion.trim() && fotos.length >= MIN_FOTOS;
  const enviar = async (e) => {
    e.preventDefault();
    setBusy(true);
    const r = await attempt(() => hal("crear", { datos: { ...d, fotos } }), "Hallazgo registrado y ficha enviada por correo");
    setBusy(false);
    if (r?.id) onCreado(r.id);
  };
  return (
    <form onSubmit={enviar} className="flex flex-col gap-4 max-w-2xl w-full mx-auto animate-in fade-in slide-in-from-bottom-2 duration-300">
      <button type="button" onClick={onClose} className="self-start inline-flex items-center gap-1.5 text-sm text-[#2a64b8] font-medium min-h-[40px]"><ArrowLeft className="w-4 h-4" /> Volver</button>
      <div>
        <div className={lbl}>Nuevo reporte</div>
        <h2 className="font-heading text-[28px] text-[#0f2340] mt-1">Condición en terreno</h2>
        <div className="text-sm text-[#5b6b80] mt-1 inline-flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {user?.full_name || user?.email} · fecha y hora se registran al enviar</div>
      </div>
      <div className={card + " p-4 md:p-5 flex flex-col gap-4"}>
        <Campo t="Sector / área"><select value={d.sector} onChange={set("sector")} className={inp}><option value="">Selecciona…</option>{SECTORES.map((s) => <option key={s}>{s}</option>)}</select></Campo>
        <HalDuplicados sector={d.sector} onOpen={onCreado} />
        <Campo t="Lugar específico"><input value={d.lugar} onChange={set("lugar")} placeholder="Ej. Correa 4, acceso norte" className={inp} /></Campo>
        <Campo t="Descripción del hallazgo"><textarea value={d.descripcion} onChange={set("descripcion")} rows={4} placeholder="Qué se observó y por qué es un riesgo" className={inp + " py-2.5 min-h-[110px]"} /></Campo>
      </div>
      <div className={card + " p-4 md:p-5 flex flex-col gap-3"}><span className={lbl}>Fotografías</span><HalFotos fotos={fotos} setFotos={setFotos} /></div>
      <div className={card + " p-4 md:p-5 grid sm:grid-cols-2 gap-4"}>
        <Campo t="Responsable (opcional)"><input value={d.responsable} onChange={set("responsable")} placeholder="Quién debe solucionarlo" className={inp} /></Campo>
        <Campo t="Plazo (opcional)"><input type="date" value={d.plazo} onChange={set("plazo")} className={inp} /></Campo>
      </div>
      <button disabled={!listo || busy} className="sticky bottom-20 md:bottom-4 min-h-[54px] rounded-lg bg-[#0f2340] text-white font-semibold inline-flex items-center justify-center gap-2 shadow-lg disabled:opacity-40 hover:bg-[#16386a] transition-colors">
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Enviar reporte
      </button>
    </form>
  );
}