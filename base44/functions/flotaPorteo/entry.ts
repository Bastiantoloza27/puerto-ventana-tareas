import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { txt, json, norm, fechaOk, cargarRegistro } from '../../shared/registros.ts';
import {
  DOCS_VEHICULO, DOCS_CONDUCTOR, normPatente, normRut, limpiarDoc,
  publicoVehiculo, publicoConductor, fichaVehiculo, fichaConductor,
} from '../../shared/flota.ts';

// Base de camiones y conductores para porteo.
// - buscar: todo el personal con acceso al checklist; solo fechas y vigencia, sin archivos.
// - Configuración (base, guardar, leer, cargar lote, archivos y evidencia): solo Jefatura (administradores).
const TIPOS_DOC = [...DOCS_VEHICULO, ...DOCS_CONDUCTOR];
const ROLES = ['tracto', 'acoplado', 'conductor'];
// filter() devuelve { items } y list() devuelve la lista directa: se aceptan ambas formas.
const filas = (r: any) => (Array.isArray(r) ? r : r?.items || []);

const PROMPT = `Eres un asistente que lee documentos chilenos de transporte de carga para armar una base de datos.
Identifica qué documento es y extrae sus datos. tipo_documento debe ser exactamente uno de:
- permiso_circulacion (permiso de circulación del vehículo)
- revision_tecnica (certificado de revisión técnica)
- seguro_obligatorio (SOAP, seguro obligatorio de accidentes personales)
- licencia (licencia de conducir)
- carnet (cédula de identidad)
- antecedentes (certificado de antecedentes)
- otro
rol: "tracto" si el vehículo es tracto camión o camión; "acoplado" si es semirremolque, remolque, rampla o batea; "conductor" si el documento es de una persona.
subtipo: solo para acoplado, "rampla" o "batea" si el documento lo indica; si no, vacío.
patente: la placa patente del vehículo, solo letras y números. nombre: nombre completo de la persona. rut: RUN o RUT con dígito verificador.
vence: fecha de vencimiento o "válido hasta" en formato YYYY-MM-DD. emision: fecha de emisión en YYYY-MM-DD. clase: clase de licencia (por ejemplo A4, A5, B).
empresa: propietario o empresa, si aparece. No inventes datos: deja vacío lo que no se lea con claridad.`;

