import { Lock } from "lucide-react";
import { FORMATO, OBJETIVO } from "@/lib/fiscalizacion";
import CabeceraModulo from "@/components/apr/CabeceraModulo";
import VistaPrevia from "@/components/apr/VistaPrevia";
import FiscMuestra from "@/components/fisc/FiscMuestra";

// Módulo en construcción: se muestra bloqueado, con una vista previa difuminada.
export default function Fiscalizacion() {
  return (
    <div className="flex flex-col gap-4">
      <CabeceraModulo eyebrow={`${FORMATO.codigo} · VERSIÓN ${FORMATO.version}`} titulo="Fiscalización en terreno" texto={OBJETIVO}>
        <span className="min-h-[48px] px-5 rounded-md bg-white/10 border border-white/20 text-white/80 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-not-allowed select-none">
          <Lock className="w-4 h-4" /> En implementación
        </span>
      </CabeceraModulo>
      <VistaPrevia titulo="Módulo en implementación" texto={`Estamos terminando el registro de fiscalización en terreno del formato ${FORMATO.codigo}. Cuando esté disponible podrás crear fiscalizaciones, adjuntar fotografías de evidencia, hacer seguimiento a las acciones correctivas y descargar el informe en PDF.`}>
        <FiscMuestra />
      </VistaPrevia>
    </div>
  );
}