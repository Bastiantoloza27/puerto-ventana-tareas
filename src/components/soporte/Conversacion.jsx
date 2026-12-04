import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { horaMensaje } from "@/lib/soporte";

// Hilo de mensajes con su cuadro de escritura.
export default function Conversacion({ user, mensajes, onEnviar, titulo, subtitulo, vacio, bloqueado }) {
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const fin = useRef(null);

  useEffect(() => { fin.current?.scrollIntoView({ block: "end" }); }, [mensajes.length]);

  const enviar = async (e) => {
    e.preventDefault();
    const t = texto.trim();
    if (!t || enviando) return;
    setEnviando(true);
    try { await onEnviar(t); setTexto(""); } finally { setEnviando(false); }
  };

  return (
    <div className="rounded-xl border border-[#dde5e4] bg-white flex flex-col h-[520px] overflow-hidden">
      <div className="px-4 py-3 border-b border-[#e3e9f1] bg-[#f7f9fc]">
        <div className="text-sm font-semibold text-[#16386a]">{titulo}</div>
        {subtitulo && <div className="text-xs text-[#6b7778] mt-0.5">{subtitulo}</div>}
      </div>
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 bg-[#f7f9fc]">
        {!mensajes.length && <div className="m-auto text-center text-sm text-[#6b7778] max-w-xs leading-relaxed">{vacio}</div>}
        {mensajes.map((m) => {
          const mio = m.autor_email === user?.email;
          return (
            <div key={m.id} className={"max-w-[86%] flex flex-col gap-1 " + (mio ? "self-end items-end" : "self-start items-start")}>
              <div className={"rounded-2xl px-3.5 py-2 text-sm leading-relaxed whitespace-pre-wrap " + (mio ? "bg-[#16386a] text-white rounded-br-md" : "bg-white border border-[#dde5e4] text-[#1c2526] rounded-bl-md")}>{m.texto}</div>
              <div className="font-mono text-[10px] text-[#8a97a8] px-1">{mio ? "Tú" : m.autor || "Jefatura"} · {horaMensaje(m.fecha)}</div>
            </div>
          );
        })}
        <div ref={fin} />
      </div>
      {bloqueado ? (
        <div className="border-t border-[#e3e9f1] p-3 text-xs text-[#6b7778] text-center">Elige un asesor para escribirle.</div>
      ) : (
        <form onSubmit={enviar} className="border-t border-[#e3e9f1] p-3 flex items-end gap-2 bg-white">
          <textarea
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            rows={2}
            placeholder="Escribe tu mensaje…"
            className="flex-1 resize-none rounded-lg border border-[#d6dfeb] px-3 py-2 text-sm min-h-[44px] max-h-32 focus:outline-none focus:ring-2 focus:ring-[#2a64b8]/30"
          />
          <button type="submit" disabled={!texto.trim() || enviando} className="h-11 px-4 rounded-lg bg-[#16386a] text-white text-sm font-medium inline-flex items-center gap-2 disabled:opacity-40">
            <Send className="w-4 h-4" /> Enviar
          </button>
        </form>
      )}
    </div>
  );
}