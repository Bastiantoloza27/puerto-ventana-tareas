import { htmlToPdf, urlToDataUrl } from "@/lib/reportPdf";
import { LOGO } from "@/lib/apr";
import { fis, FORMATO, OBJETIVO, DATOS, REPRESENTANTES, OPC_DOC, OPC_COND, SECCIONES, fechaCorta } from "@/lib/fiscalizacion";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const T = Object.fromEntries(SECCIONES);
const filas = (campos, f) => campos.map(([k, l]) => `<tr><th>${esc(l)}</th><td>${esc(k === "fecha" ? fechaCorta(f[k]) : f[k]) || "—"}</td></tr>`).join("");
const marca = (r, v) => (r === v ? "<b class='x'>X</b>" : "");

function evaluacion(lista, opciones, cab) {
  const head = `<tr class="h"><th>${cab}</th>${opciones.map(([, l]) => `<th class="c">${l}</th>`).join("")}<th>Observaciones</th></tr>`;
  return `<table class="t">${head}${lista.map((r) => `<tr><td>${esc(r.item)}${r.detalle ? ": " + esc(r.detalle) : ""}</td>${opciones.map(([v]) => `<td class="c">${marca(r.resultado, v)}</td>`).join("")}<td>${esc(r.obs)}</td></tr>`).join("")}</table>`;
}

const CSS = `.pdf{font-family:'IBM Plex Sans',Arial,sans-serif;color:#1c2526;font-size:11.5px;padding:8px 34px 24px}
.hd{width:100%;border-collapse:collapse;margin-bottom:14px}.hd td{border:1px solid #9aa9bd;padding:6px 8px;text-align:center}
.hd .lg{background:#0f2340;width:150px}.hd .lg img{height:44px}.hd .s{font-weight:600;color:#4b5b70;font-size:12px}
.hd .tt{font-weight:700;color:#0f2340;font-size:14px}.hd .fo{width:150px;font-size:10px;color:#4b5b70}.hd .fo b{display:block;font-size:12px;color:#0f2340;margin-top:2px}
.hd .m td{font-size:9.5px;font-weight:600;color:#4b5b70;text-align:left}
h1{font-family:'Newsreader',Georgia,serif;font-weight:500;color:#16386a;font-size:20px;margin:4px 0 4px}
p.o{margin:0 0 10px;color:#3c4849;line-height:1.5}
h2{color:#2a64b8;font-size:13px;margin:14px 0 6px;font-weight:600}
table.t,table.k{width:100%;border-collapse:collapse}table.t td,table.t th,table.k td,table.k th{border:1px solid #b8c4d4;padding:5px 7px;text-align:left;vertical-align:top}
table.k th{width:38%;background:#f5f8fc;font-weight:500}tr.h th{background:#16386a;color:#fff;font-weight:600}
.c{text-align:center!important;width:72px}.x{color:#0f2340}
.bx{border:1px solid #b8c4d4;padding:8px 9px;min-height:28px;white-space:pre-wrap;line-height:1.45}
.phs{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ph{border:1px solid #b8c4d4;padding:5px}.ph img{width:100%;height:220px;object-fit:cover;display:block}.ph small{display:block;margin-top:4px;color:#4b5b70}
.sig{margin-top:22px;font-size:10px;color:#5b6b80}`;

async function fotos(f) {
  const imgs = (f.evidencias || []).filter((e) => e.is_img);
  if (!imgs.length) return "";
  const { urls } = await fis("firmar", { id: f.id, uris: imgs.map((e) => e.uri) });
  const srcs = await Promise.all(imgs.map((e) => (urls[e.uri] ? urlToDataUrl(urls[e.uri]).catch(() => null) : null)));
  const cells = imgs.map((e, i) => srcs[i] && `<div class="ph"><img src="${srcs[i]}"><small>${esc(e.nota || e.name)}</small></div>`).filter(Boolean).join("");
  return cells ? `<h2>Evidencia fotográfica</h2><div class="phs">${cells}</div>` : "";
}

