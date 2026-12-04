// Árbol de causas (método SUSESO/OIT): se construye desde el último hecho (la lesión) hacia atrás.
// Círculo = hecho o variación; cuadrado = hecho permanente; flecha punteada = vinculación aparente.
const COL = 210, FILA = 128, R = 20, PAD = 30;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function partir(texto, ancho = 26, max = 4) {
  const lineas = [];
  let l = "";
  for (const p of String(texto || "").split(/\s+/)) {
    if ((l + " " + p).trim().length > ancho && l) { lineas.push(l); l = p; } else l = (l + " " + p).trim();
  }
  if (l) lineas.push(l);
  return lineas.length > max ? [...lineas.slice(0, max - 1), lineas[max - 1] + "…"] : lineas;
}

export function hayCiclo(hechos) {
  const mapa = Object.fromEntries(hechos.map((h) => [h.id, (h.antecedentes || []).map((a) => a.id)]));
  const marca = {};
  const visitar = (id) => {
    if (marca[id] === 1) return true;
    if (marca[id] === 2) return false;
    marca[id] = 1;
    if ((mapa[id] || []).some(visitar)) return true;
    marca[id] = 2;
    return false;
  };
  return hechos.some((h) => visitar(h.id));
}

// Profundidad de cada hecho contada desde el último hecho; los no vinculados quedan fuera.
export function disposicion(hechos, finalId) {
  const porId = Object.fromEntries(hechos.map((h) => [h.id, h]));
  const prof = {};
  const cola = porId[finalId] ? [[finalId, 0]] : [];
  while (cola.length) {
    const [id, d] = cola.shift();
    if ((prof[id] ?? -1) >= d || d > hechos.length) continue;
    prof[id] = d;
    (porId[id]?.antecedentes || []).forEach((a) => cola.push([a.id, d + 1]));
  }
  const max = Math.max(0, ...Object.values(prof));
  const cols = {};
  hechos.forEach((h) => { if (prof[h.id] != null) (cols[prof[h.id]] ||= []).push(h.id); });
  const pos = {};
  Object.entries(cols).forEach(([d, ids]) => ids.forEach((id, i) => { pos[id] = { x: (max - d) * COL + PAD + R, y: i * FILA + PAD + R }; }));
  const filas = Math.max(1, ...Object.values(cols).map((l) => l.length));
  return { pos, ancho: (max + 1) * COL + PAD, alto: filas * FILA + PAD, sueltos: hechos.filter((h) => prof[h.id] == null) };
}

export function svgArbol(hechos, finalId) {
  const { pos, ancho, alto } = disposicion(hechos, finalId);
  const num = Object.fromEntries(hechos.map((h, i) => [h.id, i + 1]));
  const flechas = hechos.flatMap((h) => (pos[h.id] ? (h.antecedentes || []).filter((a) => pos[a.id]).map((a) => {
    const o = pos[a.id], d = pos[h.id];
    return `<line x1="${o.x + R}" y1="${o.y}" x2="${d.x - R - 6}" y2="${d.y}" stroke="#2a64b8" stroke-width="1.6" ${a.aparente ? 'stroke-dasharray="5 4"' : ""} marker-end="url(#fl)"/>`;
  }) : []));
  const nodos = hechos.filter((h) => pos[h.id]).map((h) => {
    const { x, y } = pos[h.id];
    const fin = h.id === finalId;
    const color = fin ? "#9b3b2e" : "#2a64b8";
    const forma = h.tipo === "permanente"
      ? `<rect x="${x - R}" y="${y - R}" width="${R * 2}" height="${R * 2}" fill="#fff" stroke="${color}" stroke-width="2.2"/>`
      : `<circle cx="${x}" cy="${y}" r="${R}" fill="#fff" stroke="${color}" stroke-width="2.2"/>`;
    const texto = partir(h.texto).map((l, i) => `<tspan x="${x}" dy="${i ? 13 : 0}">${esc(l)}</tspan>`).join("");
    return `${forma}<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="${color}">${num[h.id]}</text><text x="${x}" y="${y + R + 15}" text-anchor="middle" font-size="10.5" fill="#3c4849">${texto}</text>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" font-family="IBM Plex Sans, Arial, sans-serif"><defs><marker id="fl" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2a64b8"/></marker></defs>${flechas.join("")}${nodos.join("")}</svg>`;
}