<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: wpis-treningu (różnica po nieudanym sprawdzeniu na commicie 1e8ba9d)

- **Plan**: context/changes/wpis-treningu/plan.md
- **Scope**: różnica `git diff 1e8ba9dd9bd347f3408d6a4d93eb3f7c8a1bd4a5 HEAD` (b5ba01d, 8a2084f, 2ba6bd4): `src/odpowiedz.js`, `test/strona.test.js`, `change.md`; tylko linie poprawki, nie pełny przegląd zmiany
- **Date**: 2026-12-12
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 2 observations

## Punkty przeglądu z prośby

- Sekrety w CI: różnica nie dodaje ani nie zmienia plików w `.github/workflows/` ani w `context/changes/wpis-treningu/chronione/.github/workflows/`; punkt nie dotyczy tej różnicy.
- Migracje bazy: różnica nie dodaje migracji (projekt nie ma bazy); punkt nie dotyczy tej różnicy.
- Linie samonaprawy (10:41 i 10:44): obie mają części „Fałszywe założenie”, „Co jeszcze je łamie” i „Poprawka”. Dodane asercje testu padają na kodzie sprzed poprawki (`cpuUsage` rzuca wyjątek: stary kod rzuca; `cpuUsage` zwraca `{}`: stary kod daje `"NaN"`) i sprawdzają też przykład spoza zatrzymania (pusty wynik), więc poprawka ma wymagany test.

## Wyniki poleceń (krok 3)

- `node --test`, `node --test --test-name-pattern="suma"`, `env PORT=18791 … node narzedzia/na_zywo_suma.js`: bez przebiegu: bramka przed scaleniem (krok autopilota, przegląd nie zmienił kodu; wpisy przebiegu implementacji dotyczą drzewa sprzed poprawki, więc `--ran` zwrócił `RAN:`). Sprawdzenie na żywo `suma` na wersji bez włączenia uruchamia autopilot po tej poprawce (C5).
- C1–C3: poprawka nie dotyka `src/index.js`; `html()` dalej dostaje ten sam wiersz sumy (bez przebiegu, jak wyżej).
- C4: poprawka nie dotyka startera ani `CLAUDE.md`.
- C5: w `src/odpowiedz.js` nie ma już wywołania, które rzuca wyjątek (`czasProcesora` łapie wyjątek); wynik sprawdzenia na wersji bez włączenia nie jest jeszcze znany.

## Findings

### F1 — Komentarz podaje hipotezę o przyczynie 500 jako fakt

- **Severity**: 👁 OBSERVATION
- **Location**: src/odpowiedz.js:2-4, test/strona.test.js:42
- **Detail**: Linia samonaprawy z 10:44 mówi „najpewniej” i „przyczyny nie widać w logu”, a komentarz w kodzie twierdzi, że Worker „ma atrapę `process`, której `cpuUsage` istnieje, ale rzuca wyjątek”. Komunikat `[unenv] process.cpuUsage is not implemented yet!` w teście jest wymyślony, a nie zaobserwowany. Gdyby 1101 miał inną przyczynę, poprawka nie pomoże (linia zapowiada wtedy trzecią próbę).
- **Fix**: Zmienić komentarz na „możliwe”/„podejrzenie” zamiast stwierdzenia.
- **Decision**: AUTO-SKIP (styl): to uwaga o brzmieniu komentarza (hipoteza zapisana jak fakt), bez wpływu na działanie. Strona odpowiada 200 bez nagłówka niezależnie od przyczyny 1101, a czy poprawka pomogła, pokaże sprawdzenie C5 na wersji bez włączenia.

### F2 — Test sprawdza funkcję, a nie ścieżkę `/` z rzucającym `process`

- **Severity**: 👁 OBSERVATION
- **Location**: test/strona.test.js:37-44
- **Detail**: `html()` woła `czasProcesora()` z domyślnym `globalThis.process`, więc test nie pokazuje, że `GET /` odpowiada 200 przy rzucającym globalnym `process`; nazwa testu nie wspomina też o nowych przypadkach (wyjątek, pusty wynik). Podobna uwaga była już w impl-review-2 F1 (AUTO-SKIP).
- **Fix**: Opcjonalnie dodać test z podmienionym `globalThis.process` i uzupełnić nazwę testu.
- **Decision**: AUTO-SKIP (przypadek szczególny): w `html()` jest jedno wywołanie `czasProcesora()`, a jej gałęzie (wyjątek, pusty wynik, brak `cpuUsage`) mają testy. Brakujący test z podmienionym globalnym `process` dotyczy tylko hipotetycznego cofnięcia poprawki w `html()`, tak jak w impl-review-2 F1, a C5 sprawdza stronę na prawdziwym Workerze.
