import { chipCls } from "@/lib/apr";
import { inp } from "@/lib/coord";
import R3Tabla from "@/components/investigacion/R3Tabla";

const SN = [["si", "Sí"], ["no", "No"]];

// Una pregunta del formulario de recolección, según su tipo.
export default function R3Pregunta({ p, v, set }) {
  const val = v[p.k];
  const lista = Array.isArray(val) ? val : [];
  const alternar = (o) => set(p.k, lista.includes(o) ? lista.filter((x) => x !== o) : [...lista, o]);
  const elegir = (o) => set(p.k, val === o ? "" : o);
  return (
    <div className="flex flex-col gap-2">
      <div className="text-sm"><span className="font-mono text-xs text-[#2a64b8] mr-1.5">{p.n}</span>{p.t}</div>
      {p.tipo === "sn" && <div className="flex gap-2">{SN.map(([k, l]) => <button key={k} type="button" onClick={() => elegir(k)} className={chipCls(val === k)}>{l}</button>)}</div>}
      {p.tipo === "uno" && <div className="flex flex-wrap gap-2">{p.ops.map((o) => <button key={o} type="button" onClick={() => elegir(o)} className={chipCls(val === o) + " text-left"}>{o}</button>)}</div>}
      {p.tipo === "varios" && <div className="flex flex-wrap gap-2">{p.ops.map((o) => <button key={o} type="button" onClick={() => alternar(o)} className={chipCls(lista.includes(o)) + " text-left"}>{o}</button>)}</div>}
      {p.tipo === "tabla" && <R3Tabla p={p} v={v} set={set} />}
      {p.tipo === "texto" && <input value={val || ""} onChange={(e) => set(p.k, e.target.value)} className={inp} />}
      {p.otro && <input value={v[p.k + "_otro"] || ""} onChange={(e) => set(p.k + "_otro", e.target.value)} placeholder="Otros (especificar)" className={inp} />}
    </div>
  );
}