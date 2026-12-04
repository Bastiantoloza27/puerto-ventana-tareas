import { Paperclip } from "lucide-react";
import { attempt } from "@/lib/safe";
import { fis, fechaCorta } from "@/lib/fiscalizacion";

// Cómo se cumplió una acción correctiva: quién, cuándo, observación y evidencias.
export default function CierreDetalle({ fid, a }) {
  if (a.estado !== "cumplida" || !(a.cierre_obs || a.cerrada_por)) return null;
  const abrir = async (uri) => {
    const r = await attempt(() => fis("firmar", { id: fid, uris: [uri] }), null, "No se pudo abrir la evidencia");
    if (r?.urls?.[uri]) window.open(r.urls[uri], "_blank");
  };
  return (
    <div className="rounded-md bg-[#eef7f1] border border-[#cfe8d8] px-3 py-2 text-xs text-[#1f4d33] flex flex-col gap-1">
      <span>Cumplida el {fechaCorta(a.cerrada_fecha)} por {a.cerrada_por || "—"}</span>
      {a.cierre_obs && <span className="text-[#2c3a33] whitespace-pre-wrap">{a.cierre_obs}</span>}
      {!!a.cierre_evidencias?.length && (
        <div className="flex flex-wrap gap-1.5 mt-0.5">
          {a.cierre_evidencias.map((e) => (
            <button key={e.uri} type="button" onClick={() => abrir(e.uri)} className="inline-flex items-center gap-1 text-[#2a64b8] hover:underline">
              <Paperclip className="w-3 h-3" /> {e.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}