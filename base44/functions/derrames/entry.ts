import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { txt, json, fechaOk, num, avisarArea } from '../../shared/registros.ts';

// Fichas de inspección y control de inventario de los equipos de control de derrames
// (fuente: LISTAS DE VERIFICACIÓN EMERGENCIAS, versión 01). Los ítems los fija el servidor.
const FICHAS: Record<string, [string, string[]]> = {
  bomba_vacio: ['Bomba de vacío', ['Nivel combustible', 'Nivel de aceite motor', 'Baterías', 'Conexiones', 'Estructura', 'Neumáticos', 'Estado general']],
  bomba_hidraulica: ['Bomba hidráulica', ['Nivel combustible', 'Nivel aceite de motor', 'Nivel aceite hidráulico', 'Baterías', 'Conexiones', 'Estructura', 'Neumáticos', 'Estado general']],
  estanque_vacio: ['Estanque de vacío', ['Estanque', 'Escotillas', 'Conexiones', 'Flexibles', 'Neumáticos', 'Freno de estacionamiento', 'Estado general']],
  barrera: ['Barrera control de derrames', ['Forro de lona', 'Relleno', 'Cadenas', 'Grilletes', 'Uniones de aluminio', 'Carrete', 'Cabo y maniobra de arrastre (zeta)']],
};
const E = 'Equipos', R = 'Elementos de recuperación';
const INVENTARIO: [string, string, number, string][] = [
  [E, 'Barrera de aprox. 1 m de alto, con francobordo y falda; carrete montado sobre estructura para enrollar manga, accionado hidráulicamente', 200, 'm'],
  [E, 'Bomba de presión hidráulica montada sobre carro de arrastre de un eje dos ruedas', 1, 'un'],
  [E, 'Bomba de vacío montada sobre carro de arrastre de un eje dos ruedas', 1, 'un'],
  [E, 'Bomba hidráulica sumergible', 1, 'un'],
  [E, 'Tanque acumulador de residuos de 2.000 lts, montado sobre chasis móvil con un eje dos ruedas', 1, 'un'],
  [E, 'Estanque colapsable tipo piscina de 8.000 lts, con su caja de transporte y accesorios', 1, 'un'],
  [E, 'Boyas inflables tipo pera', 2, 'un'],
  [E, 'Boyas inflables cilíndricas', 5, 'un'],
  [E, 'Maniobra de 4 estrobos 5/8 para izaje, con sus ganchos', 1, 'un'],
  [E, 'Manguera tipo bombero 75 mm x 20 mts', 1, 'un'],
  [E, 'Lanza de aluminio para succionar derrames', 1, 'un'],
  [E, 'Extintor PQS 10 kg', 1, 'un'],
  [R, 'Tambores de dispersante de 800 lts aprox.', 4, 'tambores'],
  [R, 'Sacos de Petsorbaids', 10, 'sacos'],
  [R, 'Paquetes de paños absorbentes de 200 paños c/u', 2, 'paquetes'],
  [R, 'Paquetes de mangas absorbentes tipo boom 3M (4 mangas de 3 mts por paquete, 12 mts por paquete)', 10, 'paquetes'],
];
const SIGLA: Record<string, string> = { bomba_vacio: 'BV', bomba_hidraulica: 'BH', estanque_vacio: 'EV', barrera: 'BA', inventario: 'INV' };
const ETQ: Record<string, string> = { bueno: 'BUENO', regular: 'REGULAR', malo: 'MALO', presente: 'Presente', faltante: 'Faltante', danado: 'Dañado' };
const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return json({ error: 'Debes iniciar sesión' }, 401);
    // La cuenta compartida de vigilantes solo registra sus tareas de turno.
    if (user.perfil === 'vigilante' && user.role !== 'admin') return json({ error: 'Tu perfil no tiene acceso a este módulo' }, 403);
    // Abierto a todo el personal: registran todos. Jefatura y coordinadores supervisan todos los registros.
    const supervisor = user.role === 'admin' || !!user.coordinador;

    const body = await req.json().catch(() => ({}));
    const sr = base44.asServiceRole;
    const D = sr.entities.InspeccionDerrame;
    const mail = String(user.email || '').toLowerCase();

    if (body.accion === 'listar') {
      const q: Record<string, unknown> = supervisor ? {} : { inspector_email: mail };
      if (SIGLA[body.tipo]) q.tipo = body.tipo;
      const desde = fechaOk(body.desde), hasta = fechaOk(body.hasta);
      if (desde || hasta) q.fecha = { ...(desde ? { $gte: desde } : {}), ...(hasta ? { $lte: hasta } : {}) };
      const insp = txt(body.inspector, 100);
      if (supervisor && insp) q.inspector = { $regex: escRe(insp), $options: 'i' };
      const { items } = await D.filter(q, { sort: '-created_date', limit: 200 });
      return json({ items, supervisor });
    }

    if (body.accion === 'registrar') {
      const tipo = String(body.tipo || '');
      if (!SIGLA[tipo]) return json({ error: 'Subcategoría no válida' }, 400);
      const d = body.datos || {};
      const env = Array.isArray(d.items) ? d.items : [];
      const inv = tipo === 'inventario';
      const items = inv
        ? INVENTARIO.map(([bloque, item, esperada, unidad], i) => ({
          bloque, item, esperada, unidad,
          encontrada: num(env[i]?.encontrada),
          estado: ['presente', 'faltante', 'danado'].includes(env[i]?.estado) ? env[i].estado : '',
          obs: txt(env[i]?.obs, 500),
        }))
        : FICHAS[tipo][1].map((item, i) => ({
          item, estado: ['bueno', 'regular', 'malo'].includes(env[i]?.estado) ? env[i].estado : '', obs: txt(env[i]?.obs, 500),
        }));
      const firma_nombre = txt(d.firma_nombre, 200);
      const falta: string[] = [];
      const sinEstado = items.filter((x) => !x.estado).length;
      if (sinEstado) falta.push(`${sinEstado} ítem(s) sin estado`);
      if (inv) {
        const sinCant = items.filter((x: any) => x.encontrada === null).length;
        if (sinCant) falta.push(`${sinCant} ítem(s) sin cantidad encontrada`);
      }
      if (!firma_nombre || !d.firmado) falta.push('Nombre y firma del inspector');
      if (falta.length) return json({ error: 'Faltan datos: ' + falta.join(', ') }, 400);

      const ahora = new Date();
      const fecha = ahora.toLocaleDateString('en-CA', { timeZone: 'America/Santiago' });
      const hora = ahora.toLocaleTimeString('es-CL', { timeZone: 'America/Santiago', hour: '2-digit', minute: '2-digit', hour12: false });
      const resumen = items.reduce((r: Record<string, number>, x) => ({ ...r, [x.estado]: (r[x.estado] || 0) + 1 }), {});
      const equipo = inv ? 'Inventario control de derrames' : FICHAS[tipo][0];
      const item = await D.create({
        folio: `DER-${SIGLA[tipo]}-${fecha.replace(/-/g, '')}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`,
        tipo, equipo, fecha, hora, items, resumen,
        observaciones: txt(d.observaciones, 4000),
        firma_nombre, firmado_en: ahora.toISOString(),
        inspector: txt(user.full_name || user.email, 200), inspector_email: mail,
      });
      const linea = (x: any) => inv
        ? `${x.item}: ${ETQ[x.estado]} (esperado ${x.esperada} ${x.unidad}, encontrado ${x.encontrada})${x.obs ? ` · ${x.obs}` : ''}`
        : `${x.item}: ${ETQ[x.estado]}${x.obs ? ` · ${x.obs}` : ''}`;
      const enviado = await avisarArea(sr, 'FichaEquipoDerrame', {
        titulo: inv ? 'Inventario control de derrames' : `Ficha de inspección ${equipo}`,
        folio: item.folio, equipo, fecha, hora, inspector: item.inspector, firma: firma_nombre,
        resumen: inv
          ? `${resumen.presente || 0} presentes · ${resumen.faltante || 0} faltantes · ${resumen.danado || 0} dañados`
          : `${resumen.bueno || 0} bueno · ${resumen.regular || 0} regular · ${resumen.malo || 0} malo`,
        detalle: items.map(linea).join(' | '),
        observaciones: item.observaciones || 'Sin observaciones',
      });
      await D.update(item.id, { correo_enviado: enviado });
      return json({ item: { ...item, correo_enviado: enviado } });
    }

    return json({ error: 'Acción no válida' }, 400);
  } catch (error) {
    return json({ error: error.message }, 500);
  }
}