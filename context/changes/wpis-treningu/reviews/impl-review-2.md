<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: wpis-treningu (różnica po nieudanym sprawdzeniu na commicie 27ce963)

- **Plan**: context/changes/wpis-treningu/plan.md
- **Scope**: różnica `git diff 27ce963c465169b46ef8d63c0791d123f677ca1a..HEAD` (poprawka nagłówka `x-czas-procesora`), fazy 1–2 z 2
- **Date**: 2026-12-12
- **Verdict**: APPROVED
- **Findings**: 0 critical 0 warnings 1 observations

## Sprawdzenie punktów tego przeglądu

- Sekrety w CI: różnica nie dodaje ani nie zmienia pliku w `.github/workflows/` ani w `context/changes/wpis-treningu/chronione/.github/workflows/`; punkt nie dotyczy tej różnicy, bez uwagi.
- Migracje bazy: różnica nie dodaje migracji (zmienia `src/odpowiedz.js`, `test/strona.test.js`, `change.md`); bez uwagi.
- Linia samonaprawy (`change.md`, `## Zatrzymania autopilota`, krok przygotowanie-wdrozenia): ma wszystkie trzy części (Fałszywe założenie, Co jeszcze je łamie, Poprawka). Test `czasProcesora nie rzuca błędu bez process.cpuUsage…` bez poprawki pada (`czasProcesora` nie istnieje) i sprawdza też inne kształty niż brak `process`: `{}` (process bez `cpuUsage`) i obecny `cpuUsage` (`"12"`). Bez uwagi.
- Warunek wstępny (`validate_change.py --rules 1,2,4,6`): exit 0, R6 nie zgłoszona.

## Wyniki poleceń i kryteriów

- `node --test --test-name-pattern="suma"` i `node --test`: bez przebiegu: bramka przed scaleniem (krok autopilota, przegląd nie zmienił kodu; `--ran` nie przyjął przebiegów implementacji, bo drzewo różni się od ich commitów o poprawkę `src/odpowiedz.js` i `test/strona.test.js`).
- C1–C3: nie złamane przez różnicę; poprawka zmienia tylko to, czy nagłówek jest dodany (`src/odpowiedz.js:11-14`), a treść strony i `/zdrowie` zostają bez zmian. Ich wynik daje bramka przed scaleniem.
- C4: starter i linia `- suma:` nie zmieniają się w tej różnicy.
- C5: kod, który na Workerze rzucał wyjątek (`process.cpuUsage()` bez warunku), jest zastąpiony `czasProcesora()` z `globalThis.process` i sprawdzeniem `typeof proces.cpuUsage` (`src/odpowiedz.js:4-8`); wynik sprawdzenia `suma` na wersji bez włączenia zapisuje autopilot po wdrożeniu.

## Findings

### F1 — Test nie sprawdza `html()` bez `process` (ścieżki, która dawała 500)

- **Severity**: 👁 OBSERVATION
- **Location**: test/strona.test.js:37-42
- **Detail**: Test sprawdza `czasProcesora(proces)` z podanym argumentem, ale nie `html()` w warunkach Workera; domyślny argument `globalThis.process` jest używany tylko wewnątrz `html()`. Przywrócenie w `html()` bezpośredniego `process.cpuUsage()` przy niezmienionym `czasProcesora` nie wywaliłoby żadnego testu. Regresję w kodzie na Workerze i tak pokaże sprawdzenie na żywo (C5).
- **Fix**: Dopisać test, który na czas próby ustawia `globalThis.process = undefined`, sprawdza że `html("x")` daje status 200 bez nagłówka `x-czas-procesora`, i przywraca `process`.
- **Decision**: AUTO-SKIP (przypadek szczególny): Brakujący test dotyczy tylko hipotetycznego cofnięcia poprawki w `html()`; gałęzie `czasProcesora` są już przetestowane, a C5 sprawdza stronę na prawdziwym Workerze.
