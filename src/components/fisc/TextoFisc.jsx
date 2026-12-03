import { inp } from "@/lib/coord";

// Campo de texto libre (secciones 6, 8 y 9).
export default function TextoFisc({ value, onChange, editable, placeholder, rows = 3 }) {
  if (!editable) return <div className="rounded-md bg-[#f5f8fc] border border-[#e3e9f1] px-3 py-2.5 text-sm whitespace-pre-wrap min-h-[42px]">{value || "—"}</div>;
  return <textarea rows={rows} value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={inp + " text-base md:text-sm resize-y"} />;
}