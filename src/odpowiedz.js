// Odpowiedź HTML strony dziennika z nagłówkiem czasu procesora zużytego na odpowiedź (w mikrosekundach).
// Worker Cloudflare nie ma Node'owego `process` (wrangler.toml nie włącza zgodności z Node), więc nagłówek
// jest tylko tam, gdzie `process.cpuUsage` istnieje; bez niego odpowiedź idzie bez nagłówka, a nie błędem 500.
export function czasProcesora(proces = globalThis.process) {
  if (!proces || typeof proces.cpuUsage !== "function") return null;
  const czas = proces.cpuUsage();
  return String(czas.user + czas.system);
}

export function html(tresc) {
  const naglowki = { "content-type": "text/html; charset=utf-8" };
  const czas = czasProcesora();
  if (czas !== null) naglowki["x-czas-procesora"] = czas;
  return new Response(tresc, { headers: naglowki });
}
