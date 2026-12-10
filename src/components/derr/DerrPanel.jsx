import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { TIPOS } from "@/lib/derrames";
import DerrForm from "@/components/derr/DerrForm";
import DerrDetalle from "@/components/derr/DerrDetalle";
import DerrHistorial from "@/components/derr/DerrHistorial";

// Control de derrames y emergencia: 4 fichas de inspección y el inventario, cada uno con su historial.
export default function DerrPanel({ supervisor, onFoco }) {
  const [sub, setSub] = useState(TIPOS[0][0]);
  const [nuevo, setNuevo] = useState(false);
  const [detalle, setDetalle] = useState(null);
  const foco = nuevo || !!detalle;
  // Al abrir una ficha se oculta la cabecera del módulo para dar todo el espacio al formulario (clave en móvil).
  useEffect(() => { onFoco?.(foco); window.scrollTo({ top: 0 }); }, [foco]);
  useEffect(() => () => onFoco?.(false), []);
  if (nuevo) return <DerrForm tipo={sub} onClose={() => setNuevo(false)} />;
  if (detalle) return <DerrDetalle r={detalle} onClose={() => setDetalle(null)} />;
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 md:flex gap-1 p-1 rounded-lg bg-white border border-[#dde5e4] md:self-start">
        {TIPOS.map(([v, l], i) => (
          <button key={v} onClick={() => setSub(v)} className={"min-h-[44px] md:min-h-[40px] px-2.5 md:px-3.5 rounded-md text-[13px] md:text-sm font-medium leading-tight md:whitespace-nowrap " + (i === TIPOS.length - 1 ? "col-span-2 " : "") + (sub === v ? "bg-[#2a64b8] text-white" : "text-[#4b5b70] hover:text-[#16386a]")}>{l}</button>
        ))}
      </div>
      <button onClick={() => setNuevo(true)} className="w-full sm:w-auto sm:self-start min-h-[50px] sm:min-h-[48px] px-5 rounded-md bg-[#16386a] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#0f2340] transition-colors">
        <Plus className="w-4 h-4" /> {sub === "inventario" ? "Nuevo inventario" : "Nueva ficha de inspección"}
      </button>
      <DerrHistorial key={sub} tipo={sub} supervisor={supervisor} onOpen={setDetalle} />
    </div>
  );
}