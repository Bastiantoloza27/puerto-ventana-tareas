import { useEffect, useRef, useState } from "react";
import { ChevronDown, Download, Eye, History, Loader2, Pencil, Truck } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/AuthContext";
import { toast } from "@/components/ui/use-toast";
import { esHallazgo, descargarPdfCamion } from "@/lib/camiones";
import CamionVistaPrevia from "@/components/camion/CamionVistaPrevia";
import EvidenciaConductor from "@/components/camion/EvidenciaConductor";
import CamionEditar from "@/components/camion/CamionEditar";
import { edicion, puedeEditar } from "@/lib/camionEdicion";

// Un checklist registrado, con sus hallazgos desplegables y su PDF.
// destacado: viene del enlace del correo; se abre desplegado y se marca.
export default function CamionCard({ c, destacado = false }) {
  const [ver, setVer] = useState(destacado);
  const [bajando, setBajando] = useState(false);
  const [previa, setPrevia] = useState(false);
  const [editar, setEditar] = useState(false);
  const [verCambios, setVerCambios] = useState(false);
  const { user } = useAuth();
  const editable = puedeEditar(c, user);
  const hist = useQuery({ queryKey: ["camiones", "ediciones", c.id], queryFn: () => edicion("historial", { id: c.id }), enabled: ver, staleTime: 30000 });
  const ediciones = hist.data?.items || [];
  const ref = useRef(null);
  useEffect(() => { if (destacado) ref.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }, [destacado]);
  const hall = (c.respuestas || []).filter(esHallazgo);
  const na = (c.respuestas || []).filter((r) => r.valor === "na");
  const vencidos = (c.documentos || []).filter((d) => d.estado === "vencido");
  const ok = c.resultado === "aprobado";
  const pdf = async () => {
    setBajando(true);
    try { await descargarPdfCamion(c.id); }
    catch (e) { toast({ title: "No se pudo descargar el PDF", description: e?.response?.data?.error || e.message, variant: "destructive" }); }
    setBajando(false);
  };
  return (
    <div ref={ref} className={"rounded-xl bg-white border scroll-mt-4 " + (destacado ? "border-[#2a64b8] ring-2 ring-[#2a64b8]/25" : "border-[#dde5e4]")}>
      <button onClick={() => setVer(!ver)} className="w-full text-left p-3.5 flex items-center gap-3">
        <Truck className="w-5 h-5 text-[#2a64b8] flex-none" />
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-[#16386a]">{c.patente_camion}{c.patente_rampla ? ` · ${c.patente_rampla}` : ""} <span className="font-normal text-[#6b7778]">· {c.empresa}</span></div>
          <div className="text-xs text-[#6b7778] truncate">{c.folio} · {c.fecha} {c.hora} · {c.buque} · {c.conductor} · {c.inspector}</div>
        </div>
        <span className={"text-xs font-medium px-2 py-1 rounded-md " + (ok ? "bg-[#e3f4ea] text-[#1f6b40]" : "bg-[#fbeceb] text-[#9b2c1f]")}>{ok ? "Aprobado" : "Rechazado"}</span>
        <ChevronDown className={"w-4 h-4 text-[#6b7778] transition-transform " + (ver ? "rotate-180" : "")} />
      </button>
      {ver && (
        <div className="border-t border-[#eef1f1] px-4 py-3 text-sm flex flex-col gap-1.5">
          <div className="text-xs text-[#6b7778]">{c.origen} a {c.destino}</div>
          {!hall.length && !vencidos.length && <div className="text-[#1f6b40]">Sin hallazgos.</div>}
          {hall.map((r) => <div key={r.seccion + r.item} className="text-[#9b2c1f]">{r.seccion}: {r.item} ({r.valor === "si" ? "Sí" : "No"})</div>)}
          {vencidos.map((d) => <div key={d.item} className="text-[#9b2c1f]">Documento vencido: {d.item}</div>)}
          {na.length > 0 && <div className="text-xs text-[#6b7778]">No aplica: {na.map((r) => r.item).join(", ")}</div>}
          {c.observaciones && <div className="text-[#4b5b70] whitespace-pre-wrap mt-1">{c.observaciones}</div>}
          <EvidenciaConductor checklistId={c.id} />
          {ediciones.length > 0 && (
            <div className="mt-1 rounded-md bg-[#f5f8fc] border border-[#dde5e4] px-3 py-2 text-xs text-[#4b5b70]">
              <button onClick={() => setVerCambios(!verCambios)} className="w-full text-left inline-flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-[#2a64b8] flex-none" />
                <span className="flex-1">Editado {ediciones.length === 1 ? "1 vez" : `${ediciones.length} veces`} · última por {ediciones[0].por}{ediciones[0].jefatura ? " (Jefatura)" : ""} el {ediciones[0].en?.slice(0, 10).split("-").reverse().join("-")} {ediciones[0].en?.slice(11)}</span>
                <ChevronDown className={"w-3.5 h-3.5 transition-transform " + (verCambios ? "rotate-180" : "")} />
              </button>
              {verCambios && ediciones.map((e) => (
                <div key={e.id} className="mt-2 pt-2 border-t border-[#e3e9ef]">
                  <div className="font-medium text-[#16386a]">{e.por}{e.jefatura ? " (Jefatura)" : ""} · {e.en?.slice(0, 10).split("-").reverse().join("-")} {e.en?.slice(11)}</div>
                  <ul className="list-disc pl-4 mt-0.5">{e.cambios.map((x, i) => <li key={i}>{x}</li>)}</ul>
                </div>
              ))}
            </div>
          )}
          <div className="mt-2 flex flex-col sm:flex-row gap-2">
            <button onClick={() => setPrevia(true)} className="min-h-[44px] px-4 rounded-md bg-[#16386a] text-white hover:bg-[#0f2340] text-sm font-medium inline-flex items-center justify-center gap-2">
              <Eye className="w-4 h-4" /> Vista previa
            </button>
            <button onClick={pdf} disabled={bajando} className="min-h-[44px] px-4 rounded-md border border-[#cdd4d4] bg-white text-[#16386a] hover:border-[#2a64b8] text-sm font-medium inline-flex items-center justify-center gap-2 disabled:opacity-60">
              {bajando ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Descargar PDF
            </button>
            {editable && (
              <button onClick={() => setEditar(true)} className="min-h-[44px] px-4 rounded-md border border-[#cdd4d4] bg-white text-[#16386a] hover:border-[#2a64b8] text-sm font-medium inline-flex items-center justify-center gap-2 sm:ml-auto">
                <Pencil className="w-4 h-4" /> Editar
              </button>
            )}
          </div>
        </div>
      )}
      {previa && <CamionVistaPrevia c={c} open={previa} onOpenChange={setPrevia} />}
      {editar && <CamionEditar c={c} open={editar} onOpenChange={setEditar} />}
    </div>
  );
}
