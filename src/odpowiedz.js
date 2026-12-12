// Odpowiedź HTML strony dziennika z nagłówkiem czasu procesora zużytego na odpowiedź (w mikrosekundach).
export function html(tresc) {
  const czas = process.cpuUsage();
  return new Response(tresc, {
    headers: { "content-type": "text/html; charset=utf-8", "x-czas-procesora": String(czas.user + czas.system) },
  });
}
