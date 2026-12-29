import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, FileStack, FileText, HandHeart, HelpCircle, Image, Lock, PencilLine, ScanSearch, Sparkles, Truck, UserRound, X, Container } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

const CLAVE = "guia_carga_porteo_vista";
// Mismo logo que muestra la pantalla de inicio ("Desarrollado por").
const LOGO_EDUSOFTCARE = "https://base44.app/api/apps/6acfba2bbe6123d4e500ba2b/files/mp/public/6acfba2bbe6123d4e500ba2b/c46d5faa55a90ad904a83aeb236f4d9a_edusoftcare-logo.svg";

// Mini ilustración de cada paso (sin imágenes externas, en los colores de la app).
const Ilustra = {
  elegir: () => (
    <div className="flex items-end justify-center gap-2 h-24">
      {[["PDF", FileText, "-rotate-6"], ["Foto", Image, "rotate-0 -translate-y-2"], ["PDF", FileText, "rotate-6"]].map(([t, I, r], i) => (
        <div key={i} className={"w-16 h-20 rounded-lg bg-white border border-[#cdd8e6] shadow-sm flex flex-col items-center justify-center gap-1 transition-transform " + r}>
          <I className="w-6 h-6 text-[#2a64b8]" /><span className="text-[10px] font-semibold text-[#16386a]">{t}</span>
        </div>
      ))}
    </div>
  ),
  leer: () => (
    <div className="relative h-24 flex items-center justify-center">
      <div className="w-40 rounded-lg bg-white border border-[#cdd8e6] shadow-sm p-2.5 flex flex-col gap-1.5 overflow-hidden relative">
        <div className="h-2 w-20 rounded bg-[#dbe4f0]" />
        <div className="flex items-center gap-1.5"><span className="text-[10px] font-mono font-bold text-[#16386a] bg-[#eef4fb] px-1 rounded">AB·CD·12</span><span className="text-[9px] text-[#6b7778]">patente</span></div>
        <div className="flex items-center gap-1.5"><span className="text-[10px] font-semibold text-[#1f6b40] bg-[#e3f4ea] px-1 rounded">31-03-2027</span><span className="text-[9px] text-[#6b7778]">vence</span></div>
        <div className="absolute inset-x-0 h-6 bg-gradient-to-b from-transparent via-[#2a64b8]/20 to-transparent animate-[escaneo_2.2s_ease-in-out_infinite]" />
      </div>
      <Sparkles className="absolute top-1 right-[22%] w-5 h-5 text-[#e0a100] animate-pulse" />
    </div>
  ),
  revisar: () => (
    <div className="h-24 flex flex-col justify-center gap-1.5 px-4">
      {[[Truck, "Tracto camión", "Permiso de circulación"], [UserRound, "Conductor", "Licencia de conducir"]].map(([I, a, b], i) => (
        <div key={i} className="rounded-lg bg-white border border-[#cdd8e6] px-2.5 py-1.5 flex items-center gap-2 shadow-sm">
          <I className="w-4 h-4 text-[#2a64b8] flex-none" />
          <span className="text-[11px] text-[#16386a] font-medium truncate">{a} · {b}</span>
          <PencilLine className="w-3.5 h-3.5 text-[#6b7778] ml-auto flex-none" />
        </div>
      ))}
    </div>
  ),
  guardar: () => (
    <div className="h-24 flex items-center justify-center gap-3">
      {[[Truck, "Tractos"], [Container, "Acoplados"], [UserRound, "Conductores"]].map(([I, t], i) => (
        <div key={t} className="flex flex-col items-center gap-1" style={{ animationDelay: `${i * 120}ms` }}>
          <div className="w-12 h-12 rounded-full bg-[#16386a] text-white grid place-items-center shadow-md relative animate-in zoom-in-50 duration-500">
            <I className="w-5 h-5" />
            <CheckCircle2 className="w-4 h-4 text-[#3fbf7f] bg-white rounded-full absolute -bottom-0.5 -right-0.5" />
          </div>
          <span className="text-[10px] font-medium text-[#16386a]">{t}</span>
        </div>
      ))}
    </div>
  ),
  saludo: () => (
    <div className="relative h-24 flex items-center justify-center">
      <div className="rounded-xl bg-white border border-[#dcd8fb] shadow-md px-5 py-3 animate-in zoom-in-90 duration-500">
        <img src={LOGO_EDUSOFTCARE} alt="Edusoftcare" className="h-9 w-auto" />
      </div>
      <Sparkles className="absolute top-2 left-[24%] w-4 h-4 text-[#FFB800] animate-pulse" />
      <Sparkles className="absolute bottom-3 right-[22%] w-5 h-5 text-[#3D2BD9] animate-pulse [animation-delay:400ms]" />
    </div>
  ),
};

