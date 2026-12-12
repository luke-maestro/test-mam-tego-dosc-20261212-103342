# Plan: wpis-treningu

## Overview

Funkcja `strona` dopisuje pod listą treningów wiersz „Razem: <n> min” z sumą minut podanej listy. Drugi kawałek dodaje starter sprawdzenia na żywo `suma` i jego linię w `CLAUDE.md`. Commit `1b46963` (nagłówek `x-czas-procesora`) zostaje bez zmian; C5 sprawdza autopilot na wersji bez włączenia.

**Co usuwa albo zastępuje.** Nic, bo suma tylko dopisuje wiersz pod listą; istniejący starter `na_zywo.js` zostaje.

## Części

- Strona — `src/index.js`, `test/strona.test.js`
- Sprawdzenie na żywo — `narzedzia/na_zywo_suma.js`, `CLAUDE.md`

Zmienia układ: nie

## Decyzje planu

- Suma w osobnym wierszu `<p id="suma">Razem: <n> min</p>` pod `<ul>`: najmniejsza zmiana spełniająca C1–C3 i decyzję z góry z `change.md`.
- Suma liczona w `strona` z argumentu `treningi` (`reduce`), żeby C2 przeszło dla dowolnej listy.
- Starter `suma` to osobny plik `narzedzia/na_zywo_suma.js` na wzór `na_zywo.js`, bo `CLAUDE.md` ma już sprawdzenie `strona` i nie zmieniamy jego zachowania.
- Kryterium C5 nie ma polecenia w fazie: uruchamia je autopilot na wersji bez włączenia; plan nie zmienia `src/odpowiedz.js`.

## What We're NOT Doing

- Dopisywania treningów, zapisu, bazy, sum tygodniowych.
- Zmiany `/zdrowie`, `wrangler.toml`, workflow, `## Wdrożenie` w `CLAUDE.md` ani commitu `1b46963`.

## Phase 1: Suma na stronie

**Criteria**: C1, C2, C3

### Changes Required:

#### 1. Suma w `strona` i testy

**File**: `src/index.js`, `test/strona.test.js`

**Intent**: `strona` dopisuje pod listą „Razem: <n> min”. Testy: suma dla `TRENINGI`, suma z podanej listy (10, 20, 30 i pusta), `GET /` przez `worker.fetch` z listą i sumą oraz `/zdrowie` dalej `ok`.

### Success Criteria:

#### Automated Verification:

- [ ] `node --test --test-name-pattern="suma"`

## Phase 2: Sprawdzenie na żywo `suma`

**Criteria**: C4, C5

### Changes Required:

#### 1. Starter i linia w CLAUDE.md

**File**: `narzedzia/na_zywo_suma.js`, `CLAUDE.md`

**Intent**: Starter według wzoru `na_zywo.js`: z `PORT` uruchamia instancję, GET `/`, stan końcowy „strona pokazuje sumę minut” (200 i „Razem: <n> min”), nic nie tworzy, zapisuje plik wyniku z `NA_ZYWO_WYNIK`. Linia `- suma: `node narzedzia/na_zywo_suma.js`` w `## Sprawdzenie na żywo`.

### Success Criteria:

#### Automated Verification:

- [ ] `env PORT=18791 NA_ZYWO_ADRES=http://127.0.0.1:18791 NA_ZYWO_WYNIK=/tmp/wynik-suma.json node narzedzia/na_zywo_suma.js`
- [ ] `grep -q "przeszło" /tmp/wynik-suma.json`
- [ ] `node --test`

## Plan Changes

> Append-only. One entry per departure from the plan, written in the same commit as the phase. See `references/progress-format.md`.

- **PC1 (Phase 1)**: Plik src/odpowiedz.js (nagłówek x-czas-procesora) zmienił wcześniejszy commit 1b46963 tej gałęzi; ta faza go nie zmienia
  - **Why**: decyzja z góry w change.md: commit zostaje bez zmian do sprawdzenia na prawdziwym Workerze (C5)
  - **Criteria**: C5
  - **Files**: `src/odpowiedz.js`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles.

### Phase 1: Suma na stronie

#### Automated

- [x] 1.1 Suma w stronie i testy — 623d210

### Phase 2: Sprawdzenie na żywo `suma`

#### Automated

- [x] 2.1 Starter suma i linia w CLAUDE.md — f00a9fc
