import { useState } from "react";
import { Plus } from "lucide-react";
import { TIPOS } from "@/lib/derrames";
import DerrForm from "@/components/derr/DerrForm";
import DerrDetalle from "@/components/derr/DerrDetalle";
import DerrHistorial from "@/components/derr/DerrHistorial";

// Control de derrames y emergencia: 4 fichas de inspección y el inventario, cada uno con su historial.
export default function DerrPanel({ supervisor }) {
  const [sub, setSub] = useState(TIPOS[0][0]);
  const [nuevo, setNuevo] = useState(false);
  const [detalle, setDetalle] = useState(null);
  if (nuevo) return <DerrForm tipo={sub} onClose={() => setNuevo(false)} />;
  if (detalle) return <DerrDetalle r={detalle} onClose={() => setDetalle(null)} />;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-1 p-1 rounded-lg bg-white border border-[#dde5e4] overflow-x-auto">
        {TIPOS.map(([v, l]) => (
          <button key={v} onClick={() => setSub(v)} className={"min-h-[40px] px-3.5 rounded-md text-sm font-medium whitespace-nowrap " + (sub === v ? "bg-[#2a64b8] text-white" : "text-[#4b5b70] hover:text-[#16386a]")}>{l}</button>
        ))}
      </div>
      <button onClick={() => setNuevo(true)} className="self-start min-h-[48px] px-5 rounded-md bg-[#16386a] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#0f2340] transition-colors">
        <Plus className="w-4 h-4" /> {sub === "inventario" ? "Nuevo inventario" : "Nueva ficha de inspección"}
      </button>
      <DerrHistorial key={sub} tipo={sub} supervisor={supervisor} onOpen={setDetalle} />
    </div>
  );
}