import { Send, PlayCircle, Loader2 } from "lucide-react";
import { btnP } from "@/lib/coord";
import useAccionInv from "@/hooks/useAccionInv";
import DecisionForm from "@/components/investigacion/DecisionForm";

const Nota = ({ children }) => <div className="text-sm text-[#3c4849] rounded-md bg-[#eef1f1] px-3 py-2">{children}</div>;

// Acción que corresponde según el estado del expediente y el rol de quien lo abre.
export default function CierrePanel({ d, refresh }) {
  const e = d.expediente;
  const { busy, run } = useAccionInv(refresh);
  const etapa = e.estado === "pendiente_validacion" ? "informe" : "cierre";
  const ronda = etapa === "informe" ? e.ronda_informe || 1 : e.ronda_cierre || 1;
  const ya = (rol) => (e.validaciones || []).some((v) => v.etapa === etapa && v.ronda === ronda && v.rol === rol && v.resultado === "aprobado");
  const acciones = e.acciones || [];
  const sinVerificar = acciones.filter((a) => a.estado !== "verificada").length;
  const boton = (accion, label, Icon, ok, disabled) => (
    <button disabled={busy || disabled} onClick={() => run(accion, { id: e.id }, ok)} className={btnP + " self-start"}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Icon className="w-4 h-4" />} {label}</button>
  );
  const decidir = (rol, titulo) => (
    <DecisionForm key={rol} titulo={titulo} busy={busy} aprobar={etapa === "informe" ? "Validar informe" : "Verificar y cerrar"}
      onDecide={(resultado, observaciones) => run(etapa === "informe" ? "validar_informe" : "verificar_cierre", { id: e.id, rol, resultado, observaciones }, resultado === "aprobado" ? "Aprobación registrada" : "Expediente devuelto con observaciones")} />
  );
  const pendientes = () => {
    const q = [];
    if (!ya("cphs")) q.push(d.es_cphs ? decidir("cphs", "Validación del Comité Paritario") : <Nota key="c">Esperando la validación de un integrante del Comité Paritario registrado en el equipo investigador.</Nota>);
    if (d.jefatura_requerida && !ya("jefatura")) q.push(d.es_admin ? decidir("jefatura", "Aprobación adicional de Jefatura") : <Nota key="j">Esperando la aprobación adicional de Jefatura.</Nota>);
    return q;
  };
  if (e.estado === "en_investigacion") return d.es_equipo
    ? <div className="flex flex-col gap-2"><Nota>Al enviar, el relato, el árbol y las causas quedan en solo lectura para el equipo hasta que el Comité Paritario valide o devuelva el informe. Antecedentes, evidencias y declaraciones siguen abiertos hasta el cierre.</Nota>{boton("enviar_validacion", "Enviar informe a validación", Send, "Informe enviado a validación")}</div>
    : <Nota>El equipo investigador está completando el informe.</Nota>;
  if (e.estado === "pendiente_validacion" || e.estado === "pendiente_verificacion") return <div className="flex flex-col gap-2">{pendientes()}</div>;
  if (e.estado === "informe_validado") return d.es_equipo ? boton("iniciar_seguimiento", "Iniciar seguimiento de acciones correctivas", PlayCircle, "Seguimiento iniciado") : <Nota>Informe validado. El equipo iniciará el seguimiento de las acciones.</Nota>;
  if (e.estado === "en_seguimiento") return (
    <div className="flex flex-col gap-2">
      <Nota>{sinVerificar ? `Quedan ${sinVerificar} de ${acciones.length} medidas pendientes o sin verificar. El cierre definitivo no se permite hasta verificarlas todas.` : "Todas las medidas están verificadas."}</Nota>
      {d.es_equipo && boton("solicitar_cierre_final", "Solicitar verificación final", Send, "Verificación final solicitada", sinVerificar > 0)}
    </div>
  );
  return <Nota>Expediente cerrado. Informe validado y todas las medidas correctivas verificadas.</Nota>;
}