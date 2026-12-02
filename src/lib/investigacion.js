// Investigación de Incidentes (P-011-SGI v12, formularios R1 y R2 y recolección de información).
import { base44 } from "@/api/base44Client";

export const BLOQUEO = "Funcionalidad pendiente de habilitación institucional";

// Toda lectura y escritura del expediente pasa por el servidor.
export const inv = async (accion, body = {}) => (await base44.functions.invoke("investigacion", { accion, ...body })).data;

// [clave, nombre, formulario de origen]
export const SECCIONES = [
  ["antecedentes", "Antecedentes generales", "R2"],
  ["observacion", "Cuadro de observación", "R2"],
  ["equipo", "Equipo investigador", "R2"],
  ["declaraciones", "Declaraciones", "R1"],
  ["recoleccion", "Recolección de información", "R3"],
  ["historial", "Historial de cambios", ""],
];
export const AVANCE = SECCIONES.slice(0, 5).map((s) => s[0]);
export const PROXIMAS = ["Relato y listado de hechos", "Árbol de causas", "Causas y medidas de control", "Seguimiento de medidas", "Informe final y cierre"];

export const ROLES_EQUIPO = ["Comité Paritario (CPHS)", "Prevención de Riesgos", "Jefatura de área", "Otro participante"];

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