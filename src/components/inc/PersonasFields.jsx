import { AFECTADOS, ATENCION } from "@/lib/incidentes";
import { inp } from "@/lib/coord";
import Opciones, { Campo } from "@/components/inc/Opciones";

export default function PersonasFields({ f, set }) {
  return (
    <div className="flex flex-col gap-4">
      <Campo label="Personas afectadas">
        <Opciones value={f.afectados_tipo} opciones={AFECTADOS} onPick={(afectados_tipo) => set({ afectados_tipo })} />
      </Campo>
      {f.afectados_tipo === "contratista" && (
        <Campo label="Empresa contratista"><input value={f.empresa || ""} onChange={(e) => set({ empresa: e.target.value })} className={inp} /></Campo>
      )}
      <div className="grid sm:grid-cols-2 gap-3">
        <Campo label="Supervisor a cargo"><input value={f.supervisor || ""} onChange={(e) => set({ supervisor: e.target.value })} className={inp} /></Campo>
        <Campo label="Personal involucrado" hint="nombres"><input value={f.involucrados || ""} onChange={(e) => set({ involucrados: e.target.value })} className={inp} /></Campo>
      </div>
      {f.afectados_tipo && f.afectados_tipo !== "ninguno" && (
        <Campo label="Atención médica">
          <Opciones value={f.atencion_medica} opciones={ATENCION} onPick={(atencion_medica) => set({ atencion_medica })} />
        </Campo>
      )}
    </div>
  );
}