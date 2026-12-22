// PDF del checklist de camiones R-001-PEM, con la misma línea visual de los informes de Prevención.
// Se genera en el servidor: va adjunto al correo del área y se descarga desde la lista.
import { jsPDF } from 'npm:jspdf@4.2.1';

const LOGO = 'https://raw.githubusercontent.com/Bastiantoloza27/Puerto-Ventana-Tareas-Diarias-Muestra./main/handoff_programa_apr/assets/pvsa-logo.png';
const INVERSOS = ['Fugas de aire o líquidos', 'Sobre dimensión'];
const esHallazgo = (r: any) => (INVERSOS.includes(r.item) ? r.valor === 'si' : r.valor === 'no');
const DOC = { vigente: 'Vigente', vencido: 'Vencido', na: 'No aplica' };
const AZUL: [number, number, number] = [22, 56, 106], NAVY: [number, number, number] = [15, 35, 64], GRIS: [number, number, number] = [75, 91, 112];
const BORDE: [number, number, number] = [184, 196, 212], SUAVE: [number, number, number] = [245, 248, 252], ROJO: [number, number, number] = [155, 44, 31], VERDE: [number, number, number] = [31, 107, 64];

const fechaCl = (f: string) => (f ? f.split('-').reverse().join('-') : '');

async function logoDataUrl() {
  try {
    const r = await fetch(LOGO, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) return null;
    const b = new Uint8Array(await r.arrayBuffer());
    let s = '';
    for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
    return 'data:image/png;base64,' + btoa(s);
  } catch {
    return null;
  }
}

export const nombrePdfCamion = (c: any) => `Checklist camion ${c.patente_camion || ''} ${c.fecha || ''}.pdf`.replace(/\s+/g, ' ');