const PASOS = [
  { k: "elegir", icono: FileStack, titulo: "Elige los documentos", texto: "Toca «Carga rápida de documentos» y selecciona varios a la vez: PDF o fotos sacadas con el celular. Permisos de circulación, revisiones técnicas, SOAP, licencias, cédulas y antecedentes." },
  { k: "leer", icono: ScanSearch, titulo: "El sistema los lee solo", texto: "Detecta qué documento es, a qué tracto, acoplado o conductor corresponde, y la fecha de vencimiento." },
  { k: "revisar", icono: PencilLine, titulo: "Revisa cada tarjeta", texto: "Confirma de quién es, qué documento es, la patente o el nombre y la fecha. Si algo no se leyó bien, corrígelo ahí mismo." },
  { k: "guardar", icono: CheckCircle2, titulo: "Guarda y la base se arma", texto: "Se crean o actualizan los registros. Lo vencido queda en rojo y el checklist de porteo avisa al instante cuando se escribe esa patente o ese conductor." },
  { k: "saludo", icono: HandHeart, titulo: "¡Todo listo{nombre}!", texto: "Un saludo del equipo de Edusoftcare. Hicimos esta herramienta para que ahorres tiempo y el porteo esté siempre en regla. ¡Que te sea muy útil!" },
];

// Chispas del cierre, en los colores de Edusoftcare y de la app. Posiciones fijas para que se vea igual siempre.
const COLORES = ["#3D2BD9", "#FFB800", "#2a64b8", "#3fbf7f", "#FF5A5F", "#7fd6d6"];
const CHISPAS = Array.from({ length: 14 }, (_, i) => {
  const ang = (i / 14) * Math.PI * 2;
  const r = 46 + (i % 3) * 16;
  return { x: Math.round(Math.cos(ang) * r), y: Math.round(Math.sin(ang) * r), t: 6 + (i % 3) * 2, color: COLORES[i % COLORES.length], d: (i % 4) * 30 };
});
const ESTILOS = `
@keyframes escaneo{0%{top:-24px}50%{top:100%}100%{top:-24px}}
@keyframes guiaCierre{0%{transform:scale(1) rotate(0);opacity:1;border-radius:1rem}
35%{transform:scale(1.03) rotate(-1.5deg);opacity:1}
100%{transform:translate(18%,22%) scale(.06) rotate(8deg);opacity:0;border-radius:999px;filter:blur(2px)}}
@keyframes guiaChispa{0%{transform:translate(0,0) scale(1);opacity:1}100%{transform:translate(var(--x),var(--y)) scale(0);opacity:0}}
@keyframes guiaPop{0%{transform:scale(.3);opacity:0}65%{transform:scale(1.12);opacity:1}100%{transform:scale(1)}}
.guia-cierre{transform-origin:100% 100%;animation:guiaCierre .62s cubic-bezier(.55,0,.75,.3) forwards}
.guia-chispa{left:0;top:0;animation:guiaChispa .85s cubic-bezier(.2,.8,.3,1) forwards}
.guia-pop{animation:guiaPop .5s cubic-bezier(.3,1.5,.6,1)}
@media (prefers-reduced-motion: reduce){.guia-cierre,.guia-chispa,.guia-pop{animation:none!important}}
`;

