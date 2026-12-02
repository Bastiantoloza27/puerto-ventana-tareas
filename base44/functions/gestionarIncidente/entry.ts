import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Gestión de Coordinación: estado, clasificación, gestiones del P-011, comentarios y anulación.
// El reporte original del asesor no se puede modificar desde aquí.
const TIPOS = ['cuasi', 'stp', 'ctp', 'grave', 'fatal', 'trayecto', 'danio', 'ambiental', 'falla'];
const ESTADOS = ['recibido', 'en_revision', 'en_seguimiento', 'cerrado'];
const ESTADOS_GESTION = ['pendiente', 'cumplida', 'no_aplica'];
const EST_TXT = { recibido: 'Recibido', en_revision: 'En revisión', en_seguimiento: 'En seguimiento', cerrado: 'Cerrado' };
const txt = (v, n) => String(v ?? '').slice(0, n);

const fechaLocal = (d) => d.toLocaleDateString('en-CA', { timeZone: 'America/Santiago' });
const horaLocal = (d) => d.toLocaleTimeString('en-GB', { timeZone: 'America/Santiago', hour: '2-digit', minute: '2-digit' });

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Debes iniciar sesión' }, { status: 401 });
    const admin = user.role === 'admin';
    if (!admin && !user.coordinador) {
      return Response.json({ error: 'Solo Coordinación y Jefatura gestionan incidentes' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const { id, gestion, patch, comentario, anular } = body;
    if (!id || typeof id !== 'string') return Response.json({ error: 'Falta el reporte' }, { status: 400 });

    const svc = base44.asServiceRole.entities;
    const rec = await svc.ReporteIncidente.get(id).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!rec) return Response.json({ error: 'Reporte no encontrado' }, { status: 404 });
    if (rec.anulado) return Response.json({ error: 'El reporte está anulado y no admite cambios' }, { status: 409 });

    const ahora = new Date();
    const f = fechaLocal(ahora);
    const h = horaLocal(ahora);
    const autor = txt(user.full_name || user.email, 200);
    const cambios = {};
    const movimientos = [];

    if (gestion && typeof gestion.clave === 'string' && gestion.clave.trim()) {
      const clave = txt(gestion.clave, 60).trim();
      const estado = ESTADOS_GESTION.includes(gestion.estado) ? gestion.estado : 'pendiente';
      const lista = [...(rec.gestiones || [])];
      const i = lista.findIndex((g) => g.clave === clave);
      const previo = i >= 0 ? lista[i] : null;
      const anterior = previo ? { ...previo } : null;
      if (anterior) delete anterior.historial;
      lista[i >= 0 ? i : lista.length] = {
        clave,
        estado,
        aplica: estado !== 'no_aplica',
        responsable: estado === 'pendiente' ? '' : autor,
        responsable_email: estado === 'pendiente' ? '' : (user.email || '').toLowerCase(),
        fecha_efectiva: estado === 'cumplida' ? txt(gestion.fecha_efectiva, 10) : '',
        hora_efectiva: estado === 'cumplida' ? txt(gestion.hora_efectiva, 5) : '',
        observaciones: txt(gestion.observaciones, 1000),
        registrado_en: ahora.toISOString(),
        historial: [...((previo && previo.historial) || []), ...(anterior ? [anterior] : [])].slice(-20),
      };
      cambios.gestiones = lista;
      const titulo = txt(gestion.titulo, 200) || clave;
      movimientos.push(
        estado === 'cumplida' ? `Gestión cumplida: ${titulo}`
          : estado === 'no_aplica' ? `Gestión marcada no aplica: ${titulo}`
          : `Gestión vuelta a pendiente: ${titulo}`
      );
    }

    if (patch && typeof patch === 'object') {
      if (ESTADOS.includes(patch.estado) && patch.estado !== rec.estado) {
        cambios.estado = patch.estado;
        if (patch.estado === 'cerrado') cambios.cerrado_fecha = f;
        movimientos.push(`Estado: ${EST_TXT[patch.estado]}`);
      }
      if (TIPOS.includes(patch.tipo_confirmado) && patch.tipo_confirmado !== rec.tipo_confirmado) {
        cambios.tipo_confirmado = patch.tipo_confirmado;
        movimientos.push(`Clasificación confirmada: ${patch.tipo_confirmado}`);
      }
    }

    const texto = txt(comentario, 2000).trim();
    if (texto) movimientos.push(texto);

    if (anular) {
      if (!admin) return Response.json({ error: 'Solo Jefatura puede anular reportes' }, { status: 403 });
      const motivo = txt(anular.motivo, 500).trim();
      if (!motivo) return Response.json({ error: 'Falta el motivo de la anulación' }, { status: 400 });
      cambios.anulado = true;
      cambios.anulacion = { motivo, usuario: autor, email: (user.email || '').toLowerCase(), fecha: f, hora: h, registrado_en: ahora.toISOString() };
      movimientos.push(`Reporte anulado: ${motivo}`);
    }

    if (!Object.keys(cambios).length) return Response.json({ ok: true, sin_cambios: true });

    const estadoLog = cambios.estado || rec.estado;
    cambios.seguimiento = [
      ...(rec.seguimiento || []),
      ...movimientos.map((t) => ({ fecha: f, hora: h, texto: t, autor, estado: estadoLog })),
    ].slice(-300);

    await svc.ReporteIncidente.update(id, cambios);
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}