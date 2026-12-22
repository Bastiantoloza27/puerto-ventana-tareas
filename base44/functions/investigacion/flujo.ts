import { txt, limpiarArchivos } from './helpers.ts';
import { avisarArea } from '../../shared/registros.ts';

// Etapas finales del P-011: relato, árbol de causas, plan de acciones, seguimiento,
// validación de Jefatura y cierre. El Comité Paritario conduce su investigación legal por separado,
// por eso la validación y el cierre dentro de la plataforma quedan solo a cargo de Jefatura.
export const estadoDe = (e) => (!e.estado || e.estado === 'en_curso' ? 'en_investigacion' : e.estado);
const fecha = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? v : '');
const lista = (v) => (Array.isArray(v) ? v : []);
const ahora = () => new Date().toISOString();

function hayCiclo(hechos) {
  const mapa = Object.fromEntries(hechos.map((h) => [h.id, h.antecedentes.map((a) => a.id)]));
  const marca = {};
  const visitar = (id) => {
    if (marca[id] === 1) return true;
    if (marca[id] === 2) return false;
    marca[id] = 1;
    for (const a of mapa[id] || []) if (visitar(a)) return true;
    marca[id] = 2;
    return false;
  };
  return hechos.some((h) => visitar(h.id));
}

export async function flujo(c, accion, body) {
  const { sr, Exp, exp, id, mail, autor, admin, audit, json, corrige, validador, cierra } = c;
  const soloJefatura = () => (validador ? null : json({ error: 'La validación y el cierre los realiza solo Jefatura' }, 403));
  // Cerrar como "no amerita investigación" y eliminar o restaurar: Jefatura y la administración autorizada.
  const soloCierre = () => (cierra ? null : json({ error: 'Solo Jefatura cierra sin investigación o elimina investigaciones' }, 403));
  const est = estadoDe(exp);
  // Relato, árbol y causas: el equipo los edita en investigación; quien originó el expediente
  // y la Jefatura con edición transversal pueden corregirlos en cualquier etapa hasta el cierre.
  const editaInforme = () => ((corrige && est !== 'cerrado') ? null : (soloEquipo() || exigir('en_investigacion')));
  const equipo = admin || (exp.equipo_emails || []).includes(mail);
  const soloEquipo = () => (equipo ? null : json({ error: 'Solo el equipo investigador realiza esta acción' }, 403));
  const exigir = (...e) => (e.includes(est) ? null : json({ error: 'La acción no corresponde al estado actual del expediente' }, 409));
  const acciones = exp.acciones || [];

  if (accion === 'relato') {
    const err = editaInforme(); if (err) return err;
    const previos = Object.fromEntries((exp.analisis?.hechos || []).map((h) => [h.id, h]));
    const hechos = lista(body.hechos).slice(0, 100)
      .map((h) => ({ id: txt(h?.id, 60) || crypto.randomUUID(), texto: txt(h?.texto, 1000).trim(), tipo: h?.tipo === 'permanente' ? 'permanente' : 'variacion' }))
      .filter((h) => h.texto);
    const ids = new Set(hechos.map((h) => h.id));
    hechos.forEach((h) => { h.antecedentes = (previos[h.id]?.antecedentes || []).filter((a) => ids.has(a.id)); });
    const final_id = ids.has(exp.analisis?.final_id) ? exp.analisis.final_id : '';
    await Exp.update(id, { analisis: { relato: txt(body.relato, 20000), hechos, final_id } });
    await audit(id, 'Relato y listado de hechos guardados', `${hechos.length} hecho(s)`);
    return json({ ok: true });
  }

  if (accion === 'arbol') {
    const err = editaInforme(); if (err) return err;
    const hechos = exp.analisis?.hechos || [];
    const ids = new Set(hechos.map((h) => h.id));
    const enl = body.enlaces && typeof body.enlaces === 'object' ? body.enlaces : {};
    const nuevos = hechos.map((h) => ({
      ...h,
      antecedentes: lista(enl[h.id]).slice(0, 20).map((a) => ({ id: txt(a?.id, 60), aparente: !!a?.aparente })).filter((a) => ids.has(a.id) && a.id !== h.id),
    }));
    if (hayCiclo(nuevos)) return json({ error: 'El árbol tiene un ciclo: un hecho no puede terminar siendo antecedente de sí mismo' }, 400);
    const final_id = ids.has(body.final_id) ? body.final_id : '';
    await Exp.update(id, { analisis: { ...(exp.analisis || {}), hechos: nuevos, final_id } });
    await audit(id, 'Árbol de causas guardado', `${nuevos.reduce((n, h) => n + h.antecedentes.length, 0)} vínculo(s)`);
    return json({ ok: true });
  }

  // Análisis de causas "no aplica" (por ejemplo, patología propia sin factor organizacional): con motivo,
  // el informe se envía sin listado de hechos, árbol, causas ni medidas. El relato final sigue siendo obligatorio.
  if (accion === 'analisis_no_aplica') {
    const err = editaInforme(); if (err) return err;
    const activo = !!body.activo;
    const motivo = txt(body.motivo, 2000).trim();
    if (activo && !motivo) return json({ error: 'Indica el motivo por el que el análisis de causas no aplica' }, 400);
    await Exp.update(id, { analisis_na: activo ? { activo: true, motivo, usuario: autor, email: mail, fecha: ahora() } : { activo: false } });
    await audit(id, activo ? 'Análisis de causas marcado como no aplica' : 'Análisis de causas vuelve a ser obligatorio', motivo);
    return json({ ok: true });
  }

  if (accion === 'causas') {
    const err = editaInforme(); if (err) return err;
    const hechoIds = new Set((exp.analisis?.hechos || []).map((h) => h.id));
    const causas = lista(body.causas).slice(0, 100)
      .map((x) => ({ id: txt(x?.id, 60) || crypto.randomUUID(), hecho_id: txt(x?.hecho_id, 60), codigo: txt(x?.codigo, 8), glosa: txt(x?.glosa, 500), detalle: txt(x?.detalle, 500) }))
      .filter((x) => x.codigo && hechoIds.has(x.hecho_id));
    const causaIds = new Set(causas.map((x) => x.id));
    const previas = Object.fromEntries(acciones.map((a) => [a.id, a]));
    const plan = lista(body.acciones).slice(0, 100)
      .map((a) => ({
        ...(previas[a?.id] || {}),
        id: txt(a?.id, 60) || crypto.randomUUID(),
        causa_id: causaIds.has(a?.causa_id) ? a.causa_id : '',
        medida: txt(a?.medida, 2000).trim(),
        tipo: a?.tipo === 'preventiva' ? 'preventiva' : 'correctiva',
        relacionada: txt(a?.relacionada, 300),
        responsable: txt(a?.responsable, 200).trim(),
        responsable_email: txt(a?.responsable_email, 200).trim().toLowerCase(),
        plazo: fecha(a?.plazo),
        estado: previas[a?.id]?.estado || 'pendiente',
      }))
      .filter((a) => a.medida)
      .map((a, i) => ({ ...a, numero: i + 1 }));
    await Exp.update(id, { causas, acciones: plan });
    await audit(id, 'Causas y medidas de control guardadas', `${causas.length} causa(s), ${plan.length} medida(s)`);
    return json({ ok: true });
  }

  if (accion === 'enviar_validacion') {
    const err = soloEquipo() || exigir('en_investigacion'); if (err) return err;
    const a = exp.analisis || {};
    const faltan = [];
    const sinAnalisis = !!exp.analisis_na?.activo;
    if (!String(a.relato || '').trim()) faltan.push('relato final');
    if (!sinAnalisis) {
      if (!(a.hechos || []).length) faltan.push('listado de hechos');
      if (!a.final_id) faltan.push('último hecho del árbol de causas');
      if (!(exp.causas || []).length) faltan.push('causas codificadas');
      if (!acciones.length) faltan.push('medidas de control');
    }
    if (acciones.some((x) => !x.responsable || !x.plazo || !x.causa_id)) faltan.push('causa, responsable y plazo en cada medida');
    // Con trabajador lesionado el formato corporativo exige identificarlo; sin daños a personas no se exige.
    // Si los datos del trabajador están en "No aplica" (sin personas lesionadas, o marcado a mano), tampoco.
    const inc = await sr.entities.ReporteIncidente.get(exp.incidente_id).catch(() => null);
    const at = exp.antecedentes || {};
    const hubo = at.hubo_lesionados || (inc?.afectados_tipo === 'ninguno' ? 'no' : inc?.afectados_tipo ? 'si' : '');
    const naTrab = typeof at.na_trabajador === 'boolean' ? at.na_trabajador : hubo === 'no';
    if (!naTrab && ['stp', 'ctp', 'grave', 'fatal', 'trayecto'].includes(inc?.tipo_confirmado || inc?.tipo)) {
      if (!String(at.nombre || '').trim() || !String(at.run || '').trim()) faltan.push('nombre y R.U.N. del trabajador lesionado');
    }
    // Las declaraciones no son obligatorias; lo obligatorio es el registro de Jefatura sobre si hubo o no.
    if (!exp.decl_autorizacion?.resultado) faltan.push('registro de Jefatura sobre si hubo o no declaraciones');
    if (faltan.length) return json({ error: 'Falta completar: ' + faltan.join(', ') }, 400);
    const ronda = (exp.ronda_informe || 0) + 1;
    await Exp.update(id, { estado: 'pendiente_validacion', ronda_informe: ronda });
    await audit(id, 'Informe enviado a validación de Jefatura', `Ronda ${ronda}`);
    return json({ ok: true });
  }

  if (accion === 'validar_informe' || accion === 'verificar_cierre') {
    const etapa = accion === 'validar_informe' ? 'informe' : 'cierre';
    const err = soloJefatura() || exigir(etapa === 'informe' ? 'pendiente_validacion' : 'pendiente_verificacion'); if (err) return err;
    const rol = 'jefatura';
    const resultado = body.resultado === 'observado' ? 'observado' : 'aprobado';
    const obs = txt(body.observaciones, 2000).trim();
    if (resultado === 'observado' && !obs) return json({ error: 'Indica las observaciones para devolver' }, 400);
    if (etapa === 'cierre' && resultado === 'aprobado' && acciones.some((x) => x.estado !== 'verificada')) {
      return json({ error: 'Hay medidas correctivas pendientes o sin verificar' }, 409);
    }
    const ronda = etapa === 'informe' ? exp.ronda_informe || 1 : exp.ronda_cierre || 1;
    const v = { etapa, ronda, rol, resultado, usuario: autor, email: mail, fecha: ahora(), observaciones: obs };
    // Sin medidas de control no hay nada que seguir ni verificar: al validar el informe, el expediente se cierra.
    const sinMedidas = etapa === 'informe' && !acciones.length;
    const estado = resultado === 'observado'
      ? (etapa === 'informe' ? 'en_investigacion' : 'en_seguimiento')
      : (etapa === 'informe' ? (sinMedidas ? 'cerrado' : 'informe_validado') : 'cerrado');
    await Exp.update(id, { validaciones: [...(exp.validaciones || []), v], estado, ...(estado === 'cerrado' ? { cerrado_en: v.fecha } : {}) });
    const que = etapa === 'informe' ? 'informe de investigación' : 'cierre definitivo';
    await audit(id, `${resultado === 'aprobado' ? 'Aprobado' : 'Observado'} por Jefatura: ${que}`, obs);
    if (estado === 'cerrado' && sinMedidas) await audit(id, 'Expediente cerrado al validar el informe: no tiene medidas de control', '');
    // El informe final se remite solo al equipo de Prevención de Riesgos, para control interno.
    if (resultado === 'aprobado') {
      const enviado = await avisarArea(sr, 'InformeInvestigacion', {
        folio: exp.folio || '', incidente: exp.incidente_folio || '',
        etapa: etapa === 'informe' ? (sinMedidas ? 'Informe validado y expediente cerrado' : 'Informe de investigación validado') : 'Expediente cerrado',
        detalle: etapa === 'informe'
          ? (sinMedidas ? 'Jefatura validó el informe final de investigación. No tiene medidas de control, por lo que el expediente queda cerrado.' : 'Jefatura validó el informe final de investigación. Comienza el seguimiento de las medidas de control.')
          : 'Jefatura verificó todas las medidas de control y cerró el expediente.',
        relato: String(exp.analisis?.relato || '').slice(0, 3000),
        medidas: String((exp.acciones || []).length), validado_por: autor, obs: obs || 'Sin observaciones',
      });
      await audit(id, enviado ? 'Informe remitido a Prevención de Riesgos' : 'No se pudo remitir el informe a Prevención de Riesgos', '');
    }
    return json({ ok: true, estado });
  }

  if (accion === 'iniciar_seguimiento') {
    const err = soloEquipo() || exigir('informe_validado'); if (err) return err;
    await Exp.update(id, { estado: 'en_seguimiento' });
    await audit(id, 'Seguimiento de acciones correctivas iniciado', `${acciones.length} medida(s)`);
    return json({ ok: true });
  }

  if (accion === 'accion_avance' || accion === 'verificar_accion') {
    const err = exigir('en_seguimiento'); if (err) return err;
    const a = acciones.find((x) => x.id === body.accion_id);
    if (!a) return json({ error: 'Medida no encontrada' }, 404);
    let cambios;
    if (accion === 'accion_avance') {
      if (!equipo && a.responsable_email !== mail) return json({ error: 'Solo el responsable de la medida o el equipo investigador registra avances' }, 403);
      if (['cierre_solicitado', 'verificada'].includes(a.estado)) return json({ error: 'La medida ya tiene su cierre solicitado o verificado' }, 409);
      cambios = {
        ejecucion_fecha: fecha(body.ejecucion_fecha), aplicada: ['si', 'no'].includes(body.aplicada) ? body.aplicada : '',
        razones: txt(body.razones, 2000), avance_obs: txt(body.avance_obs, 2000), evidencias: limpiarArchivos(body.evidencias), estado: 'en_ejecucion',
      };
      if (body.solicitar) {
        if (!cambios.ejecucion_fecha) return json({ error: 'Indica la fecha real de implementación' }, 400);
        if (cambios.aplicada !== 'si') return json({ error: 'Para solicitar el cierre la medida debe estar aplicada' }, 400);
        if (!cambios.evidencias.length) return json({ error: 'Adjunta al menos una evidencia de ejecución' }, 400);
        cambios.estado = 'cierre_solicitado';
        cambios.solicitud = { usuario: autor, email: mail, fecha: ahora(), obs: cambios.avance_obs };
      }
    } else {
      if (!validador) return json({ error: 'Solo Jefatura verifica las medidas' }, 403);
      if (a.estado !== 'cierre_solicitado') return json({ error: 'La medida no tiene un cierre solicitado' }, 409);
      const ok = body.resultado !== 'rechazada';
      const obs = txt(body.observaciones, 2000).trim();
      if (!ok && !obs) return json({ error: 'Indica por qué no se verifica la medida' }, 400);
      cambios = { estado: ok ? 'verificada' : 'en_ejecucion', verificacion: { resultado: ok ? 'verificada' : 'rechazada', usuario: autor, email: mail, fecha: ahora(), obs } };
    }
    await Exp.update(id, { acciones: acciones.map((x) => (x.id === a.id ? { ...x, ...cambios } : x)) });
    const etiqueta = accion === 'verificar_accion'
      ? (cambios.estado === 'verificada' ? 'Medida verificada' : 'Medida no verificada')
      : (cambios.estado === 'cierre_solicitado' ? 'Cierre de medida solicitado' : 'Avance de medida registrado');
    await audit(id, `${etiqueta}: N° ${a.numero}`, cambios.verificacion?.obs || cambios.avance_obs || '');
    return json({ ok: true });
  }

  // Jefatura registra si hubo o no declaraciones: requisito para enviar el informe a validación.
  if (accion === 'autorizar_declaraciones') {
    const err = soloJefatura(); if (err) return err;
    if (est === 'cerrado') return json({ error: 'El expediente está cerrado' }, 409);
    if (!['hubo', 'no_hubo'].includes(body.resultado)) return json({ error: 'Indica si hubo o no declaraciones' }, 400);
    const reg = { resultado: body.resultado, obs: txt(body.observaciones, 1000).trim(), usuario: autor, email: mail, fecha: ahora() };
    await Exp.update(id, { decl_autorizacion: reg });
    await audit(id, `Jefatura registró: ${reg.resultado === 'hubo' ? 'hubo declaraciones' : 'no hubo declaraciones'}`, reg.obs);
    return json({ ok: true });
  }

  // Jefatura cierra el expediente sin investigación cuando el caso no lo amerita, con motivo obligatorio.
  if (accion === 'no_amerita') {
    const err = soloCierre(); if (err) return err;
    if (est === 'cerrado') return json({ error: 'El expediente ya está cerrado' }, 409);
    const motivo = txt(body.motivo, 2000).trim();
    if (!motivo) return json({ error: 'Indica el motivo por el que no amerita investigación' }, 400);
    const fecha = ahora();
    await Exp.update(id, { estado: 'cerrado', cerrado_en: fecha, no_amerita: { motivo, usuario: autor, email: mail, fecha, estado_previo: est } });
    await audit(id, 'Expediente cerrado: no amerita investigación', motivo);
    // Se deja constancia en el seguimiento del reporte original, visible para quien reportó.
    const inc = await sr.entities.ReporteIncidente.get(exp.incidente_id).catch(() => null);
    if (inc) {
      const d = new Date();
      const f = d.toLocaleDateString('en-CA', { timeZone: 'America/Santiago' });
      const h = d.toLocaleTimeString('en-GB', { timeZone: 'America/Santiago', hour: '2-digit', minute: '2-digit' });
      await sr.entities.ReporteIncidente.update(inc.id, {
        seguimiento: [...(inc.seguimiento || []), { fecha: f, hora: h, texto: `Investigación cerrada: no amerita investigación. ${motivo}`, autor, estado: inc.estado }].slice(-300),
      }).catch(() => null);
    }
    return json({ ok: true });
  }

  if (accion === 'reabrir_no_amerita') {
    const err = soloCierre(); if (err) return err;
    if (est !== 'cerrado' || !exp.no_amerita?.motivo) return json({ error: 'El expediente no fue cerrado como "no amerita investigación"' }, 409);
    await Exp.update(id, { estado: exp.no_amerita.estado_previo || 'en_investigacion', cerrado_en: '', no_amerita: {} });
    await audit(id, 'Expediente reabierto (se deja sin efecto el cierre por no amerita investigación)', exp.no_amerita.motivo);
    return json({ ok: true });
  }

  // Jefatura elimina una investigación de las listas (con motivo). Se conserva completa y se puede restaurar.
  if (accion === 'eliminar') {
    const err = soloCierre(); if (err) return err;
    if (exp.eliminado?.motivo) return json({ error: 'La investigación ya está eliminada' }, 409);
    const motivo = txt(body.motivo, 1000).trim();
    if (!motivo) return json({ error: 'Indica el motivo para eliminar la investigación' }, 400);
    await Exp.update(id, { eliminado: { motivo, usuario: autor, email: mail, fecha: ahora() } });
    await audit(id, 'Investigación eliminada de las listas', motivo);
    return json({ ok: true });
  }

  if (accion === 'restaurar') {
    const err = soloCierre(); if (err) return err;
    if (!exp.eliminado?.motivo) return json({ error: 'La investigación no está eliminada' }, 409);
    await Exp.update(id, { eliminado: {} });
    await audit(id, 'Investigación restaurada', exp.eliminado.motivo);
    return json({ ok: true });
  }

  if (accion === 'solicitar_cierre_final') {
    const err = soloEquipo() || exigir('en_seguimiento'); if (err) return err;
    const sin = acciones.filter((x) => x.estado !== 'verificada').length;
    if (sin) return json({ error: `Hay ${sin} medida(s) pendientes o sin verificar` }, 409);
    const ronda = (exp.ronda_cierre || 0) + 1;
    await Exp.update(id, { estado: 'pendiente_verificacion', ronda_cierre: ronda });
    await audit(id, 'Verificación final solicitada a Jefatura', `Ronda ${ronda}`);
    return json({ ok: true });
  }

  return null;
}