// Informe con el formato institucional R2-D-004-PR.
export async function descargarPdf(f) {
  const acciones = (f.acciones || []).map((a) => `<tr><td>${esc(a.accion)}</td><td>${esc(a.responsable)}</td><td>${fechaCorta(a.plazo)}</td><td>${a.estado === "cumplida" ? `Cumplida ${fechaCorta(a.cerrada_fecha)} · ${esc(a.cerrada_por)}${a.cierre_obs ? "<br>" + esc(a.cierre_obs) : ""}` : "Pendiente"}</td></tr>`).join("") || `<tr><td colspan="4">Sin acciones correctivas</td></tr>`;
  const personal = (f.personal || []).length
    ? `<table class="t" style="margin-top:6px"><tr class="h"><th>Nombre</th><th>RUT</th><th>Cargo</th></tr>${f.personal.map((p) => `<tr><td>${esc(p.nombre)}</td><td>${esc(p.rut)}</td><td>${esc(p.cargo)}</td></tr>`).join("")}</table>` : "";
  const historial = (f.historial || []).map((h) => `<tr><td>${new Date(h.fecha).toLocaleString("es-CL", { timeZone: "America/Santiago" })}</td><td>${esc(h.usuario)}</td><td>${esc(h.accion)}</td><td>${esc(h.detalle)}</td></tr>`).join("");
  const html = `<table class="hd"><tr><td rowspan="2" class="lg"><img src="${LOGO}" crossorigin="anonymous"></td><td class="s">SISTEMA INTEGRADO DE GESTIÓN DE PVSA</td><td rowspan="2" class="fo">FOLIO<b>${esc(f.folio)}</b>${f.estado === "finalizada" ? "Finalizada" : "Borrador"}</td></tr>
<tr><td class="tt">FISCALIZACIÓN DE EMPRESAS CONTRATISTAS EN TERRENO</td></tr>
<tr class="m"><td>CÓDIGO: ${FORMATO.codigo}</td><td>VERSIÓN: ${FORMATO.version}</td><td>VIGENCIA DESDE: ${FORMATO.vigencia}<br>ÚLTIMA REVISIÓN: ${FORMATO.revision}</td></tr></table>
<h1>Fiscalización en terreno – Empresas contratistas</h1><p class="o">Objetivo: ${OBJETIVO}</p>
<h2>${T.datos}</h2><table class="k">${filas(DATOS, f)}</table>
<h2>${T.repr}</h2><table class="k">${filas(REPRESENTANTES, f)}</table>
<h2>${T.personal}</h2><table class="k">${filas([["trabajadores", "N° de Trabajadores"]], f)}</table>${personal}
<h2>${T.doc} (Cumple / No Cumple / N/A)</h2>${evaluacion(f.documental || [], OPC_DOC, "Documento")}
<h2>${T.cond}</h2>${evaluacion(f.condiciones || [], OPC_COND, "Aspecto Evaluado")}
<h2>${T.hallazgos}</h2><div class="bx">${esc(f.otros_hallazgos) || "—"}</div>
<h2>${T.acciones}</h2><table class="t"><tr class="h"><th>Acción Correctiva</th><th>Responsable</th><th>Plazo</th><th>Estado</th></tr>${acciones}</table>
<h2>${T.cierre}</h2><table class="k"><tr><th>Resultado</th><td>${esc(f.resultado) || "—"}</td></tr></table>
<h2>${T.equipo}</h2><div class="bx">${esc(f.equipo) || "—"}</div>
${await fotos(f)}
${historial ? `<h2>Historial de cambios</h2><table class="t"><tr class="h"><th>Fecha</th><th>Usuario</th><th>Acción</th><th>Detalle</th></tr>${historial}</table>` : ""}
<div class="sig">Registrada por ${esc(f.fiscalizador)}${f.finalizada_en ? " · finalizada el " + new Date(f.finalizada_en).toLocaleString("es-CL", { timeZone: "America/Santiago" }) : ""}</div>`;
  await htmlToPdf(html, CSS, `Fiscalizacion ${f.empresa || "contratista"} ${fechaCorta(f.fecha)}.pdf`, `${FORMATO.codigo} · ${f.folio}`);
}