// Devuelve el PDF en base64.
export async function pdfCamion(c: any) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4', compress: true });
  const W = 595, M = 36, AN = W - M * 2, ALTO = 842, PIE = 800;
  let y = M;

  const salto = (h: number) => { if (y + h > PIE) { doc.addPage(); y = M; } };
  const texto = (t: string | string[], x: number, yy: number, o: any = {}) => doc.text(Array.isArray(t) ? t : String(t ?? ''), x, yy, o);
  const titulo = (t: string) => {
    salto(30);
    y += 10;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(42, 100, 184);
    texto(t, M, y + 10);
    y += 18;
  };

  // Cabecera: logo, área, título y folio.
  const logo = await logoDataUrl();
  doc.setDrawColor(154, 169, 189); doc.setLineWidth(0.8);
  doc.setFillColor(...NAVY); doc.rect(M, y, 120, 56, 'F');
  if (logo) { try { doc.addImage(logo, 'PNG', M + 12, y + 7, 96, 42); } catch { /* sin logo */ } }
  doc.rect(M, y, AN, 56);
  doc.line(M + 120, y, M + 120, y + 56); doc.line(W - M - 120, y, W - M - 120, y + 56); doc.line(M + 120, y + 26, W - M - 120, y + 26);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor(...GRIS);
  texto('PREVENCIÓN DE RIESGOS, SEGURIDAD Y EMERGENCIAS', W / 2, y + 16, { align: 'center' });
  doc.setFontSize(10.5); doc.setTextColor(...NAVY);
  texto('CHECKLIST DE CAMIONES · PORTEO', W / 2, y + 40, { align: 'center' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...GRIS);
  texto('R-001-PEM · VERSIÓN 01', W - M - 60, y + 14, { align: 'center' });
  texto('FOLIO', W - M - 60, y + 30, { align: 'center' });
  doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...NAVY);
  texto(c.folio || '', W - M - 60, y + 44, { align: 'center' });
  y += 72;

  // Resultado.
  const ok = c.resultado === 'aprobado';
  doc.setFont('times', 'normal'); doc.setFontSize(19); doc.setTextColor(...AZUL);
  texto(`Checklist camión ${c.patente_camion || ''}`, M, y + 14);
  doc.setFillColor(...(ok ? VERDE : ROJO)); doc.roundedRect(W - M - 96, y, 96, 20, 3, 3, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(255, 255, 255);
  texto(ok ? 'APROBADO' : 'RECHAZADO', W - M - 48, y + 13.5, { align: 'center' });
  y += 28;

  // Tabla clave/valor en dos columnas.
  const kv = (pares: [string, string][]) => {
    const fila = 18, cw = AN / 4;
    for (let i = 0; i < pares.length; i += 2) {
      salto(fila);
      [pares[i], pares[i + 1]].forEach((p, j) => {
        if (!p) return;
        const x = M + j * cw * 2;
        doc.setFillColor(...SUAVE); doc.setDrawColor(...BORDE); doc.setLineWidth(0.6);
        doc.rect(x, y, cw, fila, 'FD'); doc.rect(x + cw, y, cw, fila);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...GRIS); texto(p[0], x + 5, y + 12);
        doc.setTextColor(28, 37, 38); texto(doc.splitTextToSize(p[1] || '—', cw - 10)[0], x + cw + 5, y + 12);
      });
      y += fila;
    }
  };
  titulo('Antecedentes generales');
  kv([
    ['Fecha', fechaCl(c.fecha)], ['Hora', c.hora || ''],
    ['Buque / faena', c.buque], ['Empresa', c.empresa],
    ['Patente camión', c.patente_camion], ['Patente rampla', c.patente_rampla || 'Sin rampla'],
    ['Conductor', c.conductor], ['Inspecciona', c.inspector],
    ['Origen', c.origen], ['Destino', c.destino],
  ]);

  // Tabla genérica con encabezado azul.
  const tabla = (cab: { t: string; w: number; c?: boolean }[], filas: { celdas: string[]; rojo?: boolean }[]) => {
    const h = 17;
    const encabezado = () => {
      let x = M;
      doc.setFillColor(...AZUL); doc.rect(M, y, AN, h, 'F');
      doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor(255, 255, 255);
      cab.forEach((k) => { texto(k.t, k.c ? x + k.w / 2 : x + 5, y + 11.5, k.c ? { align: 'center' } : {}); x += k.w; });
      y += h;
    };
    salto(h * 2); encabezado();
    filas.forEach((f) => {
      if (y + h > PIE) { doc.addPage(); y = M; encabezado(); }
      let x = M;
      doc.setDrawColor(...BORDE); doc.setLineWidth(0.6);
      cab.forEach((k, i) => {
        doc.rect(x, y, k.w, h);
        doc.setFont('helvetica', k.c && f.celdas[i] ? 'bold' : 'normal'); doc.setFontSize(8.5);
        doc.setTextColor(...(f.rojo && (i === 0 || f.celdas[i] === 'X') ? ROJO : [28, 37, 38] as [number, number, number]));
        const t = doc.splitTextToSize(f.celdas[i] || '', k.w - 8)[0] || '';
        texto(t, k.c ? x + k.w / 2 : x + 5, y + 11.5, k.c ? { align: 'center' } : {});
        x += k.w;
      });
      y += h;
    });
  };

  titulo('Documentos');
  tabla([{ t: 'Documento', w: AN - 180 }, { t: 'Estado', w: 90, c: true }, { t: 'Vencimiento', w: 90, c: true }],
    (c.documentos || []).map((d: any) => ({ celdas: [d.item, DOC[d.estado as keyof typeof DOC] || '—', d.estado === 'na' ? '' : fechaCl(d.vencimiento)], rojo: d.estado === 'vencido' })));

  const secciones: string[] = [];
  (c.respuestas || []).forEach((r: any) => { if (!secciones.includes(r.seccion)) secciones.push(r.seccion); });
  secciones.forEach((s) => {
    titulo(s);
    tabla([{ t: 'Ítem', w: AN - 150 }, { t: 'Sí', w: 50, c: true }, { t: 'No', w: 50, c: true }, { t: 'N/A', w: 50, c: true }],
      (c.respuestas || []).filter((r: any) => r.seccion === s).map((r: any) => ({
        celdas: [r.item, r.valor === 'si' ? 'X' : '', r.valor === 'no' ? 'X' : '', r.valor === 'na' ? 'X' : ''], rojo: esHallazgo(r),
      })));
  });

  // Hallazgos y observaciones.
  const hall = [
    ...(c.respuestas || []).filter(esHallazgo).map((r: any) => `${r.seccion}: ${r.item} (${r.valor === 'si' ? 'Sí' : 'No'})`),
    ...(c.documentos || []).filter((d: any) => d.estado === 'vencido').map((d: any) => `Documento vencido: ${d.item}`),
  ];
  const caja = (t: string, color: [number, number, number]) => {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
    const lineas = doc.splitTextToSize(t, AN - 16);
    const h = lineas.length * 12 + 12;
    salto(h);
    doc.setDrawColor(...BORDE); doc.rect(M, y, AN, h);
    doc.setTextColor(...color); texto(lineas, M + 8, y + 15);
    y += h;
  };
  titulo(`Hallazgos (${hall.length})`);
  caja(hall.length ? hall.map((h) => '• ' + h).join('\n') : 'Sin hallazgos.', hall.length ? ROJO : VERDE);
  titulo('Observaciones');
  caja(c.observaciones || 'Sin observaciones', [28, 37, 38]);

  // Firmas.
  salto(60); y += 44;
  doc.setDrawColor(154, 169, 189); doc.line(M + 20, y, M + AN / 2 - 30, y); doc.line(M + AN / 2 + 30, y, W - M - 20, y);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(91, 107, 128);
  texto(c.inspector || 'Inspecciona', M + AN / 4, y + 12, { align: 'center' });
  texto('V°B° Prevención de Riesgos', M + (AN * 3) / 4, y + 12, { align: 'center' });

  // Pie en cada hoja.
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i);
    doc.setDrawColor(201, 213, 230); doc.line(M, ALTO - 22, W - M, ALTO - 22);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(91, 107, 128);
    texto(`Puerto Ventana S.A. · Prevención de Riesgos · R-001-PEM · ${c.folio || ''}`, M, ALTO - 10);
    texto(`Página ${i} de ${n}`, W - M, ALTO - 10, { align: 'right' });
  }
  const buf = new Uint8Array(doc.output('arraybuffer'));
  let s = '';
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return btoa(s);
}
