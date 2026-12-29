import { useState } from "react";
import * as D from "@radix-ui/react-dialog";
import { Download, Loader2, X } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { LOGO } from "@/lib/apr";
import { esHallazgo, descargarPdfCamion } from "@/lib/camiones";

// Vista previa en pantalla del checklist de camiones (porteo), con el mismo orden y línea visual del PDF.
// Usa los datos que la lista ya trae: muestra solo lo que quien abre la lista ya puede ver.
const DOC = { vigente: "Vigente", vencido: "Vencido", na: "No aplica" };
const fechaCl = (f) => (f ? f.split("-").reverse().join("-") : "");
const ROJO = "text-[#9b2c1f]";

function Titulo({ children }) {
  return <h4 className="mt-5 mb-2 text-[13px] font-bold text-[#2a64b8]">{children}</h4>;
}

function Tabla({ cab, filas }) {
  return (
    <div className="overflow-hidden rounded-md border border-[#b8c4d4]">
      <table className="w-full text-[12px] sm:text-[13px] border-collapse">
        <thead>
          <tr className="bg-[#16386a] text-white">
            {cab.map((k) => <th key={k.t} className={"px-2 sm:px-2.5 py-1.5 font-semibold " + (k.c ? "text-center " + (k.w || "w-12") : "text-left")}>{k.t}</th>)}
          </tr>
        </thead>
        <tbody>
          {filas.map((f, i) => (
            <tr key={i} className={"border-t border-[#dbe2ec] " + (f.rojo ? "bg-[#fdf5f4]" : i % 2 ? "bg-[#f9fbfd]" : "bg-white")}>
              {f.celdas.map((v, j) => (
                <td key={j} className={"px-2 sm:px-2.5 py-1.5 align-top " + (cab[j].c ? "text-center font-semibold whitespace-nowrap " : "") + (f.rojo && (j === 0 || v === "X") ? ROJO : "text-[#1c2526]")}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function CamionVistaPrevia({ c, open, onOpenChange }) {
  const [bajando, setBajando] = useState(false);
  const ok = c.resultado === "aprobado";
  const respuestas = c.respuestas || [];
  const documentos = c.documentos || [];
  const secciones = [...new Set(respuestas.map((r) => r.seccion))];
  const hall = [
    ...respuestas.filter(esHallazgo).map((r) => `${r.seccion}: ${r.item} (${r.valor === "si" ? "Sí" : "No"})`),
    ...documentos.filter((d) => d.estado === "vencido").map((d) => `Documento vencido: ${d.item}`),
  ];
  const datos = [
    ["Fecha", fechaCl(c.fecha)], ["Hora", c.hora], ["Buque / faena", c.buque], ["Empresa", c.empresa],
    ["Patente camión", c.patente_camion], ["Patente rampla", c.patente_rampla || "Sin rampla"],
    ["Conductor", c.conductor], ["Inspecciona", c.inspector], ["Origen", c.origen], ["Destino", c.destino],
  ];
  const pdf = async () => {
    setBajando(true);
    try { await descargarPdfCamion(c.id); }
    catch (e) { toast({ title: "No se pudo descargar el PDF", description: e?.response?.data?.error || e.message, variant: "destructive" }); }
    setBajando(false);
  };

  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-50 bg-[#0f2340]/60 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <D.Content className="fixed z-50 inset-0 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 w-full sm:w-[calc(100%-2rem)] sm:max-w-3xl h-[100dvh] sm:h-[90vh] flex flex-col bg-[#eef2f6] sm:rounded-xl shadow-2xl overflow-hidden focus:outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
          {/* Barra superior */}
          <div className="flex items-center gap-2 px-3 sm:px-4 py-2.5 bg-[#0f2340] text-white flex-none">
            <div className="flex-1 min-w-0">
              <D.Title className="text-sm font-semibold truncate">Vista previa · {c.patente_camion}{c.patente_rampla ? ` · ${c.patente_rampla}` : ""}</D.Title>
              <D.Description className="text-[11px] text-white/70 truncate">{c.folio} · {fechaCl(c.fecha)} {c.hora}</D.Description>
            </div>
            <button onClick={pdf} disabled={bajando} className="min-h-[40px] px-3 rounded-md bg-white text-[#0f2340] hover:bg-[#e3e9f1] text-sm font-medium inline-flex items-center gap-2 disabled:opacity-60">
              {bajando ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}<span className="hidden sm:inline">Descargar PDF</span><span className="sm:hidden">PDF</span>
            </button>
            <D.Close className="min-h-[40px] min-w-[40px] grid place-items-center rounded-md hover:bg-white/10" aria-label="Cerrar vista previa"><X className="w-5 h-5" /></D.Close>
          </div>

          {/* Hoja del informe */}
          <div className="flex-1 overflow-y-auto p-2 sm:p-5">
            <article className="mx-auto max-w-[720px] bg-white rounded-lg sm:rounded-md shadow-sm border border-[#dde5e4] px-3.5 py-4 sm:px-8 sm:py-7">
              {/* Cabecera: logo, área, título y folio */}
              <header className="grid grid-cols-[auto_1fr] sm:grid-cols-[120px_1fr_120px] border border-[#9aa9bd] text-center">
                <div className="bg-[#0f2340] grid place-items-center px-3 py-2 row-span-2 sm:row-span-1">
                  <img src={LOGO} alt="PVSA Puerto Ventanas S.A." className="h-9 sm:h-10 w-auto" />
                </div>
                <div className="flex flex-col border-l border-[#9aa9bd]">
                  <div className="px-2 py-1.5 text-[10px] sm:text-[11px] font-bold tracking-wide text-[#4b5b70] border-b border-[#9aa9bd]">PREVENCIÓN DE RIESGOS, SEGURIDAD Y EMERGENCIAS</div>
                  <div className="px-2 py-2 text-[13px] sm:text-sm font-bold text-[#0f2340] flex-1 grid place-items-center">CHECKLIST DE CAMIONES · PORTEO</div>
                </div>
                <div className="col-start-2 sm:col-start-auto border-l border-t sm:border-t-0 border-[#9aa9bd] px-2 py-1.5 flex sm:flex-col items-center justify-center gap-x-3 gap-y-0.5 text-[10px] sm:text-[11px] text-[#4b5b70]">
                  <span>R-001-PEM · VERSIÓN 01</span>
                  <span className="sm:mt-1">FOLIO <b className="text-[12px] text-[#0f2340] sm:block">{c.folio}</b></span>
                </div>
              </header>

              {/* Resultado */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-heading text-[22px] sm:text-2xl text-[#16386a]">Checklist camión {c.patente_camion}</h3>
                <span className={"px-3 py-1 rounded text-xs font-bold tracking-wide text-white " + (ok ? "bg-[#1f6b40]" : "bg-[#9b2c1f]")}>{ok ? "APROBADO" : "RECHAZADO"}</span>
              </div>

              <Titulo>Antecedentes generales</Titulo>
              <dl className="grid grid-cols-1 sm:grid-cols-2 border-t border-l border-[#b8c4d4] text-[13px]">
                {datos.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[42%_1fr] border-b border-r border-[#b8c4d4]">
                    <dt className="bg-[#f5f8fc] px-2.5 py-1.5 text-[#4b5b70] border-r border-[#b8c4d4]">{k}</dt>
                    <dd className="px-2.5 py-1.5 text-[#1c2526] break-words">{v || "—"}</dd>
                  </div>
                ))}
              </dl>

              <Titulo>Documentos</Titulo>
              <Tabla cab={[{ t: "Documento" }, { t: "Estado", c: true, w: "w-[84px] sm:w-24" }, { t: "Vence", c: true, w: "w-[88px] sm:w-24" }]}
                filas={documentos.map((d) => ({ celdas: [d.item, DOC[d.estado] || "—", d.estado === "na" ? "" : fechaCl(d.vencimiento)], rojo: d.estado === "vencido" }))} />

              {secciones.map((s) => (
                <section key={s}>
                  <Titulo>{s}</Titulo>
                  <Tabla cab={[{ t: "Ítem" }, { t: "Sí", c: true }, { t: "No", c: true }, { t: "N/A", c: true }]}
                    filas={respuestas.filter((r) => r.seccion === s).map((r) => ({ celdas: [r.item, r.valor === "si" ? "X" : "", r.valor === "no" ? "X" : "", r.valor === "na" ? "X" : ""], rojo: esHallazgo(r) }))} />
                </section>
              ))}

              <Titulo>Hallazgos ({hall.length})</Titulo>
              <div className={"rounded-md border border-[#b8c4d4] px-3 py-2.5 text-[13px] " + (hall.length ? ROJO : "text-[#1f6b40]")}>
                {hall.length ? <ul className="list-disc pl-4 flex flex-col gap-0.5">{hall.map((h) => <li key={h}>{h}</li>)}</ul> : "Sin hallazgos."}
              </div>

              <Titulo>Observaciones</Titulo>
              <div className="rounded-md border border-[#b8c4d4] px-3 py-2.5 text-[13px] text-[#1c2526] whitespace-pre-wrap">{c.observaciones || "Sin observaciones"}</div>

              {/* Firmas */}
              <div className="mt-12 grid grid-cols-2 gap-6 sm:gap-14 px-2 sm:px-5 text-center text-[11px] sm:text-xs text-[#5b6b80]">
                <div className="border-t border-[#9aa9bd] pt-1.5">{c.inspector || "Inspecciona"}</div>
                <div className="border-t border-[#9aa9bd] pt-1.5">V°B° Prevención de Riesgos</div>
              </div>

              <footer className="mt-8 pt-2 border-t border-[#c9d5e6] text-[10.5px] text-[#5b6b80]">Puerto Ventana S.A. · Prevención de Riesgos · R-001-PEM · {c.folio}</footer>
            </article>
          </div>
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
