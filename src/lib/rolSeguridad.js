// Rol de turnos de Seguridad (vigilantes) 2027, cargado desde el Excel "Rol de turno 2027" (columna SEG.).
// Es solo una sugerencia: Jefatura elige quién queda de turno.
// Cada mes: un grupo por día (1, 2, 3, …) con tres letras, T1 T2 T3.
const QUIEN = { C: "Manuel Cisternas", V: "Claudio Vásquez", S: "Toribio Saldaña Vera", L: "Lubberto Vera" };
const ROL_2027 = {
  "01": "CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL",
  "02": "CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC",
  "03": "LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC",
  "04": "VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS",
  "05": "CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL",
  "06": "CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV",
  "07": "SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV",
  "08": "LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC",
  "09": "LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS",
  "10": "VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS",
  "11": "CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL",
  "12": "SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV SCL SCL CVS CVS VLC VLC LSV LSV"
};

// Vigilante que corresponde según el rol para la fecha (AAAA-MM-DD) y turno (T1, T2, T3), o null.
export function sugeridoRol(fecha, turno) {
  if (!fecha || !turno || fecha.slice(0, 4) !== "2027") return null;
  const dia = (ROL_2027[fecha.slice(5, 7)] || "").split(" ")[Number(fecha.slice(8, 10)) - 1];
  const i = ["T1", "T2", "T3"].indexOf(turno);
  return (dia && i >= 0 && QUIEN[dia[i]]) || null;
}

// Nombre corto para los botones: "Claudio Vásquez" → "Claudio".
export const primerNombre = (n) => String(n || "").split(" ")[0];
