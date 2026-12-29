import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, FileUp, Loader2, Save, Trash2, CheckCircle2, AlertTriangle } from "lucide-react";
import GuiaCarga from "@/components/flota/GuiaCarga";
import { flota, subirPrivado, DOCS_VEHICULO, DOCS_CONDUCTOR, ROL, estadoDoc } from "@/lib/flota";

const IN = "min-h-[44px] rounded-md border border-[#cdd4d4] bg-white px-2.5 text-sm text-[#1c2526] w-full";

// Carga rápida: la Jefatura sube varios documentos juntos, el sistema lee cada uno (tipo, patente o persona, vencimiento)
// y arma o actualiza la base. Antes de guardar se revisa lo leído.
export default function CargaRapida({ onClose }) {
  const qc = useQueryClient();
  const ref = useRef(null);
  const [filas, setFilas] = useState([]);
  const [guardando, setGuardando] = useState(false);
  const [resultado, setResultado] = useState(null);
  const upd = (key, cambios) => setFilas((p) => p.map((f) => (f.key === key ? { ...f, ...cambios } : f)));

  const agregar = async (files) => {
    const nuevas = [...(files || [])].slice(0, 30).map((file) => ({ key: crypto.randomUUID(), file, nombreArchivo: file.name, estado: "leyendo" }));
    setFilas((p) => [...p, ...nuevas]);
    setResultado(null);
    if (ref.current) ref.current.value = "";
    for (const n of nuevas) {
      try {
        const archivo = await subirPrivado(n.file);
        const { lectura } = await flota("leer", { file_uri: archivo.uri }).catch(() => ({ lectura: {} }));
        upd(n.key, { estado: "listo", archivo, ...lectura });
      } catch (e) {
        upd(n.key, { estado: "error", error: e?.message || "No se pudo subir" });
      }
    }
  };

  const falta = (f) => {
    if (f.estado !== "listo") return f.estado === "leyendo" ? "Leyendo…" : f.error;
    if (!f.rol) return "Indica a quién corresponde";
    if (!f.tipo_documento) return "Indica qué documento es";
    if (f.rol === "conductor" ? !(f.nombre || "").trim() && !(f.rut || "").trim() : (f.patente || "").length < 4) return f.rol === "conductor" ? "Falta el nombre" : "Falta la patente";
    if (!f.vence) return "Falta la fecha de vencimiento";
    return "";
  };
  const listas = filas.filter((f) => !falta(f));
  const leyendo = filas.some((f) => f.estado === "leyendo");

  const guardar = async () => {
    setGuardando(true);
    const r = await flota("cargar_lote", { filas: listas.map(({ rol, tipo_documento, patente, subtipo, nombre, rut, vence, emision, clase, empresa, archivo }) => ({ rol, tipo_documento, patente, subtipo, nombre, rut, vence, emision, clase, empresa, archivo })) })
      .catch((e) => ({ resultado: [{ ok: false, error: e?.response?.data?.error || e.message }] }));
    setGuardando(false);
    setResultado(r.resultado || []);
    const guardadas = new Set(listas.filter((_, i) => r.resultado?.[i]?.ok).map((f) => f.key));
    setFilas((p) => p.filter((f) => !guardadas.has(f.key)));
    qc.invalidateQueries({ queryKey: ["flota"] });
  };

  return (
    <div className="flex flex-col gap-3 max-w-3xl">
      <GuiaCarga />
      <button onClick={onClose} className="self-start inline-flex items-center gap-1.5 text-sm text-[#2a64b8] hover:underline"><ArrowLeft className="w-4 h-4" /> Volver a la base</button>
      <h2 className="font-heading text-2xl text-[#16386a]">Carga rápida de documentos</h2>
      <p className="text-sm text-[#4b5b70] -mt-1">Sube permisos de circulación, revisiones técnicas, SOAP, licencias, cédulas o certificados de antecedentes (PDF o foto). El sistema lee cada uno y crea o actualiza el tracto, el acoplado o el conductor. Revisa lo leído antes de guardar.</p>
      <input ref={ref} type="file" multiple accept="application/pdf,image/*" className="hidden" onChange={(e) => agregar(e.target.files)} />
      <button onClick={() => ref.current?.click()} className="min-h-[52px] rounded-xl border-2 border-dashed border-[#9fb3cf] bg-white text-[#16386a] hover:border-[#2a64b8] text-sm font-semibold inline-flex items-center justify-center gap-2">
        <FileUp className="w-5 h-5" /> Elegir documentos
      </button>

      {resultado && (
        <div className="rounded-xl bg-white border border-[#dde5e4] p-3 text-sm flex flex-col gap-1">
          {resultado.map((r, i) => (
            <div key={i} className={"flex items-start gap-2 " + (r.ok ? "text-[#1f6b40]" : "text-[#9b2c1f]")}>
              {r.ok ? <CheckCircle2 className="w-4 h-4 mt-0.5 flex-none" /> : <AlertTriangle className="w-4 h-4 mt-0.5 flex-none" />}
              <span>{r.ok ? `${ROL[r.rol]} ${r.nombre}: ${r.nuevo ? "creado" : "actualizado"}` : `${r.nombre || "Documento"}: ${r.error}`}</span>
            </div>
          ))}
        </div>
      )}

      {filas.map((f) => {
        const msg = falta(f);
        const opciones = f.rol === "conductor" ? DOCS_CONDUCTOR : f.rol ? DOCS_VEHICULO : [...DOCS_VEHICULO, ...DOCS_CONDUCTOR];
        const est = estadoDoc(f.vence);
        return (
          <div key={f.key} className="rounded-xl bg-white border border-[#dde5e4] p-3 flex flex-col gap-2">
            <div className="flex items-center gap-2">
              {f.estado === "leyendo" && <Loader2 className="w-4 h-4 animate-spin text-[#2a64b8] flex-none" />}
              <span className="text-sm font-medium text-[#16386a] truncate flex-1">{f.nombreArchivo}</span>
              {f.vence && <span className={"text-[11px] font-medium px-2 py-0.5 rounded-md flex-none " + est.cls}>{est.txt}</span>}
              <button onClick={() => setFilas((p) => p.filter((x) => x.key !== f.key))} className="p-2 text-[#6b7778] hover:text-[#9b2c1f]" aria-label="Quitar"><Trash2 className="w-4 h-4" /></button>
            </div>
            {f.estado === "listo" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select value={f.rol || ""} onChange={(e) => upd(f.key, { rol: e.target.value, tipo_documento: (e.target.value === "conductor") === DOCS_CONDUCTOR.some(([k]) => k === f.tipo_documento) ? f.tipo_documento : "" })} className={IN}>
                  <option value="">¿De quién es?</option>
                  {Object.entries(ROL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
                <select value={f.tipo_documento || ""} onChange={(e) => upd(f.key, { tipo_documento: e.target.value })} className={IN}>
                  <option value="">¿Qué documento es?</option>
                  {opciones.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
                {f.rol === "conductor" ? <>
                  <input value={f.nombre || ""} onChange={(e) => upd(f.key, { nombre: e.target.value })} placeholder="Nombre completo" className={IN} />
                  <input value={f.rut || ""} onChange={(e) => upd(f.key, { rut: e.target.value.toUpperCase() })} placeholder="RUT" className={IN} />
                </> : (
                  <input value={f.patente || ""} onChange={(e) => upd(f.key, { patente: e.target.value.toUpperCase() })} placeholder="Patente" className={IN + " uppercase"} />
                )}
                <label className="flex items-center gap-2 text-xs text-[#4b5b70]">Vigente hasta
                  <input type="date" value={f.vence || ""} onChange={(e) => upd(f.key, { vence: e.target.value })} className={IN} />
                </label>
              </div>
            )}
            {msg && f.estado !== "leyendo" && <p className={"text-xs " + (f.estado === "error" ? "text-[#9b2c1f]" : "text-[#8a5a00]")}>{msg}</p>}
          </div>
        );
      })}

      {filas.length > 0 && (
        <button onClick={guardar} disabled={guardando || leyendo || !listas.length} className="min-h-[48px] rounded-md bg-[#16386a] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60">
          {guardando ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Guardar {listas.length} documento{listas.length === 1 ? "" : "s"} en la base
        </button>
      )}
    </div>
  );
}
