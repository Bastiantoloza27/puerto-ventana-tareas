// Exportaciones del expediente: plan de acciones (para registrar en SAFEX) e informe PDF.
import { htmlToPdf } from "@/lib/reportPdf";
import { LOGO } from "@/lib/apr";
import { tipoInc } from "@/lib/incidentes";
import { svgArbol } from "@/lib/arbol";
import { ESTADOS_ACC, nombreEstado, fechaCl, fechaCorta } from "@/lib/investigacion";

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
.hd{width:100%;border-collapse:collapse;margin-bottom:12px}.hd td{border:1px solid #9aa9bd;padding:6px 8px;text-align:center}
.hd .lg{background:#0f2340;width:140px}.hd .lg img{height:40px}.hd .tt{font-weight:700;color:#0f2340;font-size:13px}.hd .fo{width:150px;font-size:10px;color:#4b5b70}.hd .fo b{display:block;font-size:12px;color:#0f2340}
h2{color:#2a64b8;font-size:12.5px;margin:14px 0 6px;font-weight:600}
table.t{width:100%;border-collapse:collapse}table.t td,table.t th{border:1px solid #b8c4d4;padding:4px 6px;text-align:left;vertical-align:top}
table.t th{background:#16386a;color:#fff;font-weight:600}.bx{border:1px solid #b8c4d4;padding:8px;white-space:pre-wrap;line-height:1.45}
.ar{border:1px solid #b8c4d4;padding:6px;overflow:hidden}.ar svg{max-width:100%;height:auto}`;

export async function descargarInformePdf(d) {
  const e = d.expediente, r = d.incidente || {};
  const hechos = e.analisis?.hechos || [];
  const tabla = (cab, filas) => `<table class="t"><tr>${cab.map((c) => `<th>${c}</th>`).join("")}</tr>${filas.join("") || `<tr><td colspan="${cab.length}">Sin registros</td></tr>`}</table>`;
  const plan = filasPlan(e);
  const html = `<table class="hd"><tr><td class="lg"><img src="${LOGO}" crossorigin="anonymous"></td><td class="tt">FORMATO DE INVESTIGACIÓN DE INCIDENTES<br><span style="font-weight:500;font-size:10px">R2-P-011-SGI · ${esc(Object.values(e.versiones || {}).join(" · "))}</span></td><td class="fo">EXPEDIENTE<b>${esc(e.folio)}</b>${esc(nombreEstado(e.estado))}</td></tr></table>
<h2>Incidente</h2>${tabla(["Folio", "Tipo", "Fecha y hora", "Lugar"], [`<tr><td>${esc(r.folio || e.incidente_folio)}</td><td>${esc(tipoInc(r.tipo_confirmado || r.tipo))}</td><td>${fechaCorta(r.fecha)} ${esc(r.hora)}</td><td>${esc(r.lugar)}</td></tr>`])}
<h2>Relato final</h2><div class="bx">${esc(e.analisis?.relato) || "—"}</div>
<h2>Listado de hechos</h2>${tabla(["N°", "Hecho", "Tipo"], hechos.map((h, i) => `<tr><td>${i + 1}</td><td>${esc(h.texto)}</td><td>${h.tipo === "permanente" ? "Permanente" : "Variación"}</td></tr>`))}
<h2>Esquema árbol de causas</h2><div class="ar">${e.analisis?.final_id ? svgArbol(hechos, e.analisis.final_id) : "Sin árbol"}</div>
<h2>Determinación de causas y medidas de control</h2>${tabla(["Hecho", "Código", "Glosa", "N°", "Medida adoptada", "Relacionada", "Responsable y fecha"], plan.map(({ a, c, hecho }) => `<tr><td>${hecho}</td><td>${esc(c.codigo)}</td><td>${esc(c.glosa)}${c.detalle ? ": " + esc(c.detalle) : ""}</td><td>${a.numero}</td><td>${esc(a.medida)} (${esc(a.tipo)})</td><td>${esc(a.relacionada)}</td><td>${esc(a.responsable)} · ${fechaCorta(a.plazo)}</td></tr>`))}
<h2>Seguimiento de la implementación de las medidas de control</h2>${tabla(["N° medida", "Fecha real", "Aplicación", "Razones de no implementación o demora", "Estado", "Verificación"], plan.map(({ a }) => `<tr><td>${a.numero}</td><td>${a.ejecucion_fecha ? fechaCorta(a.ejecucion_fecha) : ""}</td><td>${a.aplicada === "si" ? "Sí" : a.aplicada === "no" ? "No" : ""}</td><td>${esc(a.razones)}</td><td>${estAcc(a)}</td><td>${a.verificacion ? esc(a.verificacion.usuario) + " · " + fechaCl(a.verificacion.fecha) : ""}</td></tr>`))}
<h2>Equipo responsable de la investigación</h2>${tabla(["Nombre", "Cargo", "Participa como", "Firma"], (e.equipo || []).map((p) => `<tr><td>${esc(p.nombre)}</td><td>${esc(p.cargo)}</td><td>${esc(p.rol)}</td><td style="height:26px"></td></tr>`))}
<h2>Validaciones</h2>${tabla(["Etapa", "Rol", "Resultado", "Usuario", "Fecha", "Observaciones"], (e.validaciones || []).map((v) => `<tr><td>${v.etapa === "informe" ? "Informe" : "Cierre"} (ronda ${v.ronda})</td><td>${v.rol === "cphs" ? "Comité Paritario" : "Jefatura"}</td><td>${v.resultado === "aprobado" ? "Aprobado" : "Observado"}</td><td>${esc(v.usuario)}</td><td>${fechaCl(v.fecha)}</td><td>${esc(v.observaciones)}</td></tr>`))}`;
  await htmlToPdf(html, CSS, `Informe investigacion ${e.folio}.pdf`, `R2-P-011-SGI · ${e.folio}`);
}