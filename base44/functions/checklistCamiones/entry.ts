import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { txt, json, fechaOk, avisarArea, cargarRegistro, esPropio } from '../../shared/registros.ts';
import { pdfCamion, nombrePdfCamion } from '../../shared/camionPdf.ts';
import { cruzarConBase } from '../../shared/flota.ts';

// Checklist de camiones R-001-PEM para porteo (buque a bodega). Se registra a demanda; fecha y hora las fija el servidor.
const INVERSOS = ['Fugas de aire o líquidos', 'Sobre dimensión'];
const esHallazgo = (r: any) => (INVERSOS.includes(r.item) ? r.valor === 'si' : r.valor === 'no');
// Ítems que admiten "no aplica" (acordado con Prevención): Baliza, Pértiga y Luz de pértiga, y todo Estiba y Carga.
// El resto de Luces y las secciones de arriba son normativas: solo Sí o No.
const SECCIONES_NA = ['Elementos de estiba', 'Estado de la carga'];
const ITEMS_NA = ['Baliza', 'Pértiga', 'Luz de pértiga buena'];
const admiteNa = (r: any) => SECCIONES_NA.includes(r.seccion) || (r.seccion === 'Luces de equipos y micas' && ITEMS_NA.includes(r.item));
const CAMPOS = [['buque', 'Buque / faena'], ['patente_camion', 'Patente camión'], ['empresa', 'Empresa de transporte'], ['origen', 'Origen'], ['destino', 'Destino'], ['conductor', 'Nombre conductor']];

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return json({ error: 'Debes iniciar sesión' }, 401);
    // La cuenta compartida de vigilantes solo registra sus tareas de turno.
    if (user.perfil === 'vigilante' && user.role !== 'admin') return json({ error: 'Tu perfil no tiene acceso a este módulo' }, 403);
    // Abierto a todo el personal; Jefatura y coordinadores supervisan todos los registros.
    const panel = user.role === 'admin' || !!user.coordinador;

    const body = await req.json().catch(() => ({}));
    const sr = base44.asServiceRole;
    const C = sr.entities.ChecklistCamion;
    const mail = String(user.email || '').toLowerCase();

    if (body.accion === 'listar') {
      const q: Record<string, unknown> = panel ? {} : { inspector_email: mail };
      const desde = fechaOk(body.desde), hasta = fechaOk(body.hasta);
      if (desde || hasta) q.fecha = { ...(desde ? { $gte: desde } : {}), ...(hasta ? { $lte: hasta } : {}) };
      const { items } = await C.filter(q, { sort: '-created_date', limit: 200 });
      return json({ items });
    }

    // Un checklist puntual (enlace del correo) y su PDF: Jefatura, coordinadores o quien lo registró.
    if (body.accion === 'obtener' || body.accion === 'pdf') {
      const c = await cargarRegistro(C, body.id);
      if (!c) return json({ error: 'Checklist no encontrado' }, 404);
      if (!panel && !esPropio(c, 'inspector_email', mail)) return json({ error: 'No tienes acceso a este checklist' }, 403);
      if (body.accion === 'obtener') return json({ item: c });
      return json({ base64: await pdfCamion(c), filename: nombrePdfCamion(c) });
    }

    if (body.accion === 'registrar') {
      const d = body.datos || {};
      const datos: Record<string, any> = {};
      CAMPOS.forEach(([k]) => { datos[k] = txt(d[k], 200); });
      datos.patente_camion = datos.patente_camion.toUpperCase();
      datos.patente_rampla = txt(d.patente_rampla, 20).toUpperCase();
      datos.respuestas = (Array.isArray(d.respuestas) ? d.respuestas : []).slice(0, 80)
        .map((r: any) => ({ seccion: txt(r?.seccion, 80), item: txt(r?.item, 120), valor: r?.valor }))
        .map((r: any) => ({ ...r, valor: ['si', 'no'].includes(r.valor) || (r.valor === 'na' && admiteNa(r)) ? r.valor : '' }));
      datos.documentos = (Array.isArray(d.documentos) ? d.documentos : []).slice(0, 20)
        .map((x: any) => ({ item: txt(x?.item, 120), estado: ['vigente', 'vencido', 'na'].includes(x?.estado) ? x.estado : '', vencimiento: fechaOk(x?.vencimiento) }));
      datos.observaciones = txt(d.observaciones, 4000);
      datos.resultado = ['aprobado', 'rechazado'].includes(d.resultado) ? d.resultado : '';
      // Base de camiones y conductores: las fechas registradas por la Jefatura mandan sobre lo marcado a mano.
      const base = await cruzarConBase(sr, datos, d.base || {}).catch((e) => { console.error('Cruce con la base no realizado:', e?.message); return null; });
      if (base) datos.documentos = base.documentos;

      const falta = CAMPOS.filter(([k]) => !datos[k]).map(([, l]) => l);
      if (!datos.respuestas.length || datos.respuestas.some((r: any) => !r.valor)) falta.push('Ítems sin responder');
      if (datos.documentos.some((x: any) => !x.estado)) falta.push('Documentos sin estado');
      if (!datos.resultado) falta.push('Resultado (aprobado o rechazado)');
      if (falta.length) return json({ error: 'Faltan datos: ' + falta.join(', ') }, 400);

      const ahora = new Date();
      datos.fecha = ahora.toLocaleDateString('en-CA', { timeZone: 'America/Santiago' });
      datos.hora = ahora.toLocaleTimeString('es-CL', { timeZone: 'America/Santiago', hour: '2-digit', minute: '2-digit', hour12: false });
      datos.hallazgos = datos.respuestas.filter(esHallazgo).length + datos.documentos.filter((x: any) => x.estado === 'vencido').length;
      const item = await C.create({
        ...datos,
        folio: 'CAM-' + datos.fecha.replace(/-/g, '') + '-' + crypto.randomUUID().slice(0, 4).toUpperCase(),
        inspector: txt(user.full_name || user.email, 200),
        inspector_email: mail,
      });
      const detalle = [
        ...datos.respuestas.filter(esHallazgo).map((r: any) => `${r.seccion}: ${r.item} (${r.valor === 'si' ? 'Sí' : 'No'})`),
        ...datos.documentos.filter((x: any) => x.estado === 'vencido').map((x: any) => `Documento vencido: ${x.item}`),
      ];
      // Evidencia del conductor (licencia, cédula y antecedentes a esta fecha): solo la ve la Jefatura.
      if (base?.conductor) {
        const cd = base.conductor;
        await sr.entities.EvidenciaPorteo.create({
          checklist_id: item.id, folio: item.folio, conductor_id: cd.id, conductor: cd.nombre, rut: cd.rut || '',
          licencia: cd.documentos?.licencia || {}, carnet: cd.documentos?.carnet || {}, antecedentes: cd.documentos?.antecedentes || {},
          registrado_por: item.inspector,
        }).catch((e) => console.error('Evidencia del conductor no guardada:', e?.message));
      }
      if (detalle.length && datos.documentos.some((x: any) => x.estado === 'vencido')) detalle.unshift('ALERTA: incumplimiento para porteo por documentos vencidos');
      // PDF adjunto; si no se pudo generar, la copia sale igual sin él.
      const pdf = await pdfCamion(item).catch((e) => { console.error('PDF no generado:', e?.message); return null; });
      await avisarArea(sr, 'ChecklistCamionRegistrado', {
        id: item.id, folio: item.folio, fecha: datos.fecha, hora: datos.hora, buque: datos.buque, patente_camion: datos.patente_camion,
        patente_rampla: datos.patente_rampla || 'Sin rampla', empresa: datos.empresa, origen: datos.origen, destino: datos.destino,
        conductor: datos.conductor, inspector: item.inspector, resultado: datos.resultado === 'aprobado' ? 'APROBADO' : 'RECHAZADO',
        hallazgos: detalle.length ? detalle.join(' · ') : 'Sin hallazgos', observaciones: datos.observaciones || 'Sin observaciones',
      }, pdf ? [{ filename: nombrePdfCamion(item), content: pdf }] : undefined);
      return json({ item });
    }

    return json({ error: 'Acción no válida' }, 400);
  } catch (error) {
    return json({ error: error.message }, 500);
  }
}