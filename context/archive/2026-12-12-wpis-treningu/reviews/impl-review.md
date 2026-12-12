<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: wpis-treningu

- **Plan**: context/changes/wpis-treningu/plan.md
- **Scope**: Phase 1–2 of 2 (zakres `1b46963^..HEAD`)
- **Date**: 2026-12-12
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 2 observations

## Punkty przeglądu tego przebiegu

1. **Sekrety w CI**: przechodzi. Zakres nie dodaje ani nie zmienia pliku w `.github/workflows/` ani w `context/changes/wpis-treningu/chronione/.github/workflows/` (ten katalog nie istnieje), więc żaden sekret nie trafia do żadnego kroku.
2. **Migracje bazy**: przechodzi. Zakres nie dodaje migracji; projekt nie ma bazy.

## Weryfikacja (krok 3)

- `node --test --test-name-pattern="suma"` → bez przebiegu: bramka przed scaleniem (drzewo różni się od przebiegu implementacji; ten sam zestaw obejmuje pełne `node --test`).
- `env PORT=18791 … node narzedzia/na_zywo_suma.js` → przyjęte z O4 (`runs/2026-12-12-103730-goal-implement.md`), commit f00a9fc.
- `grep -q "przeszło" /tmp/wynik-suma.json` → przyjęte z O5, commit f00a9fc.
- `node --test` → przyjęte z O6, commit f00a9fc.
- C1–C3: spełnione (`src/index.js:11-13`, `test/strona.test.js:11-29`, wynik `node --test` z O6).
- C4: spełnione. Linia `- suma:` w `CLAUDE.md:33`; starter `narzedzia/na_zywo_suma.js` ma strukturę `na_zywo.js`; sprawdzenie na żywo autopilota na commicie 7e7fa6d: „krok 2 (suma): przeszło”.
- C5: czeka na sprawdzenie `suma` autopilota na wersji bez włączenia; w tym kroku nie ma jeszcze jego wyniku (patrz F1).
- Wiersze Progress 1.1 i 2.1 są Automated i mają commity.

## Findings

### F1 — `process.cpuUsage()` w `html()` może rzucić wyjątek na prawdziwym Workerze

- **Severity**: ⚠️ WARNING
- **Location**: src/odpowiedz.js:3
- **Detail**: `html()` woła `process.cpuUsage()` przy każdej odpowiedzi strony `/`. `wrangler.toml` nie ma `compatibility_flags = ["nodejs_compat"]`, więc na Workerze globalny `process` może nie istnieć (`ReferenceError`), a nawet z flagą `process.cpuUsage` w workerd może być atrapą. Testy i lokalna instancja działają w Node, więc tego nie wykryją. Commit 1b46963 jest decyzją człowieka „zostaw bez zmian do sprawdzenia na prawdziwym Workerze; gdy sprawdzenie pokaże błąd, popraw”; to sprawdzenie to C5, wykona je autopilot na wersji bez włączenia.
- **Example**: `GET /` na wersji bez włączenia → oczekiwane: 200 z „Razem: 87 min” (C3, C5); możliwy wynik: 500, więc `suma` da „nie przeszło” i Ania nie zobaczy listy ani sumy. `/zdrowie` nie przechodzi przez `html()`.
- **Fix A ⭐ Recommended**: Nie zmieniać kodu teraz; C5 rozstrzyga na prawdziwym Workerze, a przy błędzie kawałek poprawia `odpowiedz.js` (np. usuwa nagłówek albo sprawdza `typeof process`).
  - Intent: within
- **Fix B**: Od razu zabezpieczyć wywołanie (`typeof process !== "undefined" && process.cpuUsage`) bez czekania na C5.
  - Intent: changes decyzja z góry „commit 1b46963 zostaje bez zmian do sprawdzenia na prawdziwym Workerze”.
- **Decision**: AUTO-FIX (normalne używanie): `GET /` na prawdziwym Workerze to zwykła ścieżka Ani (C3, C5), a wywołanie `process.cpuUsage()` mogłoby tam dać 500. Opcja A mieści się w intencji, bo decyzja człowieka z `change.md` każe zostawić commit `1b46963` do sprawdzenia C5 i poprawić go dopiero po błędzie. Opcja B zmieniałaby tę decyzję, więc uwaga nie trafia na bramkę 1. (Option: Fix A — bez zmiany kodu; poprawkę zrobi kawałek, gdy C5 pokaże błąd.)

### F2 — Nagłówek `x-czas-procesora` nie ma testu

- **Severity**: 👁 OBSERVATION
- **Location**: test/strona.test.js
- **Detail**: Żaden test ani kryterium nie sprawdza nagłówka z commitu 1b46963.
- **Fix**: Dodać test obecności nagłówka, jeśli zostanie po sprawdzeniu C5.
- **Decision**: AUTO-SKIP (przypadek szczególny): brak testu nagłówka `x-czas-procesora` nie łamie żadnego kryterium i nie wynika ze zwykłego używania. Nagłówek może zniknąć albo zmienić się po wyniku C5, więc test dziś byłby spekulacją, a w Node i tak przechodziłby także tam, gdzie Worker rzuca wyjątek.

### F3 — Starter nie zamyka serwera, gdy zapis wyniku się nie uda

- **Severity**: 👁 OBSERVATION
- **Location**: narzedzia/na_zywo_suma.js:30-34
- **Detail**: Gdy `writeFileSync` rzuci wyjątek (np. brak `NA_ZYWO_WYNIK`), `serwer.close()` się nie wykona. To samo jest we wzorze `na_zywo.js`.
- **Fix**: Zamknąć serwer w `finally`.
- **Decision**: AUTO-SKIP (przypadek szczególny): `serwer.close()` nie wykona się tylko wtedy, gdy zabraknie `NA_ZYWO_WYNIK`, a to błąd wywołania startera poza scenariuszem Ani. Nieobsłużony wyjątek i tak kończy proces razem z serwerem, a starter powiela wzór `na_zywo.js`.
