import { useState } from "react";
import { Camera, ImagePlus, Loader2 } from "lucide-react";
import { uploadFiles } from "@/lib/aprActions";
import { attempt } from "@/lib/safe";
import { MAX_FOTOS as MAX_DEF, MIN_FOTOS as MIN_DEF } from "@/lib/hallazgos";
import FotoThumb from "@/components/hal/FotoThumb";

// Carga de 2 a 3 fotografías del hallazgo, desde la cámara o la galería.
export default function HalFotos({ fotos, setFotos, min = MIN_DEF, max = MAX_DEF }) {
  const MIN_FOTOS = min, MAX_FOTOS = max;
  const [busy, setBusy] = useState(false);
  const lleno = fotos.length >= MAX_FOTOS;
  const pick = async (e) => {
    const files = [...(e.target.files || [])].filter((f) => f.type.startsWith("image/")).slice(0, MAX_FOTOS - fotos.length);
    e.target.value = "";
    if (!files.length) return;
    setBusy(true);
    await attempt(async () => { const nuevas = await uploadFiles(files); setFotos((p) => [...p, ...nuevas].slice(0, MAX_FOTOS)); }, null, "No se pudo subir la fotografía");
    setBusy(false);
  };
  const boton = "flex-1 min-h-[52px] rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer";
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: MAX_FOTOS }).map((_, i) => fotos[i]
          ? <FotoThumb key={fotos[i].uri} foto={fotos[i]} onRemove={() => setFotos((p) => p.filter((_, j) => j !== i))} />
          : <div key={i} className="aspect-square rounded-lg border-2 border-dashed border-[#cdd4d4] grid place-items-center text-xs text-[#8a9799]">{i < MIN_FOTOS ? "Obligatoria" : "Opcional"}</div>)}
      </div>
      {!lleno && (
        <div className="flex gap-2">
          <label className={boton + " bg-[#2a64b8] text-white hover:bg-[#16386a]"}>
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />} Sacar foto
            <input type="file" accept="image/*" capture="environment" className="hidden" onChange={pick} disabled={busy} />
          </label>
          <label className={boton + " border border-[#2a64b8] text-[#16386a] bg-white hover:bg-[#e3e9f1]"}>
            <ImagePlus className="w-4 h-4" /> Galería
            <input type="file" accept="image/*" multiple className="hidden" onChange={pick} disabled={busy} />
          </label>
        </div>
      )}
      <div className="text-xs text-[#6b7778]">{fotos.length} de {MAX_FOTOS} fotografías · mínimo {MIN_FOTOS}</div>
    </div>
  );
}