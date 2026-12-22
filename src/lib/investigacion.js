// Investigación de Incidentes (P-011-SGI v12, formularios R1 y R2 y recolección de información).
import { base44 } from "@/api/base44Client";

export const BLOQUEO = "En implementación";

// Toda lectura y escritura del expediente pasa por el servidor.
export const inv = async (accion, body = {}) => (await base44.functions.invoke("investigacion", { accion, ...body })).data;

// [clave, nombre, formulario de origen]
export const SECCIONES = [
  ["antecedentes", "Antecedentes generales", "R2"],
  ["observacion", "Cuadro de observación", "R2"],
  ["equipo", "Equipo investigador", "R2"],
  ["declaraciones", "Declaraciones", "R1"],
  ["recoleccion", "Recolección de información", "R3"],
  ["relato", "Relato y listado de hechos", "R2"],
  ["arbol", "Árbol de causas", "R2"],
  ["causas", "Causas y medidas de control", "R2"],
  ["seguimiento", "Seguimiento de medidas", "R2"],
  ["cierre", "Validación y cierre", "P-011"],
  ["historial", "Historial de cambios", ""],
];
export const AVANCE = SECCIONES.slice(0, 5).map((s) => s[0]);

export const CPHS = "Comité Paritario (CPHS)";
export const ROLES_EQUIPO = [CPHS, "Prevención de Riesgos", "Jefatura de área", "Otro participante"];

// Flujo formal del expediente: el informe y el cierre definitivo se validan por separado.
export const ESTADOS_EXP = [
  ["en_investigacion", "En investigación"],
  ["pendiente_validacion", "Pendiente de validación"],
  ["informe_validado", "Informe de investigación validado"],
  ["en_seguimiento", "En seguimiento de acciones correctivas"],
  ["pendiente_verificacion", "Pendiente de verificación final"],
  ["cerrado", "Cerrado"],
];
export const estadoExp = (e) => (!e || e === "en_curso" ? "en_investigacion" : e);
export const nombreEstado = (e) => (ESTADOS_EXP.find((x) => x[0] === estadoExp(e)) || ESTADOS_EXP[0])[1];

export const ESTADOS_ACC = {
  pendiente: ["Pendiente", "bg-[#fbf3dc] text-[#7a5d0e]"],
  en_ejecucion: ["En ejecución", "bg-[#dbe7f7] text-[#16386a]"],
  cierre_solicitado: ["Cierre solicitado", "bg-[#e7e2f3] text-[#46386e]"],
  verificada: ["Verificada", "bg-[#e3f4ea] text-[#1f6b40]"],
};
const hoy = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Santiago" });
export const vencida = (a) => ["pendiente", "en_ejecucion"].includes(a.estado || "pendiente") && !!a.plazo && a.plazo < hoy();

// Matriz de factores de causas (Anexo 3 del P-011-SGI v12), cargada tal cual desde el procedimiento.
export const MATRIZ_URL = "https://base44.app/api/apps/6acfba2bbe6123d4e500ba2b/files/mp/public/6acfba2bbe6123d4e500ba2b/e3f6895e902e1e8ced1db06a3b38a5c3_matriz-causas-p011.json";
export const fechaCl = (iso) => (iso ? new Date(iso).toLocaleString("es-CL", { timeZone: "America/Santiago", dateStyle: "short", timeStyle: "short" }) : "");
export const fechaCorta = (d) => (d ? d.split("-").reverse().join("-") : "—");

// ¿Hubo personas lesionadas? Lo registrado en Antecedentes generales prevalece; si no se ha respondido,
// se toma del reporte original ("Sin personas afectadas" = no).
export const huboLesionados = (ant, inc) => ant?.hubo_lesionados || (inc?.afectados_tipo === "ninguno" ? "no" : inc?.afectados_tipo ? "si" : "");
// Un bloque de preguntas sobre la persona queda "No aplica" si se marcó a mano, o automáticamente
// cuando no hubo personas lesionadas y nadie lo desmarcó.
export const noAplica = (datos, clave, ant, inc) => (typeof datos?.[clave] === "boolean" ? datos[clave] : huboLesionados(ant, inc) === "no");
// Registro de Jefatura sobre las declaraciones y cierre sin investigación.
export const JEFATURA_DECL = { hubo: "Hubo declaraciones", no_hubo: "No hubo declaraciones" };

// Campos: [clave, etiqueta, tipo, ayuda]
export const TRABAJADOR = [
  ["nombre", "Nombre completo"],
  ["run", "R.U.N."],
  ["nacimiento", "Fecha de nacimiento", "date"],
  ["nacionalidad", "Nacionalidad"],
  ["lugar_nacimiento", "Lugar de nacimiento"],
  ["pueblo_originario", "Pueblo originario"],
  ["edad", "Edad"],
  ["sexo", "Sexo", "sexo"],
  ["profesion", "Profesión u oficio"],
  ["fecha_contrato", "Fecha de contrato", "date"],
  ["antiguedad", "Antigüedad en el cargo"],
];
export const ACCIDENTE = [
  ["horas_trabajo", "Horas de trabajo"],
  ["comuna", "Comuna"],
];
export const OBSERVACION = [
  ["lugar", "Lugar", "area", "Descripción del lugar del accidente y si existieron variaciones."],
  ["momento", "Momento", "area", "Hora del accidente."],
  ["tarea", "Tarea", "area", "Descripción de la tarea que se estaba desarrollando."],
  ["maquina", "Máquina y equipos", "area", "Descripción de materiales o herramientas utilizadas."],
  ["persona", "Persona", "area", "Experiencia en la tarea, tiempo de antigüedad. Estado físico o mental."],
  ["ambiente", "Ambiente físico", "area", "Clima, temperatura, iluminación."],
  ["organizacion", "Organización", "area", "Horarios, turnos, descansos, capacitaciones."],
];
export const DECLARANTE = [
  ["apellido_paterno", "Apellido paterno"],
  ["apellido_materno", "Apellido materno"],
  ["nombres", "Nombres"],
  ["profesion", "Profesión / oficio"],
  ["cargo", "Cargo"],
  ["edad", "Edad"],
  ["sexo", "Sexo", "sexo"],
  ["antiguedad", "Años de antigüedad en el cargo"],
  ["fecha_declaracion", "Fecha de la declaración", "date"],
  ["hora_accidente", "Hora del accidente", "time"],
  ["empresa_area", "Empresa y/o área"],
  ["ubicacion", "Ubicación exacta del accidente o incidente"],
  ["jefatura", "Nombre y cargo de jefatura directa"],
];
export const DESCRIPCION = [
  ["actividad", "Actividad que realizaba", "area", "Tarea o labor que se estaba ejecutando al momento del evento, por ejemplo: descarga de cajas."],
  ["lugar_especifico", "Lugar específico", "area", "Área de trabajo, dirección, nombre de calle."],
  ["evento", "Evento", "area", "Tipo de accidente, por ejemplo: caída, golpe, contacto eléctrico, colisión."],
  ["consecuencia", "Consecuencia y parte del cuerpo lesionada", "area", "Tipo de lesión, herida, golpe, quemadura."],
];