import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, X } from "lucide-react";

// Miniatura de una fotografía privada: pide un enlace temporal al mostrarla.
export default function FotoThumb({ foto, onRemove }) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    let vivo = true;
    base44.integrations.Core.CreateFileSignedUrl({ file_uri: foto.uri, expires_in: 1800 }).then((r) => vivo && setUrl(r.signed_url));
    return () => { vivo = false; };
  }, [foto.uri]);
  return (
    <div className="relative aspect-square rounded-lg overflow-hidden bg-[#eef1f1] border border-[#dde5e4] group">
      {url
        ? <a href={url} target="_blank" rel="noreferrer"><img src={url} alt={foto.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" /></a>
        : <div className="w-full h-full grid place-items-center"><Loader2 className="w-5 h-5 animate-spin text-[#7088aa]" /></div>}
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label="Quitar fotografía" className="absolute top-1.5 right-1.5 w-8 h-8 rounded-full bg-[#0f2340]/80 text-white grid place-items-center hover:bg-[#9b3b2e]">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}