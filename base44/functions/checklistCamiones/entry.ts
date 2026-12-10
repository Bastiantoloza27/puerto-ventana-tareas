import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { txt, json, fechaOk, avisarArea } from '../../shared/registros.ts';

// Checklist de camiones R-001-PEM para porteo (buque a bodega). Se registra a demanda; fecha y hora las fija el servidor.
const INVERSOS = ['Fugas de aire o líquidos', 'Sobre dimensión'];
const esHallazgo = (r: any) => (INVERSOS.includes(r.item) ? r.valor === 'si' : r.valor === 'no');
const CAMPOS = [['buque', 'Buque / faena'], ['patente_camion', 'Patente camión'], ['empresa', 'Empresa de transporte'], ['origen', 'Origen'], ['destino', 'Destino'], ['conductor', 'Nombre conductor']];

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return json({ error: 'Debes iniciar sesión' }, 401);
    const panel = user.role === 'admin' || !!user.coordinador;
    if (!panel && user.perfil !== 'inspector') return json({ error: 'Sin acceso a este módulo' }, 403);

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

    if (body.accion === 'registrar') {
      const d = body.datos || {};
      const datos: Record<string, any> = {};
      CAMPOS.forEach(([k]) => { datos[k] = txt(d[k], 200); });
      datos.patente_camion = datos.patente_camion.toUpperCase();
      datos.patente_rampla = txt(d.patente_rampla, 20).toUpperCase();
      datos.respuestas = (Array.isArray(d.respuestas) ? d.respuestas : []).slice(0, 80)
        .map((r: any) => ({ seccion: txt(r?.seccion, 80), item: txt(r?.item, 120), valor: ['si', 'no'].includes(r?.valor) ? r.valor : '' }));
      datos.documentos = (Array.isArray(d.documentos) ? d.documentos : []).slice(0, 20)
        .map((x: any) => ({ item: txt(x?.item, 120), estado: ['vigente', 'vencido', 'na'].includes(x?.estado) ? x.estado : '', vencimiento: fechaOk(x?.vencimiento) }));
      datos.observaciones = txt(d.observaciones, 4000);
      datos.resultado = ['aprobado', 'rechazado'].includes(d.resultado) ? d.resultado : '';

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
      await avisarArea(sr, 'ChecklistCamionRegistrado', {
        folio: item.folio, fecha: datos.fecha, hora: datos.hora, buque: datos.buque, patente_camion: datos.patente_camion,
        patente_rampla: datos.patente_rampla || 'Sin rampla', empresa: datos.empresa, origen: datos.origen, destino: datos.destino,
        conductor: datos.conductor, inspector: item.inspector, resultado: datos.resultado === 'aprobado' ? 'APROBADO' : 'RECHAZADO',
        hallazgos: detalle.length ? detalle.join(' · ') : 'Sin hallazgos', observaciones: datos.observaciones || 'Sin observaciones',
      });
      return json({ item });
    }

    return json({ error: 'Acción no válida' }, 400);
  } catch (error) {
    return json({ error: error.message }, 500);
  }
}