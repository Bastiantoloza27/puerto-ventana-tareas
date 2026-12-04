import { useState } from "react";
import { FileDown, Sheet, Loader2 } from "lucide-react";
import { btnS } from "@/lib/coord";
import { attempt } from "@/lib/safe";
import { descargarPlanCsv, descargarInformePdf } from "@/lib/invExport";
import Bloque from "@/components/investigacion/Bloque";

// Exportación para registrar en SAFEX: ambos sistemas coexisten hasta la confirmación institucional.
export default function ExportarInv({ d }) {
  const [busy, setBusy] = useState(false);
  const pdf = async () => { setBusy(true); await attempt(() => descargarInformePdf(d), null, "No se pudo generar el informe"); setBusy(false); };
  return (
    <Bloque titulo="Exportar" nota="SAFEX sigue siendo la plataforma de gestión de Puerto Ventanas. Exporta el informe y el plan de acciones para registrarlos allí.">
      <div className="flex flex-wrap gap-2">
        <button disabled={busy} onClick={pdf} className={btnS}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />} Informe de investigación (PDF)</button>
        <button onClick={() => descargarPlanCsv(d)} className={btnS}><Sheet className="w-4 h-4" /> Plan de acciones (Excel)</button>
      </div>
    </Bloque>
  );
}