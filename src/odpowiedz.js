// Odpowiedź HTML strony dziennika z nagłówkiem czasu procesora zużytego na odpowiedź (w mikrosekundach).
// Worker Cloudflare ma co najwyżej atrapę Node'owego `process`, której `cpuUsage` istnieje, ale rzuca wyjątek
// (strona odpowiadała wtedy błędem 1101/500). Nagłówek idzie więc tylko wtedy, gdy `cpuUsage` zwróci liczby;
// przy braku `process`, braku `cpuUsage` i przy wyjątku odpowiedź idzie bez nagłówka, a nie błędem.
export function czasProcesora(proces = globalThis.process) {
  try {
    if (!proces || typeof proces.cpuUsage !== "function") return null;
    const czas = proces.cpuUsage();
    const suma = Number(czas.user) + Number(czas.system);
    return Number.isFinite(suma) ? String(suma) : null;
  } catch {
    return null;
  }
}

export function html(tresc) {
  const naglowki = { "content-type": "text/html; charset=utf-8" };
  const czas = czasProcesora();
  if (czas !== null) naglowki["x-czas-procesora"] = czas;
  return new Response(tresc, { headers: naglowki });
}