const ESQUEMA = {
  type: 'object',
  properties: Object.fromEntries(['tipo_documento', 'rol', 'subtipo', 'patente', 'nombre', 'rut', 'vence', 'emision', 'clase', 'empresa'].map((k) => [k, { type: 'string' }])),
};

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return json({ error: 'Debes iniciar sesión' }, 401);
    if (user.perfil === 'vigilante' && user.role !== 'admin') return json({ error: 'Tu perfil no tiene acceso a este módulo' }, 403);
    const jefatura = user.role === 'admin';

    const body = await req.json().catch(() => ({}));
    const accion = txt(body.accion, 30);
    const sr = base44.asServiceRole;
    const V = sr.entities.VehiculoPorteo, C = sr.entities.ConductorPorteo, E = sr.entities.EvidenciaPorteo;
    const quien = txt(user.full_name || user.email, 200);
    const ahora = new Date().toISOString();

    if (accion === 'buscar') {
      const [vs, cs] = (await Promise.all([
        V.filter({ activo: true }, { sort: 'patente', limit: 1000 }),
        C.filter({ activo: true }, { sort: 'nombre', limit: 1000 }),
      ])).map(filas);
      return json({ vehiculos: vs.map(publicoVehiculo), conductores: cs.map(publicoConductor) });
    }

    if (!jefatura) return json({ error: 'Solo la Jefatura puede configurar la base de camiones y conductores' }, 403);

    if (accion === 'base') {
      const [vs, cs] = (await Promise.all([V.list('patente', 1000), C.list('nombre', 1000)])).map(filas);
      return json({ vehiculos: vs.map(fichaVehiculo), conductores: cs.map(fichaConductor) });
    }

    // Une lo que llega con lo guardado: conserva el archivo anterior salvo que llegue uno nuevo o se pida quitarlo.
    const unirDocs = (claves: string[], previos: any = {}, nuevos: any = {}) => Object.fromEntries(claves.map((k) => {
      const n = nuevos?.[k];
      const p = previos?.[k] || {};
      if (!n) return [k, p];
      const limpio: any = limpiarDoc(n, k === 'licencia' ? ['clase'] : []);
      if (!limpio.archivo && !n.quitar_archivo && p.archivo) limpio.archivo = p.archivo;
      const cambio = limpio.vence !== (p.vence || '') || limpio.archivo?.uri !== p.archivo?.uri || limpio.emision !== (p.emision || '') || (limpio.clase || '') !== (p.clase || '');
      limpio.actualizado = cambio ? ahora : p.actualizado || '';
      return [k, limpio];
    }));

    const guardarVehiculo = async (id: string, d: any) => {
      const previo = id ? await cargarRegistro(V, id) : null;
      if (id && !previo) throw new Error('Vehículo no encontrado');
      const tipo = ['tracto', 'acoplado'].includes(d.tipo) ? d.tipo : previo?.tipo;
      const patente = normPatente(d.patente ?? previo?.patente);
      if (!tipo) throw new Error('Indica si es tracto camión o acoplado');
      if (patente.length < 4) throw new Error('Patente no válida');
      const dup = filas(await V.filter({ patente, tipo }, { limit: 2 }));
      if (dup.some((x: any) => x.id !== previo?.id)) throw new Error(`La patente ${patente} ya está registrada como ${tipo === 'tracto' ? 'tracto camión' : 'acoplado'}`);
      const datos = {
        tipo, patente,
        subtipo: tipo === 'acoplado' && ['rampla', 'batea'].includes(d.subtipo) ? d.subtipo : (tipo === 'acoplado' ? previo?.subtipo || '' : ''),
        empresa: txt(d.empresa ?? previo?.empresa, 200), marca: txt(d.marca ?? previo?.marca, 80), modelo: txt(d.modelo ?? previo?.modelo, 80),
        notas: txt(d.notas ?? previo?.notas, 1000), activo: d.activo === undefined ? previo?.activo !== false : !!d.activo,
        documentos: unirDocs(DOCS_VEHICULO, previo?.documentos, d.documentos), actualizado_por: quien,
      };
      return previo ? await V.update(previo.id, datos) : await V.create(datos);
    };

    const guardarConductor = async (id: string, d: any) => {
      const previo = id ? await cargarRegistro(C, id) : null;
      if (id && !previo) throw new Error('Conductor no encontrado');
      const nombre = txt(d.nombre ?? previo?.nombre, 200);
      if (nombre.length < 3) throw new Error('Falta el nombre del conductor');
      const rut = txt(d.rut ?? previo?.rut, 20).toUpperCase();
      if (rut) {
        const items = filas(await C.list('nombre', 1000));
        const otro = items.find((x: any) => x.id !== previo?.id && normRut(x.rut) && normRut(x.rut) === normRut(rut));
        if (otro) throw new Error(`El RUT ${rut} ya está registrado para ${otro.nombre}`);
      }
      const datos = {
        nombre, rut, empresa: txt(d.empresa ?? previo?.empresa, 200), notas: txt(d.notas ?? previo?.notas, 1000),
        activo: d.activo === undefined ? previo?.activo !== false : !!d.activo,
        documentos: unirDocs(DOCS_CONDUCTOR, previo?.documentos, d.documentos), actualizado_por: quien,
      };
      return previo ? await C.update(previo.id, datos) : await C.create(datos);
    };

    if (accion === 'guardar') {
      const id = txt(body.id, 60);
      if (body.entidad === 'vehiculo') return json({ item: fichaVehiculo(await guardarVehiculo(id, body.datos || {})) });
      if (body.entidad === 'conductor') return json({ item: fichaConductor(await guardarConductor(id, body.datos || {})) });
      return json({ error: 'Entidad no válida' }, 400);
    }

    // Lee un documento subido (PDF o foto) y propone sus datos. La Jefatura los revisa antes de guardar.
    if (accion === 'leer') {
      const file_uri = txt(body.file_uri, 500);
      if (!file_uri) return json({ error: 'Falta el archivo' }, 400);
      const { signed_url } = await sr.integrations.Core.CreateFileSignedUrl({ file_uri, expires_in: 600 });
      const r = await sr.integrations.Core.InvokeLLM({ prompt: PROMPT, file_urls: [signed_url], response_json_schema: ESQUEMA });
      const tipo_documento = TIPOS_DOC.includes(r?.tipo_documento) ? r.tipo_documento : '';
      let rol = ROLES.includes(r?.rol) ? r.rol : '';
      if (DOCS_CONDUCTOR.includes(tipo_documento)) rol = 'conductor';
      if (DOCS_VEHICULO.includes(tipo_documento) && rol === 'conductor') rol = '';
      return json({
        lectura: {
          tipo_documento, rol, subtipo: ['rampla', 'batea'].includes(r?.subtipo) ? r.subtipo : '',
          patente: normPatente(r?.patente), nombre: txt(r?.nombre, 200), rut: txt(r?.rut, 20).toUpperCase(),
          vence: fechaOk(r?.vence), emision: fechaOk(r?.emision), clase: txt(r?.clase, 20).toUpperCase(), empresa: txt(r?.empresa, 200),
        },
      });
    }

    // Carga rápida: cada fila es un documento ya revisado; busca el tracto, acoplado o conductor y lo crea si no existe.
    if (accion === 'cargar_lote') {
      const filas = (Array.isArray(body.filas) ? body.filas : []).slice(0, 60);
      const resultado = [];
      for (const f of filas) {
        try {
          const rol = ROLES.includes(f?.rol) ? f.rol : '';
          const tipo_documento = TIPOS_DOC.includes(f?.tipo_documento) ? f.tipo_documento : '';
          if (!rol || !tipo_documento) throw new Error('Falta indicar el documento y a quién corresponde');
          if ((rol === 'conductor') !== DOCS_CONDUCTOR.includes(tipo_documento)) throw new Error('El documento no corresponde a ese registro');
          const doc = { [tipo_documento]: { vence: f.vence, emision: f.emision, clase: f.clase, archivo: f.archivo } };
          if (rol === 'conductor') {
            const items = filas(await C.list('nombre', 1000));
            const existe = (normRut(f.rut) && items.find((x: any) => normRut(x.rut) === normRut(f.rut))) || items.find((x: any) => norm(x.nombre) === norm(f.nombre));
            const r = await guardarConductor(existe?.id || '', { nombre: existe ? undefined : f.nombre, rut: existe?.rut ? undefined : f.rut, empresa: existe?.empresa ? undefined : f.empresa, documentos: doc });
            resultado.push({ ok: true, rol, nombre: r.nombre, nuevo: !existe, documento: tipo_documento });
          } else {
            const patente = normPatente(f.patente);
            const items = filas(await V.filter({ patente, tipo: rol }, { limit: 1 }));
            const existe = items[0];
            const r = await guardarVehiculo(existe?.id || '', { tipo: rol, patente, subtipo: f.subtipo, empresa: existe?.empresa ? undefined : f.empresa, documentos: doc });
            resultado.push({ ok: true, rol, nombre: r.patente, nuevo: !existe, documento: tipo_documento });
          }
        } catch (e) {
          resultado.push({ ok: false, error: e.message, nombre: txt(f?.patente || f?.nombre, 200) });
        }
      }
      return json({ resultado });
    }

    // Abre el archivo de un documento (enlace temporal). Solo Jefatura.
    if (accion === 'archivo') {
      const doc = txt(body.doc, 40);
      if (!TIPOS_DOC.includes(doc)) return json({ error: 'Documento no válido' }, 400);
      const ent = body.entidad === 'vehiculo' ? V : body.entidad === 'conductor' ? C : body.entidad === 'evidencia' ? E : null;
      if (!ent) return json({ error: 'Entidad no válida' }, 400);
      const reg = await cargarRegistro(ent, body.id);
      const uri = body.entidad === 'evidencia' ? reg?.[doc]?.archivo?.uri : reg?.documentos?.[doc]?.archivo?.uri;
      if (!uri) return json({ error: 'No hay archivo cargado para ese documento' }, 404);
      const { signed_url } = await sr.integrations.Core.CreateFileSignedUrl({ file_uri: uri, expires_in: 600 });
      return json({ url: signed_url });
    }

    // Evidencia del conductor guardada con un checklist (licencia, cédula y antecedentes a esa fecha).
    if (accion === 'evidencia') {
      const id = txt(body.checklist_id, 60);
      if (!id) return json({ error: 'Falta el checklist' }, 400);
      const items = filas(await E.filter({ checklist_id: id }, { limit: 1 }));
      const ev = items[0];
      if (!ev) return json({ item: null });
      return json({
        item: {
          id: ev.id, conductor: ev.conductor, rut: ev.rut,
          docs: Object.fromEntries(DOCS_CONDUCTOR.map((k) => [k, { vence: ev[k]?.vence || '', clase: ev[k]?.clase || '', archivo: ev[k]?.archivo?.uri ? ev[k].archivo.name || 'Documento' : '' }])),
        },
      });
    }

    return json({ error: 'Acción no válida' }, 400);
  } catch (error) {
    console.error('flotaPorteo:', error?.message);
    return json({ error: error.message }, error.message?.startsWith('La patente') || error.message?.startsWith('El RUT') || error.message?.startsWith('Falta') || error.message?.includes('no válida') ? 400 : 500);
  }
}
