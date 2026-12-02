import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Lock } from "lucide-react";
import { card } from "@/lib/apr";
import { inv } from "@/lib/investigacion";
import InvCabecera from "@/components/investigacion/InvCabecera";
import InvNav from "@/components/investigacion/InvNav";
import SecAntecedentes from "@/components/investigacion/SecAntecedentes";
import SecObservacion from "@/components/investigacion/SecObservacion";
import SecEquipo from "@/components/investigacion/SecEquipo";
import SecDeclaraciones from "@/components/investigacion/SecDeclaraciones";
import SecRecoleccion from "@/components/investigacion/SecRecoleccion";
import SecHistorial from "@/components/investigacion/SecHistorial";

const EDITABLES = { antecedentes: SecAntecedentes, observacion: SecObservacion, equipo: SecEquipo, declaraciones: SecDeclaraciones, recoleccion: SecRecoleccion };

// Expediente de investigación de un incidente. El servidor decide si se puede abrir.
export default function Investigacion() {
  const id = new URLSearchParams(window.location.search).get("id");
  const [sec, setSec] = useState("antecedentes");
  const q = useQuery({ queryKey: ["investigacion", id], queryFn: () => inv("obtener", { id }), enabled: !!id, retry: false, refetchOnWindowFocus: false });
  if (!id) return <Navigate to="/coordinacion" replace />;
  if (q.isLoading) return <div className="py-24 grid place-items-center"><div className="w-7 h-7 border-[3px] border-[#cdd4d4] border-t-[#2a64b8] rounded-full animate-spin" /></div>;
  if (q.error) {
    return (
      <div className={card + " p-8 max-w-xl flex flex-col items-center text-center gap-3"}>
        <span className="w-11 h-11 rounded-full bg-[#eef1f1] grid place-items-center"><Lock className="w-5 h-5 text-[#5b6b80]" /></span>
        <div className="font-medium">{q.error.response?.data?.error || "No se pudo abrir el expediente"}</div>
        <Link to="/coordinacion" className="text-sm text-[#2a64b8] font-medium">Volver a Coordinación</Link>
      </div>
    );
  }
  const d = q.data;
  const refresh = () => q.refetch();
  return (
    <div className="flex flex-col gap-4">
      <InvCabecera d={d} />
      <div className="grid lg:grid-cols-[260px_1fr] gap-4 items-start">
        <InvNav e={d.expediente} sec={sec} setSec={setSec} />
        <div className={card + " p-5 md:p-6 min-w-0"}>
          {/* Las secciones quedan montadas para no perder lo escrito al cambiar de sección. */}
          {Object.entries(EDITABLES).map(([k, Seccion]) => (
            <div key={k} className={sec === k ? "" : "hidden"}><Seccion d={d} refresh={refresh} /></div>
          ))}
          {sec === "historial" && <SecHistorial items={d.historial} />}
        </div>
      </div>
    </div>
  );
}