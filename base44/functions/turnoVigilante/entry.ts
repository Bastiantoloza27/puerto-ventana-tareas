import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Turno de vigilantes con la cuenta compartida.
// accion "lista": nombres de los vigilantes del equipo oficial (Integrante), sin la cuenta compartida.
// accion "abrir": registra quién abrió el turno, en qué puesto y desde qué equipo (solo Jefatura lo lee).
const txt = (v, n) => String(v ?? '').trim().slice(0, n);
const json = (d, status = 200) => Response.json(d, { status });
// Cuenta compartida de los vigilantes: no es una persona, no aparece en la lista.
const CUENTA_COMPARTIDA = 'vigilantes@pvsa.cl';

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return json({ error: 'Debes iniciar sesión' }, 401);
    if (user.role !== 'admin' && user.perfil !== 'vigilante') return json({ error: 'Solo para vigilantes' }, 403);
    const body = await req.json().catch(() => ({}));
    const sr = base44.asServiceRole.entities;
    const mail = String(user.email || '').toLowerCase();

    const r = await sr.Integrante.filter({ perfil: 'vigilante' }, { sort: 'nombre', limit: 50 });
    const items = Array.isArray(r) ? r : r?.items || [];
    const nombres = items
      .filter((i) => ![mail, CUENTA_COMPARTIDA].includes(String(i.email || '').toLowerCase()))
      .map((i) => txt(i.nombre, 120))
      .filter(Boolean);

    if (body.accion === 'lista') {
      // Con fecha y turno, también quién eligió Jefatura para ese turno (si ya eligió).
      const f = txt(body.fecha, 10);
      const t = txt(body.turno, 2);
      let asignado = null;
      if (/^\d{4}-\d{2}-\d{2}$/.test(f) && ['T1', 'T2', 'T3'].includes(t)) {
        const rr = await sr.RolVigilante.filter({ fecha: f, turno: t }, { limit: 1 });
        const rec = (Array.isArray(rr) ? rr : rr?.items || [])[0];
        asignado = rec?.asignado && nombres.includes(rec.asignado) ? rec.asignado : null;
      }
      return json({ nombres, asignado });
    }

    if (body.accion === 'abrir') {
      const vigilante = txt(body.vigilante, 120);
      if (!nombres.includes(vigilante)) return json({ error: 'Elige un vigilante de la lista' }, 400);
      const fecha = txt(body.fecha, 10);
      const turno = txt(body.turno, 2);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !['T1', 'T2', 'T3'].includes(turno)) return json({ error: 'Fecha o turno inválido' }, 400);
      const d = body.dispositivo && typeof body.dispositivo === 'object' ? body.dispositivo : {};
      const ip = txt(req.headers.get('cf-connecting-ip') || String(req.headers.get('x-forwarded-for') || '').split(',')[0], 60);
      const rec = await sr.AperturaTurnoVigilante.create({
        fecha, turno, vigilante,
        puesto: txt(body.puesto, 80),
        cuenta_email: mail,
        inicio: new Date().toISOString(),
        dispositivo_id: txt(d.id, 60),
        tipo_equipo: txt(d.tipo, 40),
        sistema: txt(d.sistema, 60),
        navegador: txt(d.navegador, 60),
        pantalla: txt(d.pantalla, 30),
        ip,
        user_agent: txt(req.headers.get('user-agent'), 300),
      });
      return json({ id: rec.id });
    }

    return json({ error: 'Acción no válida' }, 400);
  } catch (error) {
    return json({ error: error.message }, 500);
  }
}
