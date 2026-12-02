import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ESTADOS_INC, requiereInvestigacion } from "@/lib/incidentes";
import usePerfil from "@/hooks/usePerfil";
import DetalleDatos from "@/components/inc/DetalleDatos";
import Seguimiento from "@/components/inc/Seguimiento";
import GestionPanel from "@/components/inc/GestionPanel";
import AnularReporte from "@/components/inc/AnularReporte";

const Titulo = ({ children }) => <span className="font-mono text-[10.5px] tracking-[.12em] text-[#2a64b8]">{children}</span>;

export default function IncidenteDetalle({ r, gestor, onClose, onSaved }) {
  const { realAdmin } = usePerfil();
  const [est, cls] = ESTADOS_INC[r.estado] || ESTADOS_INC.recibido;
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl flex flex-wrap items-center gap-2.5">
            {r.folio || "Reporte"}
            <span className={"text-xs font-body font-medium px-2.5 py-1 rounded-full " + cls}>{est}</span>
            {r.anulado && <span className="text-xs font-body font-medium px-2.5 py-1 rounded-full bg-[#f6e4e0] text-[#9b3b2e]">Anulado</span>}
          </DialogTitle>
        </DialogHeader>
        <div className="text-xs text-[#6b7778] font-mono break-all">Expediente: {r.id}</div>
        {gestor && requiereInvestigacion(r) && (
          <div className="rounded-lg bg-[#eef1f1] border border-[#d8dfdf] p-3 text-sm text-[#3c4849]">Según el P-011 este incidente debe analizarse e investigarse (CTP, STP o alto potencial). La apertura de la investigación se habilitará en una próxima etapa.</div>
        )}
        <div className="flex flex-col gap-5">
          <section className="flex flex-col gap-3"><Titulo>REPORTE</Titulo><DetalleDatos r={r} /></section>
          {gestor && (
            <section className="flex flex-col gap-3">
              <Titulo>GESTIÓN</Titulo>
              <GestionPanel r={r} onSaved={onSaved} />
              {realAdmin && !r.anulado && <div className="pt-1"><AnularReporte r={r} onSaved={onSaved} /></div>}
            </section>
          )}
          <section className="flex flex-col gap-3"><Titulo>SEGUIMIENTO</Titulo><Seguimiento items={r.seguimiento} /></section>
        </div>
      </DialogContent>
    </Dialog>
  );
}