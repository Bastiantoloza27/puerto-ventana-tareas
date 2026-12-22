// Datos del equipo desde el que se abre el turno, hasta donde un navegador los entrega.
// No incluye número de serie, IMEI ni MAC: una página web no puede leerlos.
const KEY = "apr_dispositivo";

function codigo() {
  try {
    let id = localStorage.getItem(KEY);
    if (!id) {
      id = (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)).replace(/-/g, "").slice(0, 12).toUpperCase();
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return "";
  }
}

function sistema(ua) {
  if (/Android/i.test(ua)) return "Android " + (ua.match(/Android ([\d.]+)/)?.[1] || "");
  if (/iPhone|iPad|iPod/i.test(ua)) return "iOS " + (ua.match(/OS ([\d_]+)/)?.[1]?.replace(/_/g, ".") || "");
  if (/Windows NT/i.test(ua)) return "Windows";
  if (/Mac OS X/i.test(ua)) return "macOS";
  if (/CrOS/i.test(ua)) return "ChromeOS";
  if (/Linux/i.test(ua)) return "Linux";
  return "Desconocido";
}

function navegador(ua) {
  const m = ua.match(/(Edg|OPR|SamsungBrowser|Firefox|CriOS|Chrome|Version)\/([\d]+)/);
  if (!m) return "Desconocido";
  const n = { Edg: "Edge", OPR: "Opera", SamsungBrowser: "Samsung Internet", CriOS: "Chrome", Version: "Safari" }[m[1]] || m[1];
  return `${n} ${m[2]}`;
}

function tipo(ua) {
  if (/iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return "Tablet";
  if (/Mobi|iPhone|Android/i.test(ua)) return "Celular";
  return "Computador";
}

export function datosDispositivo() {
  const ua = typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
  return {
    id: codigo(),
    tipo: tipo(ua),
    sistema: sistema(ua).trim(),
    navegador: navegador(ua),
    pantalla: typeof screen !== "undefined" ? `${screen.width}×${screen.height}` : "",
  };
}
