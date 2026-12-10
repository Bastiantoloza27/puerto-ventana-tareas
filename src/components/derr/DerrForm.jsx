import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2, Send } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { toast } from "@/components/ui/use-toast";
import { der, nuevaFicha, faltanDerr, tipoNombre } from "@/lib/derrames";
import DerrFila from "@/components/derr/DerrFila";
import DerrInvFila from "@/components/derr/DerrInvFila";
import DerrFirma from "@/components/derr/DerrFirma";

// Ficha de inspección (Bueno / Regular / Malo) o inventario de control de derrames. Fecha y hora las fija el servidor.
export default function DerrForm({ tipo, onClose }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const inv = tipo === "inventario";
  const [items, setItems] = useState(() => nuevaFicha(tipo));
  const [obs, setObs] = useState("");
  const [nombre, setNombre] = useState(user?.full_name || "");
  const [firmado, setFirmado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const setItem = (i, v) => setItems((p) => p.map((x, j) => (j === i ? v : x)));
  const hoy = new Date().toLocaleString("es-CL", { timeZone: "America/Santiago", dateStyle: "short", timeStyle: "short" });

  const enviar = async () => {
    const falta = faltanDerr(tipo, items, nombre, firmado);
    if (falta.length) return setError("Faltan datos: " + falta.join(", "));
    setEnviando(true); setError("");
    const r = await der("registrar", { tipo, datos: { items, observaciones: obs, firma_nombre: nombre, firmado } }).catch((e) => ({ error: e?.response?.data?.error || e.message }));
    setEnviando(false);
    if (r?.error) return setError(r.error);
    toast({ title: `${r.item.folio} registrado`, description: r.item.correo_enviado ? "Se envió copia a Prevención de Riesgos." : "Quedó guardado, pero la copia por correo no se pudo enviar." });
    qc.invalidateQueries({ queryKey: ["derrames"] });
    onClose();
  };

  const bloques = inv ? [...new Set(items.map((x) => x.bloque))] : [null];
  return (
    <div className="flex flex-col gap-3 max-w-4xl">
      <button onClick={onClose} className="self-start inline-flex items-center gap-1.5 text-sm text-[#2a64b8] hover:underline"><ArrowLeft className="w-4 h-4" /> Volver</button>
      <div>
        <div className="font-mono text-[11px] tracking-[.1em] text-[#6b7778]">SISTEMA DE GESTIÓN PVSA · VERSIÓN 01</div>
        <h2 className="font-heading text-2xl text-[#16386a]">{inv ? "Inventario control de derrames" : `Ficha de inspección · ${tipoNombre(tipo)}`}</h2>
        <p className="text-xs text-[#5b6b80] mt-0.5">{items.filter((x) => x.estado).length} de {items.length} ítems con estado</p>
      </div>
      <section className="rounded-xl bg-white border border-[#dde5e4] p-4 grid sm:grid-cols-3 gap-3 text-sm">
        <div><div className="text-[11px] text-[#5b6b80]">Equipo</div><div className="font-medium text-[#16386a]">{tipoNombre(tipo)}</div></div>
        <div><div className="text-[11px] text-[#5b6b80]">Fecha (la fija el sistema)</div><div className="font-medium">{hoy}</div></div>
        <div><div className="text-[11px] text-[#5b6b80]">Inspector</div><div className="font-medium">{user?.full_name || user?.email}</div></div>
      </section>
      {bloques.map((b) => (
        <section key={b || "f"} className="rounded-xl bg-white border border-[#dde5e4] px-4 py-2">
          {b && <h3 className="font-heading text-lg text-[#16386a] pt-2">{b}</h3>}
          {items.map((it, i) => (b && it.bloque !== b) ? null : inv
            ? <DerrInvFila key={i} n={items.filter((x, j) => j <= i && x.bloque === b).length} it={it} onChange={(v) => setItem(i, v)} />
            : <DerrFila key={i} n={i + 1} it={it} onChange={(v) => setItem(i, v)} />)}
        </section>
      ))}
      <DerrFirma obs={obs} setObs={setObs} nombre={nombre} setNombre={setNombre} firmado={firmado} setFirmado={setFirmado} />
      {error && <p className="text-sm text-[#9b2c1f] bg-[#fbeceb] rounded-md px-3 py-2">{error}</p>}
      <button onClick={enviar} disabled={enviando} className="min-h-[52px] md:min-h-[48px] rounded-md bg-[#16386a] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60">
        {enviando ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Guardar y enviar copia
      </button>
    </div>
  );
}