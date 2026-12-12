import { test } from "node:test";
import assert from "node:assert/strict";
import worker, { strona, TRENINGI } from "../src/index.js";

test("strona pokazuje każdy trening", () => {
  const html = strona(TRENINGI);
  assert.match(html, /2026-12-08 · bieg · 32 min/);
  assert.match(html, /2026-12-10 · rower · 55 min/);
});

test("suma pod listą dla TRENINGI to 87 min", () => {
  assert.match(strona(TRENINGI), /<\/ul><p id="suma">Razem: 87 min<\/p>/);
});

test("suma liczy z podanej listy", () => {
  const lista = [10, 20, 30].map((minuty) => ({ data: "2026-12-01", rodzaj: "bieg", minuty }));
  assert.match(strona(lista), /Razem: 60 min/);
  assert.match(strona([]), /Razem: 0 min/);
});

test("suma: GET / zwraca listę i sumę, a /zdrowie dalej ok", async () => {
  const odpowiedz = await worker.fetch(new Request("https://przyklad.invalid/"));
  assert.equal(odpowiedz.status, 200);
  const tekst = await odpowiedz.text();
  assert.match(tekst, /2026-12-08 · bieg · 32 min/);
  assert.match(tekst, /Razem: 87 min/);
  const zdrowie = await worker.fetch(new Request("https://przyklad.invalid/zdrowie"));
  assert.equal(await zdrowie.text(), "ok");
});

test("punkt zdrowia odpowiada ok", async () => {
  const odpowiedz = await worker.fetch(new Request("https://przyklad.invalid/zdrowie"));
  assert.equal(odpowiedz.status, 200);
  assert.equal(await odpowiedz.text(), "ok");
});

test("czasProcesora nie rzuca błędu bez process.cpuUsage (Worker) i podaje czas, gdy jest", async () => {
  const { czasProcesora } = await import("../src/odpowiedz.js");
  assert.equal(czasProcesora(null), null);
  assert.equal(czasProcesora({}), null);
  assert.equal(czasProcesora({ cpuUsage: () => ({ user: 5, system: 7 }) }), "12");
  assert.equal(czasProcesora({ cpuUsage: () => { throw new Error("[unenv] process.cpuUsage is not implemented yet!"); } }), null);
  assert.equal(czasProcesora({ cpuUsage: () => ({}) }), null);
});
