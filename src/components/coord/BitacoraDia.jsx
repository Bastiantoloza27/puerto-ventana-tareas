import { useState } from "react";
import { Loader2, Trash2, Pencil, Lock } from "lucide-react";
import { base44 } from "@/api/base44Client";
import useLista from "@/hooks/useLista";
import { card, now, today } from "@/lib/apr";
import { attempt } from "@/lib/safe";
import { inp, btnP, btnS, notaPrivada, LECTORES_RESERVADAS, LECTORES_BITACORA } from "@/lib/coord";

// Bitácora del día: cada coordinador ve solo sus propias notas.
// Las notas compartidas quedan visibles únicamente para Andrés y Marco.
export default function BitacoraDia({ user }) {
  const [fecha, setFecha] = useState(today());
  const [txt, setTxt] = useState("");
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState(null);
  const notas = useLista("NotaBitacora", { fecha }, { sort: "-hora", limit: 100 });
  const admin = user.role === "admin";
  const puede = (n) => admin || n.created_by_id === user.id;

  const add = async () => {
    if (!txt.trim()) return;
    setBusy(true);
    const privada = notaPrivada(user.email);
    const ok = await attempt(() => base44.entities.NotaBitacora.create({
      fecha, hora: now(), texto: txt.trim(), autor: user.full_name || user.email, autor_email: user.email,
      privada, lectores: privada ? LECTORES_RESERVADAS : LECTORES_BITACORA,
    }), null, "No se pudo guardar la nota");
    if (ok) { setTxt(""); notas.refresh(); }
    setBusy(false);
  };
  const save = async (n) => {
    if (!edit?.texto.trim()) return;
    setBusy(true);
    const ok = await attempt(() => base44.entities.NotaBitacora.update(n.id, { texto: edit.texto.trim() }), "Nota actualizada", "No se pudo guardar el cambio");
    setBusy(false);
    if (ok) { setEdit(null); notas.refresh(); }
  };
  const del = (n) => confirm("¿Eliminar esta nota?") && attempt(async () => { await base44.entities.NotaBitacora.delete(n.id); notas.refresh(); }, null, "No se pudo eliminar");

  return (
    <div className={card + " p-4 flex flex-col gap-3"}>
      <div className="flex justify-between items-start gap-2">
        <div className="min-w-0">
          <span className="font-heading text-lg">Bitácora del día</span>
          <p className="text-xs text-[#6b7778]">Ves tus notas y las que estén compartidas contigo.</p>
        </div>
        <input type="date" value={fecha} onChange={(e) => e.target.value && setFecha(e.target.value)} className="text-xs border border-[#cdd4d4] rounded px-2 py-1 bg-white" />
      </div>
      <div className="flex gap-2">
        <textarea value={txt} onChange={(e) => setTxt(e.target.value)} rows={2} placeholder="¿Qué avanzaste, gestionaste o acordaste?" className={inp} />
        <button onClick={add} disabled={busy || !txt.trim()} className={btnP + " self-end"}>{busy && <Loader2 className="w-4 h-4 animate-spin" />}Anotar</button>
      </div>
      {!notas.items.length && <span className="text-sm text-[#6b7778]">Sin anotaciones para este día.</span>}
      <ul className="flex flex-col divide-y divide-[#eef1f1]">
        {notas.items.map((n) => (
          <li key={n.id} className="py-2 flex gap-3">
            <span className="font-mono text-xs text-[#2a64b8] pt-0.5 w-11 flex-none">{n.hora}</span>
            {edit?.id === n.id ? (
              <div className="flex-1 flex flex-col gap-2">
                <textarea value={edit.texto} onChange={(e) => setEdit({ ...edit, texto: e.target.value })} rows={2} className={inp} autoFocus />
                <div className="flex gap-2">
                  <button onClick={() => save(n)} disabled={busy || !edit.texto.trim()} className={btnP}>{busy && <Loader2 className="w-4 h-4 animate-spin" />}Guardar</button>
                  <button onClick={() => setEdit(null)} className={btnS}>Cancelar</button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex-1 min-w-0">
                  <span className="text-sm whitespace-pre-wrap">{n.texto}</span>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#6b7778] mt-0.5">
                    <span>{n.created_by_id === user.id ? "Tú" : n.autor || "Coordinación"}</span>
                    {n.privada && <span className="inline-flex items-center gap-1 text-[#7a5d0e]"><Lock className="w-3 h-3" />Reservada</span>}
                  </div>
                </div>
                {puede(n) && (
                  <div className="flex items-start gap-1.5">
                    <button onClick={() => setEdit({ id: n.id, texto: n.texto })} aria-label="Editar nota" className="opacity-60 hover:opacity-100"><Pencil className="w-3.5 h-3.5 text-[#16386a]" /></button>
                    <button onClick={() => del(n)} aria-label="Eliminar nota" className="opacity-60 hover:opacity-100"><Trash2 className="w-3.5 h-3.5 text-[#9b3b2e]" /></button>
                  </div>
                )}
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}