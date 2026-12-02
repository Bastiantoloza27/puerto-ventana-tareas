import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { attempt } from "@/lib/safe";
import { inp, btnS } from "@/lib/coord";
import { inv, ROLES_EQUIPO } from "@/lib/investigacion";
import Bloque from "@/components/investigacion/Bloque";
import SeccionPie from "@/components/investigacion/SeccionPie";

// R2 · Equipo responsable de la investigación. El correo registrado da acceso al expediente.
export default function SecEquipo({ d, refresh }) {
  const e = d.expediente;
  const puede = d.gestiona_equipo;
  const [filas, setFilas] = useState(e.equipo || []);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const cambiar = (i, k, v) => { setFilas((f) => f.map((p, j) => (j === i ? { ...p, [k]: v } : p))); setDirty(true); };
  const guardar = async () => {
    setBusy(true);
    const ok = await attempt(() => inv("equipo", { id: e.id, equipo: filas }), "Equipo actualizado");
    setBusy(false);
    if (ok) { setDirty(false); refresh(); }
  };
  return (
    <div className="flex flex-col gap-6">
      <Bloque titulo="Equipo responsable de la investigación" nota="Según el P-011 investiga el Comité Paritario con apoyo de Prevención de Riesgos. Quien tenga aquí el correo de su cuenta puede abrir y completar este expediente.">
        {filas.map((p, i) => (
          <div key={i} className="grid sm:grid-cols-[1.2fr_1fr_1fr_1.2fr_auto] gap-2 items-center">
            <input disabled={!puede} value={p.nombre || ""} onChange={(x) => cambiar(i, "nombre", x.target.value)} placeholder="Nombre" className={inp} />
            <input disabled={!puede} value={p.cargo || ""} onChange={(x) => cambiar(i, "cargo", x.target.value)} placeholder="Cargo" className={inp} />
            <select disabled={!puede} value={p.rol || ""} onChange={(x) => cambiar(i, "rol", x.target.value)} className={inp}>
              <option value="">Participa como…</option>{ROLES_EQUIPO.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
            <input disabled={!puede} type="email" value={p.email || ""} onChange={(x) => cambiar(i, "email", x.target.value)} placeholder="Correo de su cuenta (opcional)" className={inp} />
            {puede && <button onClick={() => { setFilas((f) => f.filter((_, j) => j !== i)); setDirty(true); }} aria-label="Quitar integrante" className="p-2 rounded-md hover:bg-[#f6e4e0]"><Trash2 className="w-4 h-4 text-[#9b3b2e]" /></button>}
          </div>
        ))}
        {puede
          ? <button onClick={() => setFilas((f) => [...f, { nombre: "", cargo: "", rol: "", email: "" }])} className={btnS + " self-start"}><Plus className="w-4 h-4" /> Agregar integrante</button>
          : <div className="text-xs text-[#6b7778]">Solo quien inició la investigación o Jefatura modifica el equipo.</div>}
      </Bloque>
      <SeccionPie id={e.id} seccion="equipo" lista={(e.secciones_listas || []).includes("equipo")} dirty={dirty} busy={busy} onGuardar={puede ? guardar : null} refresh={refresh} />
    </div>
  );
}