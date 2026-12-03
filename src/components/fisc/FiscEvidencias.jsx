import { useEffect, useState } from "react";
import { Camera, Paperclip, Loader2, X, FileText } from "lucide-react";
import { uploadFiles } from "@/lib/aprActions";
import { attempt } from "@/lib/safe";
import { fis } from "@/lib/fiscalizacion";
import { inp } from "@/lib/coord";

const BTN = "min-h-[46px] px-3.5 rounded-md text-sm font-medium cursor-pointer inline-flex items-center gap-1.5 transition-colors";

// Fotografías de los hallazgos (archivos privados). Las ya guardadas se abren con enlaces que firma el servidor.
export default function FiscEvidencias({ items, onChange, editable, recId }) {
  const [busy, setBusy] = useState(false);
  const [urls, setUrls] = useState({});
  const guardadas = items.map((e) => e.uri).filter((u) => !urls[u]).join("|");
  useEffect(() => {
    if (!recId || !guardadas) return;
    fis("firmar", { id: recId, uris: guardadas.split("|") }).then((r) => setUrls((p) => ({ ...p, ...r.urls }))).catch(() => {});
  }, [recId, guardadas]);

  const pick = async (e) => {
    const files = [...(e.target.files || [])];
    e.target.value = "";
    if (!files.length) return;
    setBusy(true);
    const subidas = await attempt(() => uploadFiles(files), null, "No se pudo subir la foto");
    setBusy(false);
    if (!subidas) return;
    setUrls((p) => ({ ...p, ...Object.fromEntries(subidas.map((s, i) => [s.uri, URL.createObjectURL(files[i])])) }));
    onChange([...items, ...subidas.map((s) => ({ ...s, nota: "" }))]);
  };
  const upd = (i, patch) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  return (
    <div className="flex flex-col gap-3">
      {editable && (
        <div className="flex flex-wrap gap-2">
          <label className={BTN + " bg-[#2a64b8] hover:bg-[#16386a] text-white"}>
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />} Sacar foto
            <input type="file" accept="image/*" capture="environment" className="hidden" onChange={pick} disabled={busy} />
          </label>
          <label className={BTN + " border border-dashed border-[#7fb8b8] bg-white text-[#16386a] hover:bg-[#e8f5f5]"}>
            <Paperclip className="w-4 h-4" /> Adjuntar fotos
            <input type="file" multiple accept="image/*,application/pdf" className="hidden" onChange={pick} disabled={busy} />
          </label>
        </div>
      )}
      {!items.length && <p className="text-sm text-[#6b7778]">Sin fotografías adjuntas.</p>}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {items.map((e, i) => (
          <div key={e.uri} className="rounded-lg border border-[#e3e9f1] overflow-hidden bg-[#f5f8fc] flex flex-col">
            <button type="button" onClick={() => urls[e.uri] && window.open(urls[e.uri], "_blank")} className="relative aspect-[4/3] bg-[#e3e9f1] grid place-items-center">
              {e.is_img && urls[e.uri] ? <img src={urls[e.uri]} alt={e.nota || e.name} className="absolute inset-0 w-full h-full object-cover" /> : <FileText className="w-6 h-6 text-[#7088aa]" />}
            </button>
            {editable ? (
              <div className="p-2 flex gap-1.5">
                <input value={e.nota || ""} onChange={(ev) => upd(i, { nota: ev.target.value })} placeholder="Hallazgo" className={inp + " !py-2 text-base md:text-xs"} />
                <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label="Quitar foto" className="px-2 text-[#9b2c1f]"><X className="w-4 h-4" /></button>
              </div>
            ) : <div className="p-2 text-xs text-[#3c4849] min-h-[32px]">{e.nota || e.name}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}