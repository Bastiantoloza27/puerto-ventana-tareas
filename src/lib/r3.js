// Formulario de recolección de información para incidentes de alto potencial (v05).
// tipo: sn = sí/no · uno = una alternativa · varios = todas las que correspondan · texto · tabla
// si: [pregunta, respuesta] = solo se muestra cuando esa pregunta tiene esa respuesta.
// persona: el grupo o la pregunta trata sobre la persona accidentada (queda "No aplica" si no hubo lesionados).
const SI = (k) => [k, "si"];
const NO = (k) => [k, "no"];

export const R3 = [
  { titulo: "Tarea", persona: true, ayuda: "Actividad que realizaba la persona accidentada en el momento del accidente", preguntas: [
    { k: "p1", n: "1", tipo: "sn", t: "¿La tarea que desarrollaba en el momento del accidente era propia de su puesto de trabajo?" },
    { k: "p2", n: "2", tipo: "sn", si: SI("p1"), t: "¿La tarea que desarrollaba era habitual? (si se realiza varias veces durante el desarrollo normal del trabajo)" },
    { k: "p2_1", n: "2.1", tipo: "sn", si: SI("p2"), t: "¿Se realizaba la tarea habitual de la misma manera con la que se venía realizando normalmente?" },
    { k: "p2_2", n: "2.2", tipo: "sn", si: SI("p2_1"), t: "Desarrollando la tarea de la forma habitual ¿era posible que ocurriera el accidente?" },
    { k: "p2_3", n: "2.3", tipo: "uno", otro: true, si: NO("p2_1"), t: "¿Por qué la persona accidentada realizaba la tarea habitual de diferente manera?", ops: ["No era posible realizarla de la forma habitual", "Desconocía la forma habitual de realizar la tarea", "Había recibido instrucciones de realizarla de esta manera"] },
    { k: "p3", n: "3", tipo: "uno", t: "¿Con qué frecuencia el trabajador accidentado había desarrollado durante su vida laboral esta misma tarea?", ops: ["Era la primera vez", "De manera esporádica", "Frecuentemente"] },
    { k: "p4", n: "4", tipo: "sn", t: "¿El trabajador(a) accidentado(a) había recibido de la empresa instrucciones sobre cómo realizar la tarea?" },
    { k: "p4_1", n: "4.1", tipo: "uno", si: SI("p4"), t: "¿Qué tipo de instrucciones?", ops: ["Escritas", "Verbales", "Ambas"] },
    { k: "p4_2", n: "4.2", tipo: "uno", si: SI("p4"), t: "¿De quién recibió las instrucciones?", ops: ["Instrucciones del empleador", "Instrucciones del jefe", "Instrucciones del supervisor", "Instrucciones de compañeros"] },
    { k: "p4_3", n: "4.3", tipo: "sn", si: SI("p4"), t: "¿Estaba realizando la tarea de acuerdo con esas instrucciones?" },
    { k: "p5", n: "5", tipo: "sn", t: "¿La tarea se realiza habitualmente con algún tipo de equipo de protección personal (EPP)?" },
    { k: "p5_epp", n: "5", tipo: "varios", otro: true, si: SI("p5"), t: "Indicar cuáles", ops: ["Casco de seguridad", "Lentes de seguridad", "Guantes de seguridad", "Chaleco reflectante", "Calzado de seguridad"] },
    { k: "p5_1", n: "5.1", tipo: "sn", si: SI("p5"), t: "¿El equipo de protección personal es el adecuado al riesgo que cubre?" },
    { k: "p5_2", n: "5.2", tipo: "sn", si: SI("p5"), t: "¿La persona accidentada utilizaba estos equipos en el momento del accidente?" },
    { k: "p5_3", n: "5.3", tipo: "sn", si: SI("p5"), t: "¿Hubiera evitado el accidente la utilización de algún otro equipo de protección personal?" },
  ] },
  { titulo: "Lugar", ayuda: "Espacio físico en el que sucedió el incidente", preguntas: [
    { k: "p6", n: "6", tipo: "sn", t: "¿La tarea se realizaba en el lugar habitual de trabajo?" },
    { k: "p6_1", n: "6.1", tipo: "sn", si: SI("p6"), t: "Desarrollando la tarea en el lugar habitual ¿era posible que ocurriera el accidente?" },
    { k: "p6_2", n: "6.2", tipo: "uno", otro: true, persona: true, si: NO("p6"), t: "¿Por qué la persona accidentada no realizaba la tarea en el lugar habitual de trabajo?", ops: ["No era posible realizarla en el lugar habitual", "Desconocía el lugar habitual", "Había recibido instrucciones de realizarla en otro lugar"] },
    { k: "p7", n: "7", tipo: "varios", otro: true, t: "¿Existe relación entre el accidente ocurrido y alguna de las circunstancias siguientes asociadas a las instalaciones existentes en el lugar en donde sucedió el accidente?", ops: ["Protección frente a contactos eléctricos directos, defectuosa o inexistente", "Protección frente a contactos eléctricos indirectos, defectuosa o inexistente", "Focos de ignición no controlados", "Inexistencia de compartimentación de áreas de riesgo", "Insuficiencia de compartimentación de áreas de riesgo", "Sistemas de detección incendios-transmisión de alarmas incorrectos", "Instalación de extinción de incendios incorrectas"] },
  ] },
  { titulo: "Tiempo", ayuda: "Momento en el que sucedió el accidente", preguntas: [
    { k: "p8", n: "8", tipo: "sn", t: "¿La tarea relacionada con el accidente se estaba realizando en el momento habitual en que solía realizarse?" },
    { k: "p8_1", n: "8.1", tipo: "sn", si: SI("p8"), t: "Desarrollando la tarea en momento habitual ¿era posible que ocurriera el accidente?" },
    { k: "p8_2", n: "8.2", tipo: "uno", otro: true, persona: true, si: NO("p8"), t: "¿Por qué la persona accidentada no realizaba la tarea en el momento habitual?", ops: ["Había surgido algún imprevisto", "Había recibido instrucciones"] },
    { k: "p9", n: "9", tipo: "varios", otro: true, t: "¿Existe relación entre el accidente ocurrido y alguna de las circunstancias siguientes?", ops: ["Realizando horas extra", "Doblando un turno", "Realizando una jornada superior a la ordinaria", "Después de una pausa"] },
  ] },
  { titulo: "Equipo de trabajo", ayuda: "Toda máquina, herramienta, accesorio y/o vehículo que se utilizaba cuando sucedió el accidente", preguntas: [
    { k: "p10", n: "10", tipo: "sn", t: "¿Se estaba utilizando equipo(s) de trabajo durante la realización de la tarea relacionada con el accidente?" },
    { k: "p10_cuales", n: "10", tipo: "texto", si: SI("p10"), t: "Indicar cuáles" },
    { k: "p10_1", n: "10.1", tipo: "sn", si: SI("p10"), t: "¿El equipo de trabajo utilizado era el habitual para el desarrollo de la tarea? (el que se utiliza normalmente para esa tarea)" },
    { k: "p10_2", n: "10.2", tipo: "sn", si: SI("p10_1"), t: "Utilizando el equipo de trabajo habitual ¿era posible que ocurriera el accidente?" },
    { k: "p10_3", n: "10.3", tipo: "uno", otro: true, persona: true, si: NO("p10_1"), t: "¿Por qué la persona accidentada no utilizaba el equipo de trabajo habitual?", ops: ["Desconocía la existencia de un equipo habitual", "El equipo habitual lo estaba utilizando otra persona", "El equipo habitual estaba estropeado o en mal estado"] },
    { k: "p11", n: "11", tipo: "varios", otro: true, t: "¿Existe relación entre el accidente ocurrido y alguna de las circunstancias siguientes asociadas a equipos de trabajo?", ops: ["Órganos móviles alejados del punto de operación accesible", "Zona de operación desprotegida o parcialmente protegida", "Arranque intempestivo", "Anulación de protectores", "Inexistencia de elementos o dispositivos de control (indicador nivel, limitador de carga, etc.)", "Ausencia de alarmas (puesta en marcha máquinas peligrosas, marcha atrás vehículos, etc.)", "Paro de emergencia inexistente", "Paro de emergencia no accesible", "Ausencia de medios para la consignación de la máquina", "Ausencia de protecciones antivuelco (R.O.P.S.) en máquinas automotrices", "Deficiencia de protecciones antivuelco en máquinas automotrices", "Ausencia de pantallas de protección contra caída de materiales", "Deficiencia de cabina de protección contra caída de materiales"] },
  ] },
  { titulo: "Materiales, sustancias y/o productos", preguntas: [
    { k: "p12", n: "12", tipo: "sn", t: "¿Estaba involucrado en el accidente alguna sustancia o producto?" },
    { k: "p12_1", n: "12.1", tipo: "varios", otro: true, si: SI("p12"), t: "Indique el tipo de sustancia y/o producto involucrado", ops: ["Sustancia/producto explosivo", "Sustancia/producto inflamable", "Sustancia/producto tóxico", "Sustancia/producto corrosivo", "Sustancia/producto irritante", "Sustancia/producto sensibilizante por inhalación o cutánea", "Sustancia/producto que reacciona peligrosamente con el agua"] },
    { k: "p12_2", n: "12.2", tipo: "sn", si: SI("p12"), t: "¿Es habitual la utilización o presencia de esa sustancia / producto para el desarrollo de la tarea relacionada con el accidente?" },
    { k: "p12_3", n: "12.3", tipo: "uno", otro: true, si: NO("p12_2"), t: "¿Por qué se estaba utilizando una sustancia / producto que no era de uso habitual?", ops: ["Porque la habitual estaba agotada", "Normalmente no se utiliza ninguna sustancia, pero por circunstancias excepcionales se estaba utilizando"] },
    { k: "p13", n: "13", tipo: "varios", otro: true, t: "¿Existe relación entre el accidente ocurrido y alguna de las circunstancias siguientes asociadas a materiales?", ops: ["Materiales muy pesados en relación con los medios de protección utilizados", "Materiales con aristas, perfiles cortantes", "Inestabilidad en almacenamiento por apilado", "Manipulación manual de cargas"] },
  ] },
  { titulo: "Ambiente de trabajo", preguntas: [
    { k: "p14", n: "14", tipo: "tabla", otro: true, t: "Factores de riesgo asociados a condiciones ambientales que tengan relación con el accidente ocurrido", filas: ["Agresión térmica por frío/calor", "Nivel de ruido elevado", "Iluminación incorrecta (insuficiente, deslumbramientos, efecto estroboscópico, etc.)", "Nivel de vibración que provoca pérdida de tacto o fatiga", "Exposición ambiental a sustancias / productos tóxicos", "Exposición a contaminantes biológicos", "Agresiones por seres vivos"] },
  ] },
  { titulo: "Factores músculo esqueléticos", persona: true, preguntas: [
    { k: "p15", n: "15", tipo: "tabla", otro: true, t: "Factores de riesgo músculo esqueléticos que tengan relación con el accidente ocurrido", filas: ["Exceso de esfuerzo físico", "Manipulación de cargas", "Posturas forzadas", "Movimientos repetitivos"] },
  ] },
  { titulo: "Organización del trabajo", preguntas: [
    { k: "p16", n: "16", tipo: "tabla", otro: true, t: "Condiciones de organización del trabajo que tengan relación con el accidente ocurrido", filas: ["Simultaneidad de tareas por el mismo operario", "Trabajo a velocidad o ritmo elevado", "Incentivos por productividad", "Trabajo monótono", "Trabajo aislado/solitario", "Falta de supervisión", "Trabajo a turnos", "Trabajo nocturno", "Trabajo temporal", "Exceso de horas de trabajo", "Exceso de esfuerzo mental"] },
  ] },
];

const TODAS = R3.flatMap((g) => g.preguntas);
// Una pregunta condicionada solo aparece si la que la habilita está visible y respondida así.
export const visible = (p, v) => !p.si || (v[p.si[0]] === p.si[1] && visible(TODAS.find((x) => x.k === p.si[0]), v));