// Guía flotante para la Jefatura: se abre sola la primera vez y queda un botón «¿Cómo cargo documentos?».
export default function GuiaCarga({ onIr }) {
  const { user } = useAuth();
  const nombre = String(user?.full_name || "").trim().split(/\s+/)[0];
  const [abierta, setAbierta] = useState(false);
  const [paso, setPaso] = useState(0);
  const [cerrando, setCerrando] = useState(false);
  const [chispas, setChispas] = useState(false);
  useEffect(() => { if (!localStorage.getItem(CLAVE)) setAbierta(true); }, []);
  // Al cerrar, la nube se encoge hacia el botón de ayuda y suelta chispas con los colores de Edusoftcare.
  // Con "reducir movimiento" activado en el equipo se cierra sin animación.
  const cerrar = (despues) => {
    localStorage.setItem(CLAVE, "1");
    const fin = () => { setAbierta(false); setCerrando(false); setPaso(0); despues?.(); };
    if (cerrando) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return fin();
    setCerrando(true);
    setTimeout(() => { fin(); setChispas(true); setTimeout(() => setChispas(false), 950); }, 620);
  };
  const p = PASOS[paso];
  const ultimo = paso === PASOS.length - 1;
  const Dibujo = Ilustra[p.k];

  return (
    <>
      <style>{ESTILOS}</style>
      {chispas && (
        <div aria-hidden="true" className="fixed z-50 right-[110px] bottom-[112px] md:bottom-[30px] pointer-events-none">
          {CHISPAS.map((c, i) => (
            <span key={i} className="guia-chispa absolute rounded-full"
              style={{ width: c.t, height: c.t, background: c.color, "--x": `${c.x}px`, "--y": `${c.y}px`, animationDelay: `${c.d}ms` }} />
          ))}
        </div>
      )}
      {!abierta && (
        <button onClick={() => setAbierta(true)}
          className={"fixed z-40 right-4 bottom-[88px] md:bottom-6 min-h-[48px] pl-3 pr-4 rounded-full bg-[#16386a] text-white shadow-lg shadow-[#16386a]/30 hover:bg-[#0f2340] text-sm font-semibold inline-flex items-center gap-2 " + (chispas ? "guia-pop" : "animate-in fade-in slide-in-from-bottom-2")}>
          <HelpCircle className="w-5 h-5" /> ¿Cómo cargo documentos?
        </button>
      )}
      {abierta && (
        <div role="dialog" aria-label="Guía de carga de documentos"
          className={"fixed z-50 inset-x-3 bottom-[84px] md:inset-x-auto md:right-6 md:bottom-6 md:w-[380px] rounded-2xl bg-white border border-[#dde5e4] shadow-2xl shadow-[#0f2340]/25 overflow-hidden " + (cerrando ? "guia-cierre pointer-events-none" : "animate-in fade-in slide-in-from-bottom-4 duration-300")}>
          <div className={"bg-gradient-to-br px-4 pt-3 pb-4 text-white relative transition-colors " + (p.k === "saludo" ? "from-[#3D2BD9] to-[#2a64b8]" : "from-[#16386a] to-[#2a64b8]")}>
            <button onClick={() => cerrar()} className="absolute top-2 right-2 p-2 rounded-full hover:bg-white/15" aria-label="Cerrar guía"><X className="w-4 h-4" /></button>
            <div className="font-mono text-[10px] tracking-[.12em] text-[#c9d8ee]">GUÍA · PASO {paso + 1} DE {PASOS.length}</div>
            <div className="mt-1 flex items-center gap-2 pr-8">
              <span className="w-8 h-8 rounded-full bg-white/15 grid place-items-center flex-none"><p.icono className="w-4 h-4" /></span>
              <span className="font-heading text-lg leading-tight">{p.titulo.replace("{nombre}", nombre ? `, ${nombre}` : "")}</span>
            </div>
          </div>
          <div key={paso} className={"px-4 pt-3 pb-2 animate-in " + (p.k === "saludo" ? "bg-[#f5f4ff]" : "bg-[#f4f7fb]") + " fade-in slide-in-from-right-3 duration-300"}><Dibujo /></div>
          <div className="px-4 pt-3 pb-4 flex flex-col gap-3">
            <p key={"t" + paso} className="text-sm text-[#3c4849] leading-relaxed animate-in fade-in duration-300">{p.texto}</p>
            {p.k === "guardar" && <p className="text-xs text-[#4b5b70] bg-[#eef4fb] rounded-md px-2.5 py-2 inline-flex items-start gap-1.5"><Lock className="w-3.5 h-3.5 mt-px flex-none" /> Licencias, cédulas y antecedentes solo los ve la Jefatura.</p>}
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5 mr-auto">
                {PASOS.map((_, i) => <button key={i} onClick={() => setPaso(i)} aria-label={`Paso ${i + 1}`} className={"h-2 rounded-full transition-all " + (i === paso ? "w-6 bg-[#2a64b8]" : "w-2 bg-[#cdd8e6]")} />)}
              </div>
              {paso > 0 && <button onClick={() => setPaso(paso - 1)} className="min-h-[40px] px-3 rounded-md text-sm text-[#16386a] hover:bg-[#eef4fb] inline-flex items-center gap-1"><ArrowLeft className="w-4 h-4" /> Atrás</button>}
              {!ultimo ? (
                <button onClick={() => setPaso(paso + 1)} className="min-h-[40px] px-4 rounded-md bg-[#16386a] text-white text-sm font-semibold inline-flex items-center gap-1">Siguiente <ArrowRight className="w-4 h-4" /></button>
              ) : onIr ? (
                <button onClick={() => cerrar(onIr)} className="min-h-[40px] px-4 rounded-md bg-[#16386a] text-white text-sm font-semibold inline-flex items-center gap-1.5"><FileStack className="w-4 h-4" /> Empezar</button>
              ) : (
                <button onClick={() => cerrar()} className="min-h-[40px] px-4 rounded-md bg-[#16386a] text-white text-sm font-semibold">Entendido</button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
