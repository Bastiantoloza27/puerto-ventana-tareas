// Exportaciones del expediente: plan de acciones (para registrar en SAFEX) e informe PDF en formato R2-P-011-SGI.
import { htmlToPdf, evidenciasHtml } from "@/lib/reportPdf";
import { LOGO } from "@/lib/apr";
import { tipoInc, CRITERIOS_GRAVE } from "@/lib/incidentes";
import { svgArbol } from "@/lib/arbol";
import { ESTADOS_ACC, OBSERVACION, fechaCl, fechaCorta, noAplica } from "@/lib/investigacion";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const csv = (v) => `"${String(v ?? "").replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;
const estAcc = (a) => (ESTADOS_ACC[a.estado || "pendiente"] || ESTADOS_ACC.pendiente)[0];

function filasPlan(e) {
  const hechos = e.analisis?.hechos || [];
  const num = Object.fromEntries(hechos.map((h, i) => [h.id, i + 1]));
  const causas = Object.fromEntries((e.causas || []).map((c) => [c.id, c]));
  return (e.acciones || []).map((a) => ({ a, c: causas[a.causa_id] || {}, hecho: num[causas[a.causa_id]?.hecho_id] || "" }));
}

export function descargarPlanCsv(d) {
  const e = d.expediente;
  const cab = ["Expediente", "Incidente", "N° medida", "Hecho N°", "Código causa", "Glosa causa", "Medida adoptada", "Tipo", "Relacionada", "Responsable", "Correo responsable", "Plazo", "Estado", "Fecha real implementación", "Aplicada", "Razones no implementación", "Cierre solicitado por", "Fecha solicitud", "Verificado por", "Fecha verificación", "Observación verificación"];
  const filas = filasPlan(e).map(({ a, c, hecho }) => [e.folio, e.incidente_folio, a.numero, hecho, c.codigo, c.glosa, a.medida, a.tipo, a.relacionada, a.responsable, a.responsable_email, fechaCorta(a.plazo), estAcc(a), a.ejecucion_fecha ? fechaCorta(a.ejecucion_fecha) : "", a.aplicada === "si" ? "Sí" : a.aplicada === "no" ? "No" : "", a.razones, a.solicitud?.usuario, fechaCl(a.solicitud?.fecha), a.verificacion?.usuario, fechaCl(a.verificacion?.fecha), a.verificacion?.obs]);
  const texto = "\uFEFF" + [cab, ...filas].map((f) => f.map(csv).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob([texto], { type: "text/csv;charset=utf-8" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: `Plan de acciones ${e.folio}.csv` });
  link.click();
  URL.revokeObjectURL(url);
}

const CSS = `.pdf{font-family:'IBM Plex Sans',Arial,sans-serif;color:#1c2526;font-size:11px;padding:8px 30px 24px}
.hd{width:100%;border-collapse:collapse;margin-bottom:6px}.hd td{border:1px solid #9aa9bd;padding:6px 8px;text-align:center}
.hd .lg{background:#0f2340;width:140px}.hd .lg img{height:40px}.hd .tt{font-weight:700;color:#0f2340;font-size:13px}.hd .fo{width:150px;font-size:10px;color:#4b5b70}.hd .fo b{display:block;font-size:12px;color:#0f2340}
h1{background:#16386a;color:#fff;font-size:12px;font-weight:600;letter-spacing:.06em;padding:5px 8px;margin:16px 0 0}
h3{background:#dbe5f2;color:#0f2340;font-size:11px;font-weight:600;padding:4px 8px;margin:0;border:1px solid #b8c4d4;border-top:0}
table.t{width:100%;border-collapse:collapse}table.t td,table.t th{border:1px solid #b8c4d4;padding:4px 6px;text-align:left;vertical-align:top}
table.t th{background:#16386a;color:#fff;font-weight:600;font-size:10px}
table.f{width:100%;border-collapse:collapse}table.f td{border:1px solid #b8c4d4;padding:4px 6px;vertical-align:top}table.f td.k{background:#f1f5fa;font-weight:600;color:#0f2340;white-space:nowrap}
.bx{border:1px solid #b8c4d4;padding:8px;white-space:pre-wrap;line-height:1.45}
.ar{border:1px solid #b8c4d4;padding:6px;overflow:hidden}.ar svg{max-width:100%;height:auto}
.nt{font-size:9px;color:#4b5b70;margin-top:3px}ol.hx{margin:0;padding:6px 8px 6px 26px;border:1px solid #b8c4d4}ol.hx li{margin:2px 0}
.phs{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px}.ph{border:1px solid #b8c4d4;padding:5px}.ph img{width:100%;height:220px;object-fit:cover;display:block}.ph small{display:block;margin-top:4px;color:#4b5b70}`;

// Datos fijos del empleador según el formato corporativo.
const EMPLEADOR = [
  [["Razón Social", "PUERTO VENTANAS S.A."], ["Actividad Económica", "EXPLOTACIÓN DE MUELLE"]],
  [["Organismo Administrador", "INSTITUTO DE SEGURIDAD DEL TRABAJO"]],
  [["Dirección", "CAMINO COSTERO"], ["N°", "S/N"], ["Comuna", "PUCHUNCAVÍ"], ["Región", "Valparaíso"]],
  [["Teléfono", "+56 32 2272800"], ["Correo Electrónico", "pvsa@pvsa.cl"]],
  [["N° trabajadores", "405"], ["Propiedad de la Empresa", "PRIVADA"], ["Tipo Empresa", "PRINCIPAL"], ["Promedio Trabajadores", "405"]],
];
const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const fDoc = (v) => (v ? fechaCorta(v).replace(/-/g, "/") : "");
const diaSemana = (f) => (/^\d{4}-\d{2}-\d{2}$/.test(f || "") ? DIAS[new Date(f + "T12:00:00").getDay()] : "");
const SEXO = { m: "Masculino", f: "Femenino", masculino: "Masculino", femenino: "Femenino" };
const n2 = (n) => String(n).padStart(2, "0");

// Pares etiqueta/valor sobre una grilla de 12 columnas: cada fila ocupa el ancho completo.
const VAL = { 1: 11, 2: 5, 3: 3, 4: 2 };
const ficha = (filas) => `<table class="f">${filas.map((f) => `<tr>${f.map(([k, v]) => `<td class="k">${esc(k)}</td><td colspan="${VAL[f.length]}">${esc(v) || "&nbsp;"}</td>`).join("")}</tr>`).join("")}</table>`;

function causasHtml(e) {
  const hechos = Object.fromEntries((e.analisis?.hechos || []).map((h) => [h.id, h.texto]));
  const acciones = e.acciones || [];
  const medidas = (lista) => [
    lista.map((a) => n2(a.numero)).join("<br>"),
    lista.map((a) => esc(a.medida)).join("<br><br>"),
    lista.map((a) => esc(a.relacionada)).join("<br><br>"),
    lista.map((a) => `${esc(a.responsable)} ${fDoc(a.plazo)}`).join("<br><br>"),
  ].map((c) => `<td>${c}</td>`).join("");
  const filas = (e.causas || []).map((c) => `<tr><td>${esc(hechos[c.hecho_id])}</td><td>${esc(c.glosa)}${c.detalle ? ". Especificar: " + esc(c.detalle) : ""}</td><td>${esc(c.codigo)}</td>${medidas(acciones.filter((a) => a.causa_id === c.id))}</tr>`);
  const sueltas = acciones.filter((a) => !(e.causas || []).some((c) => c.id === a.causa_id));
  if (sueltas.length) filas.push(`<tr><td colspan="3">Medidas sin causa asociada</td>${medidas(sueltas)}</tr>`);
  return `<table class="t"><tr><th rowspan="2">HECHOS</th><th colspan="2">CAUSA ASOCIADA **</th><th rowspan="2">Número de medida</th><th rowspan="2">Medidas Adoptadas</th><th rowspan="2">Relacionada (Puesto, equipo, taller)</th><th rowspan="2">Responsable y Fecha de implementación</th></tr><tr><th>Glosa</th><th>Código</th></tr>${filas.join("") || `<tr><td colspan="7">Sin registros</td></tr>`}</table>
<div class="nt">** Ver Anexo 3 (PÁG. 20) P-011-SGI Procedimiento de Reporte e investigación de incidentes.</div>`;
}

export async function descargarInformePdf(d) {
  const e = d.expediente, r = d.incidente || {}, a = e.antecedentes || {}, o = e.observacion || {};
  const hechos = e.analisis?.hechos || [];
  const tipo = r.tipo_confirmado || r.tipo;
  const naTrab = noAplica(a, "na_trabajador", a, r);
  const naPersona = noAplica(o, "na_persona", a, r);
  const NA = "No aplica";
  const sinAnalisis = e.analisis_na?.activo ? `<div class="bx">No aplica: ${esc(e.analisis_na.motivo)}</div>` : "";
  const criterio = (r.criterios_grave || []).map((k) => CRITERIOS_GRAVE.find((c) => c[0] === k)?.[1] || k).join("; ") || (["grave", "fatal"].includes(tipo) ? tipoInc(tipo) : "No aplica");
  const fotos = (await evidenciasHtml([{ titulo: "Levantamiento fotográfico", evidencias: e.evidencias }], esc)).replace(/<h2>[^<]*<\/h2>/, "");
  const equipo = (e.equipo || []).map((p) => `<tr><td>${esc(p.nombre)}</td><td>${esc(p.cargo)}</td><td style="height:30px;width:30%"></td></tr>`).join("") || `<tr><td colspan="3">Sin registros</td></tr>`;
  const seguimiento = (e.acciones || []).map((x) => `<tr><td>${n2(x.numero)}</td><td>${fDoc(x.ejecucion_fecha)}</td><td>${x.aplicada === "si" ? "X" : ""}</td><td>${x.aplicada === "no" ? "X" : ""}</td><td>${esc(x.razones)}</td></tr>`).join("") || `<tr><td colspan="5">Sin registros</td></tr>`;
  const html = `<table class="hd"><tr><td class="lg"><img src="${LOGO}" crossorigin="anonymous"></td><td class="tt">FORMATO DE INVESTIGACIÓN DE INCIDENTES<br><span style="font-weight:500;font-size:10px">R2-P-011-SGI · ${esc(tipoInc(tipo))}</span></td><td class="fo">EXPEDIENTE<b>${esc(e.folio)}</b>Incidente ${esc(r.folio || e.incidente_folio)}</td></tr></table>
<h1>ANTECEDENTES GENERALES</h1>
<h3>DATOS DEL EMPLEADOR</h3>${ficha(EMPLEADOR)}
<h3>DATOS DEL TRABAJADOR / A ACCIDENTADO / A</h3>${naTrab ? ficha([[["Datos del trabajador", "No aplica: sin personas lesionadas"]]]) : ficha([
    [["Nombre Completo", a.nombre], ["R.U.N.", a.run]],
    [["Fecha de Nacimiento", fDoc(a.nacimiento)], ["Nacionalidad", a.nacionalidad]],
    [["Lugar Nacimiento", a.lugar_nacimiento], ["Pueblo Originario", a.pueblo_originario], ["Edad", a.edad]],
    [["Sexo", SEXO[String(a.sexo || "").toLowerCase()] || a.sexo], ["Profesión u Oficio", a.profesion]],
    [["Fecha Contrato", fDoc(a.fecha_contrato)], ["Antigüedad en el cargo", a.antiguedad]],
  ])}
<h3>DATOS DEL ACCIDENTE</h3>${ficha([
    [["Fecha Accidente", fDoc(r.fecha)], ["Día de la Semana", diaSemana(r.fecha)], ["Hora del Día", r.hora], ["Horas de Trabajo", naTrab ? NA : a.horas_trabajo]],
    [["Lugar Accidente", r.lugar], ["Comuna", a.comuna], ["Criterio de Gravedad *", criterio]],
  ])}
<div class="nt">* Indicar si corresponde a muerte del trabajador, desaparecido producto del accidente, maniobras de reanimación, maniobras de rescate, caída de altura de más de 1.8 mts., amputación traumática, número de trabajadores afecta el desarrollo normal de la faena o accidente en condición hiperbárica.</div>
<h1>CUADRO DE OBSERVACIÓN</h1>${ficha(OBSERVACION.map(([k, l]) => [[l.toUpperCase(), k === "persona" && naPersona ? NA : o[k]]]))}
<h1>CONSTRUCCIÓN DEL RELATO</h1><h3>Relato final</h3><div class="bx">${esc(e.analisis?.relato) || "—"}</div>
<h3>Listado de Hechos</h3>${hechos.length ? `<ol class="hx">${hechos.map((h) => `<li>${esc(h.texto)}</li>`).join("")}</ol>` : sinAnalisis || `<div class="bx">—</div>`}
<h1>ESQUEMA ÁRBOL DE CAUSAS</h1>${e.analisis?.final_id ? `<div class="ar">${svgArbol(hechos, e.analisis.final_id)}</div>` : sinAnalisis || `<div class="ar">Sin árbol</div>`}
<h1>DETERMINACIÓN DE CAUSAS Y MEDIDAS DE CONTROL</h1>${(e.causas || []).length || (e.acciones || []).length ? causasHtml(e) : sinAnalisis || causasHtml(e)}
<h1>SEGUIMIENTO DE LA IMPLEMENTACIÓN DE LAS MEDIDAS DE CONTROL</h1><table class="t"><tr><th rowspan="2">N° DE MEDIDA</th><th rowspan="2">FECHA REAL DE IMPLEMENTACIÓN</th><th colspan="2">APLICACIÓN</th><th rowspan="2">RAZONES DE LA NO IMPLEMENTACIÓN O DEMORA EN LA CONCRECIÓN</th></tr><tr><th>SI</th><th>NO</th></tr>${seguimiento}</table>
<h1>EQUIPO RESPONSABLE DE LA INVESTIGACIÓN</h1><table class="t"><tr><th>NOMBRE</th><th>CARGO</th><th>FIRMA</th></tr>${equipo}</table>
<h1>LEVANTAMIENTO FOTOGRÁFICO</h1>${fotos || `<div class="bx">Sin fotografías</div>`}`;
  await htmlToPdf(html, CSS, `Informe investigacion ${e.folio}.pdf`, `R2-P-011-SGI · ${e.folio}`);
}