import { htmlToPdf, urlToDataUrl } from "@/lib/reportPdf";
import { LOGO } from "@/lib/apr";
import { cheq, estadoLabel, resumen, hallazgos, fechaCorta } from "@/lib/chequeo";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const CSS = `.pdf{font-family:'IBM Plex Sans',Arial,sans-serif;color:#1c2526;font-size:11.5px;padding:8px 34px 24px}
.hd{width:100%;border-collapse:collapse;margin-bottom:14px}.hd td{border:1px solid #9aa9bd;padding:6px 8px;text-align:center}
.hd .lg{background:#0f2340;width:150px}.hd .lg img{height:44px}.hd .s{font-weight:600;color:#4b5b70;font-size:12px}
.hd .tt{font-weight:700;color:#0f2340;font-size:14px}.hd .fo{width:150px;font-size:10px;color:#4b5b70}.hd .fo b{display:block;font-size:12px;color:#0f2340;margin-top:2px}
.hd .m td{font-size:9.5px;font-weight:600;color:#4b5b70;text-align:left}
h1{font-family:'Newsreader',Georgia,serif;font-weight:500;color:#16386a;font-size:20px;margin:4px 0 10px}
h2{color:#2a64b8;font-size:13px;margin:14px 0 6px;font-weight:600}
table.t,table.k{width:100%;border-collapse:collapse}table.t td,table.t th,table.k td,table.k th{border:1px solid #b8c4d4;padding:4px 6px;text-align:left;vertical-align:top}
table.k th{width:34%;background:#f5f8fc;font-weight:500}tr.h th{background:#16386a;color:#fff;font-weight:600}
.c{text-align:center!important;width:58px}.ub{font-weight:600;color:#16386a;background:#eef2f6}
.bx{border:1px solid #b8c4d4;padding:8px 9px;min-height:28px;white-space:pre-wrap;line-height:1.45}
.phs{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ph{border:1px solid #b8c4d4;padding:5px}.ph img{width:100%;height:210px;object-fit:cover;display:block}.ph small{display:block;margin-top:4px;color:#4b5b70}
.sig{margin-top:24px;display:grid;grid-template-columns:1fr 1fr;gap:40px;font-size:10px;color:#5b6b80}.sig div{border-top:1px solid #9aa9bd;padding-top:4px;text-align:center}`;

async function fotos(c) {
  const imgs = (c.evidencias || []).filter((e) => e.is_img);
  if (!imgs.length) return "";
  const { urls } = await cheq("firmar", { id: c.id, uris: imgs.map((e) => e.uri) });
  const srcs = await Promise.all(imgs.map((e) => (urls[e.uri] ? urlToDataUrl(urls[e.uri]).catch(() => null) : null)));
  const cells = imgs.map((e, i) => srcs[i] && `<div class="ph"><img src="${srcs[i]}"><small>${esc(e.nota || e.name)}</small></div>`).filter(Boolean).join("");
  return cells ? `<h2>Evidencia fotográfica</h2><div class="phs">${cells}</div>` : "";
}

// Informe del chequeo con la estructura de la planilla original.
export async function descargarPdf(c) {
  const r = c.resumen || resumen(c.items);
  let n = 0;
  const filas = (c.items || []).map((i) => {
    const prev = (c.items || [])[(c.items || []).indexOf(i) - 1];
    const cab = !prev || prev.ubicacion !== i.ubicacion ? `<tr><td colspan="7" class="ub">${esc(i.ubicacion)}</td></tr>` : "";
    n += 1;
    return `${cab}<tr><td class="c">${n}</td><td>${esc(i.material)}</td><td class="c">${i.requerida}</td><td class="c">${i.presente ?? "—"}</td><td class="c">${esc(estadoLabel(i.estado))}</td><td>${esc(i.obs)}</td></tr>`;
  }).join("");
  const html = `<table class="hd"><tr><td rowspan="2" class="lg"><img src="${LOGO}" crossorigin="anonymous"></td><td class="s">PREVENCIÓN DE RIESGOS, SEGURIDAD Y EMERGENCIAS</td><td rowspan="2" class="fo">FOLIO<b>${esc(c.folio)}</b>${c.estado === "finalizada" ? "Finalizado" : "Borrador"}</td></tr>
<tr><td class="tt">CHEQUEO DE MATERIAL – UNIDAD ${esc(c.unidad || "").toUpperCase()}</td></tr></table>
<h1>Chequeo de material – ${esc(c.unidad)}</h1>
<table class="k"><tr><th>Fecha</th><td>${fechaCorta(c.fecha)}</td><th>Hora</th><td>${esc(c.hora) || "—"}</td></tr>
<tr><th>Turno</th><td>${esc(c.turno) || "—"}</td><th>Kilometraje</th><td>${c.kilometraje ?? "—"}</td></tr>
<tr><th>Responsable</th><td colspan="3">${esc(c.responsable) || "—"}</td></tr></table>
<h2>Lista de chequeo</h2>
<table class="t"><tr class="h"><th class="c">N°</th><th>Material</th><th class="c">Cant. req.</th><th class="c">Cant. pres.</th><th class="c">Estado</th><th>Observaciones</th></tr>${filas}</table>
<h2>Resumen</h2>
<table class="k"><tr><th>Ítems totales</th><td>${r.total}</td><th>OK</th><td>${r.ok}</td></tr>
<tr><th>Faltante</th><td>${r.faltante}</td><th>Dañado</th><td>${r.danado}</td></tr>
<tr><th>Revisar</th><td>${r.revisar}</td><th>Sin chequear</th><td>${r.sin_chequear}</td></tr>
<tr><th>Ítems con cantidad incompleta</th><td>${r.incompletos}</td><th>Hallazgos</th><td>${hallazgos(r)}</td></tr>${r.na ? `<tr><th>No aplica</th><td colspan="3">${r.na}</td></tr>` : ""}</table>
<h2>Observaciones generales</h2><div class="bx">${esc(c.observaciones) || "—"}</div>
${await fotos(c)}
<div class="sig"><div>${esc(c.firma_responsable) || "Firma responsable"}</div><div>${esc(c.visto_bueno) || "V°B° Oficial"}</div></div>`;
  await htmlToPdf(html, CSS, `Chequeo ${c.unidad} ${fechaCorta(c.fecha)}.pdf`, `CHQ · ${c.folio}`);
}