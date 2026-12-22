import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { EDITORES, CIERRE, txt, fechaLocal, moduloHabilitado, limpiarDatos, limpiarArchivos } from './helpers.ts';
import { flujo, estadoDe } from './flujo.ts';

// Investigación de Incidentes: única puerta de entrada a los expedientes.
// Cada llamada revisa primero la habilitación comercial y después el permiso de la persona.
const BLOQUEO = 'En implementación';
const SECCIONES = {
  antecedentes: 'Antecedentes generales',
  observacion: 'Cuadro de observación',
  recoleccion: 'Recolección de información',
  equipo: 'Equipo investigador',
  declaraciones: 'Declaraciones',
};
const CON_DATOS = ['antecedentes', 'observacion', 'recoleccion'];
const VERSIONES = { p011: 'P-011-SGI v12', r1: 'R1-P-011-SGI', r2: 'R2-P-011-SGI v07', r3: 'Recolección de información v05' };
const no404 = (e) => (e.status === 404 ? null : Promise.reject(e));
const json = (d, status = 200) => Response.json(d, { status });

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return json({ error: 'Debes iniciar sesión' }, 401);
    // La cuenta compartida de vigilantes solo registra sus tareas de turno.
    if (user.perfil === 'vigilante' && user.role !== 'admin') return json({ error: 'Tu perfil no tiene acceso a este módulo' }, 403);
    const body = await req.json().catch(() => ({}));
    const accion = txt(body.accion, 40);
    const svc = base44.asServiceRole.entities;

    const habilitado = await moduloHabilitado(svc, user);
    if (!habilitado) return accion === 'estado' ? json({ habilitado: false }) : json({ error: BLOQUEO, bloqueado: true }, 403);

    const admin = user.role === 'admin';
    const mail = String(user.email || '').toLowerCase();
    const autor = txt(user.full_name || user.email, 200);
    const Exp = svc.ExpedienteInvestigacion;
    const Decl = svc.DeclaracionInvestigacion;
    const editorTotal = EDITORES.includes(mail);
    const cierra = CIERRE.includes(mail);
    const acceso = (e) => admin || editorTotal || (e.equipo_emails || []).includes(mail);
    const audit = (expediente_id, que, detalle) => svc.AuditoriaInvestigacion.create({
      expediente_id, accion: que, detalle: txt(detalle, 500), usuario: autor, email: mail, fecha: new Date().toISOString(),
    });

    if (accion === 'estado' || accion === 'iniciar') {
      const incidente_id = txt(body.incidente_id, 60);
      if (!incidente_id) return json({ error: 'Falta el incidente' }, 400);
      // Una investigación eliminada por Jefatura no cuenta: el incidente puede investigarse de nuevo.
      const primero = async () => (await Exp.filter({ incidente_id }, { sort: 'created_date', limit: 50 })).items.find((x) => !x.eliminado?.motivo);
      const previo = await primero();
      // Todo el personal con sesión puede iniciar la investigación de cualquier incidente.
      const puede_iniciar = true;
      if (accion === 'estado') {
        return json({ habilitado: true, puede_iniciar, expediente: previo ? { id: previo.id, folio: previo.folio, acceso: acceso(previo) } : null });
      }
      if (previo) return json({ ok: true, id: previo.id, existente: true });
      const inc = await svc.ReporteIncidente.get(incidente_id).catch(no404);
      if (!inc) return json({ error: 'Incidente no encontrado' }, 404);
      if (inc.anulado) return json({ error: 'El reporte está anulado' }, 409);

      const nuevo = await Exp.create({
        incidente_id,
        incidente_folio: inc.folio || '',
        folio: inc.folio ? inc.folio.replace(/^INC/, 'INV') : 'INV-' + crypto.randomUUID().slice(0, 8).toUpperCase(),
        estado: 'en_investigacion',
        versiones: VERSIONES,
        responsable: autor,
        responsable_email: mail,
        equipo: [{ nombre: autor, cargo: '', rol: '', email: mail }],
        equipo_emails: [mail],
        antecedentes: {}, observacion: {}, recoleccion: {}, evidencias: [], secciones_listas: [],
      });
      // Si dos personas iniciaron a la vez, se conserva el expediente más antiguo.
      const vigente = await primero();
      if (vigente && vigente.id !== nuevo.id) {
        await Exp.delete(nuevo.id);
        return json({ ok: true, id: vigente.id, existente: true });
      }
      await audit(nuevo.id, 'Investigación iniciada', `Vinculada al incidente ${inc.folio || incidente_id}`);
      return json({ ok: true, id: nuevo.id });
    }

    if (accion === 'lista') {
      const resumen = (e) => ({ id: e.id, folio: e.folio, incidente_folio: e.incidente_folio, estado: estadoDe(e), responsable: e.responsable, created_date: e.created_date });
      const [propios, asignados] = await Promise.all([
        Exp.filter(admin ? {} : { equipo_emails: mail }, { sort: '-created_date', limit: 100 }),
        Exp.filter({ 'acciones.responsable_email': mail }, { sort: '-created_date', limit: 100 }),
      ]);
      const vigente = (e) => !e.eliminado?.motivo;
      const mias = asignados.items.filter(vigente).flatMap((e) => (e.acciones || []).filter((a) => a.responsable_email === mail)
        .map((a) => ({ ...a, expediente_id: e.id, folio: e.folio, estado_expediente: estadoDe(e) })));
      // Las eliminadas solo las ve Jefatura, para poder restaurarlas.
      const eliminadas = cierra
        ? (await Exp.filter({}, { sort: '-created_date', limit: 100 })).items.filter((e) => !vigente(e)).map((e) => ({ ...resumen(e), eliminado: e.eliminado }))
        : [];
      return json({ expedientes: propios.items.filter(vigente).map(resumen), acciones: mias, eliminadas, es_validador: editorTotal, puede_cerrar: cierra });
    }

    const id = txt(body.id, 60);
    if (!id) return json({ error: 'Falta el expediente' }, 400);
    const exp = await Exp.get(id).catch(no404);
    if (!exp) return json({ error: 'Expediente no encontrado' }, 404);
    const responsableDe = accion === 'accion_avance' && (exp.acciones || []).some((a) => a.id === body.accion_id && a.responsable_email === mail);
    if (!acceso(exp) && !responsableDe) return json({ error: 'No integras el equipo investigador de este expediente' }, 403);
    // Una investigación eliminada queda en solo lectura para Jefatura, que puede restaurarla; nadie más la abre.
    if (exp.eliminado?.motivo) {
      if (!cierra) return json({ error: 'Esta investigación fue eliminada por Jefatura' }, 404);
      if (!['obtener', 'restaurar'].includes(accion)) return json({ error: 'La investigación está eliminada: restáurala para hacer cambios' }, 409);
    }

    const originador = exp.responsable_email === mail;
    const res = await flujo({ sr: base44.asServiceRole, Exp, exp, id, mail, autor, admin, audit, json, corrige: originador || editorTotal, validador: editorTotal, cierra }, accion, body);
    if (res) return res;

    // Antecedentes, observación, recolección, evidencias y declaraciones siguen abiertos hasta el cierre definitivo,
    // para sumar lo que se recopile dentro del plazo de 72 horas hábiles sin crear un expediente nuevo.
    if (['guardar', 'completar', 'evidencias', 'declaracion', 'anular_declaracion'].includes(accion) && estadoDe(exp) === 'cerrado') {
      return json({ error: 'El expediente está cerrado: sus secciones quedan en solo lectura' }, 409);
    }

    if (accion === 'obtener') {
      const [incidente, decl, hist] = await Promise.all([
        svc.ReporteIncidente.get(exp.incidente_id).catch(no404),
        Decl.filter({ expediente_id: id }, { sort: 'created_date', limit: 200 }),
        svc.AuditoriaInvestigacion.filter({ expediente_id: id }, { sort: '-created_date', limit: 200 }),
      ]);
      return json({
        expediente: { ...exp, estado: estadoDe(exp) }, incidente, declaraciones: decl.items, historial: hist.items,
        gestiona_equipo: admin || exp.responsable_email === mail,
        corrige: (originador || editorTotal) && estadoDe(exp) !== 'cerrado',
        es_equipo: acceso(exp), es_validador: editorTotal, puede_cerrar: cierra, es_admin: admin, mail,
      });
    }

    if (accion === 'guardar') {
      if (!CON_DATOS.includes(body.seccion)) return json({ error: 'Sección no válida' }, 400);
      const datos = limpiarDatos(body.datos);
      if (JSON.stringify(datos).length > 80000) return json({ error: 'La sección supera el tamaño permitido' }, 400);
      const antes = exp[body.seccion] || {};
      const cambios = Object.keys({ ...antes, ...datos }).filter((k) => JSON.stringify(antes[k] ?? '') !== JSON.stringify(datos[k] ?? ''));
      if (!cambios.length) return json({ ok: true, sin_cambios: true });
      await Exp.update(id, { [body.seccion]: datos });
      await audit(id, `Sección guardada: ${SECCIONES[body.seccion]}`, `Campos modificados: ${cambios.join(', ')}`);
      return json({ ok: true });
    }

    if (accion === 'completar') {
      if (!SECCIONES[body.seccion]) return json({ error: 'Sección no válida' }, 400);
      const listas = (exp.secciones_listas || []).filter((s) => s !== body.seccion);
      if (body.lista) listas.push(body.seccion);
      await Exp.update(id, { secciones_listas: listas });
      await audit(id, `${body.lista ? 'Sección marcada completa' : 'Sección reabierta'}: ${SECCIONES[body.seccion]}`, '');
      return json({ ok: true });
    }

    if (accion === 'evidencias') {
      const evidencias = limpiarArchivos(body.evidencias);
      await Exp.update(id, { evidencias });
      await audit(id, 'Levantamiento fotográfico actualizado', `${evidencias.length} archivo(s)`);
      return json({ ok: true });
    }

    if (accion === 'equipo') {
      if (!admin && exp.responsable_email !== mail) return json({ error: 'Solo quien inició la investigación o Jefatura modifica el equipo' }, 403);
      const equipo = (Array.isArray(body.equipo) ? body.equipo : []).slice(0, 20)
        .map((p) => ({ nombre: txt(p?.nombre, 200).trim(), cargo: txt(p?.cargo, 200), rol: txt(p?.rol, 60), email: txt(p?.email, 200).trim().toLowerCase() }))
        .filter((p) => p.nombre);
      const equipo_emails = [...new Set([exp.responsable_email, ...equipo.map((p) => p.email)].filter(Boolean))];
      await Exp.update(id, { equipo, equipo_emails });
      await audit(id, 'Equipo investigador actualizado', equipo.map((p) => p.nombre).join(', '));
      return json({ ok: true });
    }

    if (accion === 'declaracion') {
      const d = body.declaracion && typeof body.declaracion === 'object' ? body.declaracion : {};
      const datos = limpiarDatos(d.datos);
      const nombre = txt([datos.nombres, datos.apellido_paterno, datos.apellido_materno].filter(Boolean).join(' ').trim(), 300);
      if (!nombre) return json({ error: 'Falta el nombre del declarante' }, 400);
      const reg = { tipo: d.tipo === 'afectado' ? 'afectado' : 'testigo', nombre, datos, adjuntos: limpiarArchivos(d.adjuntos) };
      if (!reg.adjuntos.length) return json({ error: 'Adjunta el archivo o la fotografía de la declaración original firmada' }, 400);
      if (d.id) {
        const prev = await Decl.get(txt(d.id, 60)).catch(no404);
        if (!prev || prev.expediente_id !== id) return json({ error: 'Declaración no encontrada' }, 404);
        if (prev.anulada) return json({ error: 'La declaración está anulada y no admite cambios' }, 409);
        await Decl.update(prev.id, reg);
        await audit(id, 'Declaración actualizada', nombre);
      } else {
        await Decl.create({ expediente_id: id, ...reg, anulada: false, registrada_por: autor, registrada_email: mail, fecha: fechaLocal(new Date()) });
        await audit(id, 'Declaración registrada', nombre);
      }
      return json({ ok: true });
    }

    if (accion === 'anular_declaracion') {
      const motivo = txt(body.motivo, 500).trim();
      if (!motivo) return json({ error: 'Falta el motivo de la anulación' }, 400);
      const prev = await Decl.get(txt(body.declaracion_id, 60)).catch(no404);
      if (!prev || prev.expediente_id !== id) return json({ error: 'Declaración no encontrada' }, 404);
      await Decl.update(prev.id, { anulada: true, anulacion: { motivo, usuario: autor, fecha: new Date().toISOString() } });
      await audit(id, 'Declaración anulada', `${prev.nombre}: ${motivo}`);
      return json({ ok: true });
    }

    return json({ error: 'Acción no válida' }, 400);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}