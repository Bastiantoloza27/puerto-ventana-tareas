import { useQuery } from "@tanstack/react-query";
import { flota, aplicarABorrador, normPatente, normTexto } from "@/lib/flota";
import BuscaBase from "@/components/camion/BuscaBase";

const DET = (r) => [r.subtipo && r.subtipo[0].toUpperCase() + r.subtipo.slice(1), r.empresa].filter(Boolean).join(" · ");

// Vincula el checklist con la base de camiones y conductores: sugiere por patente o nombre,
// autollena las fechas de los documentos y deja los ids para que el servidor las confirme.
export default function useCamposBase(f, setF) {
  const q = useQuery({ queryKey: ["flota", "buscar"], queryFn: () => flota("buscar"), staleTime: 60000 });
  const vehiculos = q.data?.vehiculos || [], conductores = q.data?.conductores || [];
  const tractos = vehiculos.filter((v) => v.tipo === "tracto"), acoplados = vehiculos.filter((v) => v.tipo === "acoplado");
  const vinc = f.base || {};
  const reg = {
    tracto: tractos.find((v) => v.id === vinc.tracto_id),
    acoplado: acoplados.find((v) => v.id === vinc.acoplado_id),
    conductor: conductores.find((c) => c.id === vinc.conductor_id),
  };
  const CAMPO = { tracto: "patente_camion", acoplado: "patente_rampla", conductor: "conductor" };

  // Vincula (o desvincula con r = null) y actualiza los documentos del checklist que vienen de la base.
  const vincular = (rol, r, texto) => setF((p) => {
    const prev = p.base?.[rol + "_id"];
    const base = { ...(p.base || {}), [rol + "_id"]: r?.id || "" };
    const next = { ...p, base, [CAMPO[rol]]: texto ?? (r ? (rol === "conductor" ? r.nombre : r.patente) : p[CAMPO[rol]]) };
    if (r && !p.empresa && r.empresa) next.empresa = r.empresa;
    if (r || prev) next.documentos = aplicarABorrador(p.documentos, rol, r);
    return next;
  });

  const escribir = (rol, lista, texto) => {
    const exacto = rol === "conductor"
      ? lista.filter((c) => normTexto(c.nombre) === normTexto(texto))
      : lista.filter((v) => v.patente === normPatente(texto));
    if (exacto.length === 1) return vincular(rol, exacto[0], texto);
    if (vinc[rol + "_id"]) return vincular(rol, null, texto);
    setF((p) => ({ ...p, [CAMPO[rol]]: texto }));
  };

  const sugerirVehiculo = (lista, texto) => {
    const t = normPatente(texto);
    return t ? lista.filter((v) => v.patente.startsWith(t) || v.patente.includes(t)).map((v) => ({ id: v.id, titulo: v.patente, detalle: DET(v) })) : [];
  };
  const sugerirConductor = (texto) => {
    const t = normTexto(texto);
    return t ? conductores.filter((c) => normTexto(c.nombre).includes(t) || normPatente(c.rut).startsWith(normPatente(texto) || "-"))
      .map((c) => ({ id: c.id, titulo: c.nombre, detalle: [c.rut, c.empresa].filter(Boolean).join(" · ") })) : [];
  };

  const campos = {
    patente_camion: <BuscaBase label="Patente tracto camión" mayus value={f.patente_camion} elegido={reg.tracto}
      onChange={(v) => escribir("tracto", tractos, v)} opciones={sugerirVehiculo(tractos, f.patente_camion)}
      onPick={(id) => vincular("tracto", tractos.find((v) => v.id === id))} />,
    patente_rampla: <BuscaBase label="Patente acoplado: rampla o batea (opcional)" mayus value={f.patente_rampla} elegido={reg.acoplado}
      onChange={(v) => escribir("acoplado", acoplados, v)} opciones={sugerirVehiculo(acoplados, f.patente_rampla)}
      onPick={(id) => vincular("acoplado", acoplados.find((v) => v.id === id))} />,
    conductor: <BuscaBase label="Nombre conductor" value={f.conductor} elegido={reg.conductor}
      onChange={(v) => escribir("conductor", conductores, v)} opciones={sugerirConductor(f.conductor)}
      onPick={(id) => vincular("conductor", conductores.find((c) => c.id === id))} />,
  };

  return { campos, reg, cargada: q.isSuccess, vacia: q.isSuccess && !vehiculos.length && !conductores.length };
}
