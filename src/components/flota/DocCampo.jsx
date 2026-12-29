import { useRef, useState } from "react";
import { Eye, FileUp, Loader2, Sparkles, X } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { flota, estadoDoc, subirPrivado, abrirArchivo, fechaCl } from "@/lib/flota";

const IN = "min-h-[44px] rounded-md border border-[#cdd4d4] bg-white px-3 text-sm text-[#1c2526]";

// Un documento de la ficha: archivo (se lee solo con IA para proponer la fecha) y "vigente hasta".
// doc: { vence, emision, clase, archivo (nombre del guardado), nuevo ({name, uri}), quitar_archivo }
export default function DocCampo({ clave, titulo, doc, onChange, onLectura, entidad, id }) {
  const ref = useRef(null);
  const [subiendo, setSubiendo] = useState(false);
  const [nota, setNota] = useState("");
  const est = estadoDoc(doc.vence);
  const set = (k, v) => onChange({ ...doc, [k]: v });

  const subir = async (file) => {
    if (!file) return;
    setSubiendo(true); setNota("");
    try {
      const archivo = await subirPrivado(file);
      let next = { ...doc, nuevo: archivo, quitar_archivo: false };
      onChange(next);
      const { lectura } = await flota("leer", { file_uri: archivo.uri }).catch(() => ({ lectura: null }));
      if (lectura) {
        next = { ...next, vence: lectura.vence || next.vence, emision: lectura.emision || next.emision, clase: lectura.clase || next.clase };
        onChange(next);
        onLectura?.(lectura);
        if (lectura.tipo_documento && lectura.tipo_documento !== clave) setNota("Ojo: el archivo no parece ser este documento. Revísalo.");
        else if (lectura.vence) setNota(`Fecha leída del documento: ${fechaCl(lectura.vence)}. Revísala antes de guardar.`);
        else if (lectura.emision) setNota(`El documento no indica vencimiento (emitido el ${fechaCl(lectura.emision)}). Indica hasta cuándo lo consideran vigente.`);
        else setNota("No se pudo leer la fecha. Ingrésala a mano.");
      } else setNota("No se pudo leer el documento. Ingresa la fecha a mano.");
    } catch (e) {
      toast({ title: "No se pudo subir el archivo", description: e?.message, variant: "destructive" });
    }
    setSubiendo(false);
    if (ref.current) ref.current.value = "";
  };

  const ver = () => abrirArchivo(entidad, id, clave).catch((e) => toast({ title: "No se pudo abrir el archivo", description: e?.response?.data?.error || e.message, variant: "destructive" }));
  const nombreArchivo = doc.nuevo?.name || (!doc.quitar_archivo && doc.archivo) || "";

  return (
    <div className="py-3 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-[#16386a]">{titulo}</span>
        <span className={"text-[11px] font-medium px-2 py-0.5 rounded-md " + est.cls}>{est.txt}</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-2 items-end">
        <input ref={ref} type="file" accept="application/pdf,image/*" className="hidden" onChange={(e) => subir(e.target.files?.[0])} />
        <button type="button" onClick={() => ref.current?.click()} disabled={subiendo}
          className="min-h-[44px] px-3 rounded-md border border-[#cdd4d4] bg-white text-[#16386a] hover:border-[#2a64b8] text-sm font-medium inline-flex items-center justify-center gap-2 disabled:opacity-60">
          {subiendo ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileUp className="w-4 h-4" />} {subiendo ? "Leyendo…" : nombreArchivo ? "Reemplazar archivo" : "Subir documento"}
        </button>
        <div className="flex flex-wrap gap-2 items-end">
          <label className="flex flex-col gap-1 text-xs text-[#4b5b70] flex-1 min-w-[150px]">Vigente hasta
            <input type="date" value={doc.vence || ""} onChange={(e) => set("vence", e.target.value)} className={IN} />
          </label>
          {clave === "licencia" && (
            <label className="flex flex-col gap-1 text-xs text-[#4b5b70] w-24">Clase
              <input value={doc.clase || ""} onChange={(e) => set("clase", e.target.value.toUpperCase())} className={IN} placeholder="A4" />
            </label>
          )}
        </div>
      </div>
      {nombreArchivo && (
        <div className="flex items-center gap-2 text-xs text-[#4b5b70]">
          <span className="truncate">{doc.nuevo ? "Nuevo: " : "Archivo: "}{nombreArchivo}</span>
          {!doc.nuevo && id && <button type="button" onClick={ver} className="inline-flex items-center gap-1 text-[#2a64b8] hover:underline flex-none"><Eye className="w-3.5 h-3.5" /> Ver</button>}
          <button type="button" onClick={() => onChange({ ...doc, nuevo: null, quitar_archivo: !doc.nuevo })} className="inline-flex items-center gap-1 text-[#9b2c1f] hover:underline flex-none"><X className="w-3.5 h-3.5" /> Quitar</button>
        </div>
      )}
      {nota && <p className="text-xs text-[#16386a] bg-[#eef4fb] rounded-md px-2.5 py-1.5 inline-flex items-start gap-1.5"><Sparkles className="w-3.5 h-3.5 mt-px flex-none" /> {nota}</p>}
    </div>
  );
}
