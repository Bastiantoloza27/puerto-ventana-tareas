import { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { datosDispositivo } from "@/lib/dispositivo";
import QuienTurno from "@/components/vig/QuienTurno";
import { card, SH } from "@/lib/apr";
import { PUESTOS, GRUPOS, corto, tareasPuesto, avance } from "@/lib/vigilantes";
import KpiRow from "@/components/apr/KpiRow";
import VigTareaCard from "@/components/vig/VigTareaCard";
import Progreso from "@/components/vig/Progreso";

const KEY = "vig_puesto";
const SES = "vig_sesion";

// Quién está de turno en este equipo: vale solo para esta fecha y turno.
function leerSesion(fecha, turno) {
  try {
    const s = JSON.parse(localStorage.getItem(SES) || "null");
    return s && s.fecha === fecha && s.turno === turno && s.vigilante ? s : null;
  } catch {
    return null;
  }
}

export default function VigMiTurno({ v, fecha, turno }) {
  const guardado = localStorage.getItem(KEY);
  const [puesto, setPuestoS] = useState(() => (PUESTOS.some(([k]) => k === guardado) ? guardado : ""));
  const setPuesto = (p) => { localStorage.setItem(KEY, p); setPuestoS(p); };
  const [ses, setSesS] = useState(() => leerSesion(fecha, turno));
  const setSes = (s) => { if (s) localStorage.setItem(SES, JSON.stringify(s)); else localStorage.removeItem(SES); setSesS(s); };
  const [abriendo, setAbriendo] = useState(false);
  const [errorApertura, setErrorApertura] = useState("");
  const [intento, setIntento] = useState(0);
  const pidiendo = useRef("");

  // Al cambiar de turno (o de fecha) se vuelve a preguntar quién está.
  useEffect(() => { setSesS(leerSesion(fecha, turno)); }, [fecha, turno]);

  // Con nombre y puesto elegidos, se registra la apertura del turno con los datos del equipo.
  useEffect(() => {
    if (!ses?.vigilante || !puesto || (ses.apertura_id && ses.puesto === puesto)) return;
    const clave = [fecha, turno, ses.vigilante, puesto].join("|");
    if (pidiendo.current === clave) return;
    pidiendo.current = clave;
    setAbriendo(true);
    setErrorApertura("");
    base44.functions.invoke("turnoVigilante", { accion: "abrir", vigilante: ses.vigilante, fecha, turno, puesto, dispositivo: datosDispositivo() })
      .then((r) => {
        if (!r.data?.id) throw new Error("sin id");
        setSes({ ...ses, puesto, apertura_id: r.data.id });
      })
      .catch(() => { pidiendo.current = ""; setErrorApertura("No se pudo registrar la apertura del turno. Revisa la conexión e inténtalo de nuevo."); })
      .finally(() => setAbriendo(false));
  }, [ses?.vigilante, ses?.apertura_id, ses?.puesto, puesto, fecha, turno, intento]);

  const entregar = () => { pidiendo.current = ""; setSes(null); };
  const salir = () => { localStorage.removeItem(SES); base44.auth.logout(window.location.origin + "/login"); };

  if (!ses) return <QuienTurno fecha={fecha} turno={turno} onPick={(vigilante) => setSes({ fecha, turno, vigilante })} />;

  if (!puesto) return (
    <div className={card + " p-5 flex flex-col gap-4 max-w-2xl"}>
      <span className="font-heading text-2xl">¿En qué puesto estás hoy?</span>
      <span className="text-sm text-[#5b6b80] -mt-2">De turno: <b className="text-[#1c2526]">{ses.vigilante}</b> · <button onClick={entregar} className="underline">no soy yo</button></span>
      <div className="grid sm:grid-cols-2 gap-2.5">
        {PUESTOS.map(([k, l]) => <button key={k} onClick={() => setPuesto(k)} className="min-h-[64px] rounded-lg border-2 border-[#cdd4d4] hover:border-[#2a64b8] text-lg font-medium text-[#16386a] transition-colors">{l}</button>)}
      </div>
    </div>
  );

  if (abriendo || errorApertura || !ses.apertura_id || ses.puesto !== puesto) return (
    <div className={card + " p-5 flex flex-col gap-3 max-w-2xl"}>
      {errorApertura ? (
        <>
          <span className="text-sm text-[#9b3b2e]">{errorApertura}</span>
          <button onClick={() => { setErrorApertura(""); setIntento((i) => i + 1); }} className="self-start px-4 py-2.5 rounded-md text-sm bg-[#2a64b8] hover:bg-[#16386a] text-white">Reintentar</button>
        </>
      ) : (
        <div className="py-6 grid place-items-center"><div className="w-6 h-6 border-[3px] border-[#cdd4d4] border-t-[#2a64b8] rounded-full animate-spin" /></div>
      )}
    </div>
  );

  const items = tareasPuesto(v, fecha, turno, puesto);
  const a = avance(items);
  const ctx = { fecha, turno, puesto, vigilante: ses.vigilante };
  return (
    <div className="flex flex-col gap-4">
      <div className={card + " px-4 py-3 flex flex-wrap items-center justify-between gap-2"}>
        <span className="text-[15px]">De turno: <b>{ses.vigilante}</b></span>
        <button onClick={entregar} className="px-4 py-2 rounded-md text-sm border border-[#cdd4d4] hover:border-[#2a64b8] text-[#1c2526]">Entregar turno</button>
      </div>
      <div className="flex flex-wrap justify-between items-center gap-x-4 gap-y-2 text-sm text-[#3c4849]">
        <span>Puesto <b className="text-[#1c2526]">{corto(puesto)}</b> · {SH[turno].name} · {SH[turno].hours}</span>
        <span className="text-[13px] text-[#6b7778]">Tareas fijas del puesto: si no se pudo hacer una, hay que indicar por qué.</span>
      </div>
      <KpiRow k={a} />
      <div className="flex flex-wrap gap-5 items-start">
        <div className="flex-[1_1_560px] min-w-0 flex flex-col gap-[22px]">
          {!items.length && <div className={card + " p-5 text-[#5b6b80]"}>No hay tareas para este puesto en este turno.</div>}
          {GRUPOS.map(([g, title, sub]) => {
            const lista = items.filter((i) => i.t.grupo === g);
            if (!lista.length) return null;
            return (
              <div key={g} className="flex flex-col gap-2.5">
                <div className="flex justify-between items-baseline gap-2.5 flex-wrap">
                  <span className="flex items-baseline gap-2"><span className="text-base font-semibold">{title}</span><span className="font-mono text-[13px] text-[#6b7778]">{lista.length}</span></span>
                  <span className="text-[13px] text-[#6b7778]">{sub}</span>
                </div>
                {lista.map((i) => <VigTareaCard key={i.t.id} item={i} ctx={ctx} editable onSaved={v.refresh} />)}
              </div>
            );
          })}
        </div>
        <div className={card + " w-full md:flex-[0_1_340px] md:min-w-[260px] p-4 flex flex-col gap-3 lg:sticky lg:top-6"}>
          <span className="font-heading text-lg">Avance del puesto</span>
          <div className="text-sm"><b className="font-mono">{a.ok + a.no}</b> de <b className="font-mono">{a.total}</b> tareas registradas</div>
          <Progreso a={a} />
          <button onClick={() => setPuesto("")} className="px-4 py-2.5 rounded-md text-sm border border-[#cdd4d4] hover:border-[#2a64b8] text-[#1c2526]">Cambiar puesto</button>
          <button onClick={entregar} className="px-4 py-2.5 rounded-md text-sm border border-[#cdd4d4] hover:border-[#2a64b8] text-[#1c2526]">Entregar turno</button>
          <button onClick={salir} className="px-4 py-2.5 rounded-md text-sm bg-[#2a64b8] hover:bg-[#16386a] text-white">Cerrar sesión al terminar</button>
        </div>
      </div>
    </div>
  );
}