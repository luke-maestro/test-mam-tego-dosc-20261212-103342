---
project: "Dziennik treningów"
version: 1
status: draft
created: 2026-12-11
updated: 2026-12-12
prd_version: 1
main_goal: low-complexity
top_blocker: none
---

# Roadmap: Dziennik treningów

> Powstała z `context/foundation/prd.md` (v1).

## At a glance

| ID   | Change ID    | Outcome (user can …) | Prerequisites | PRD refs | Status |
| ---- | ------------ | -------------------- | ------------- | -------- | ------ |
| S-01 | lista-treningow | Ania widzi listę swoich treningów | — | US-01 | done |
| S-02 | wpis-treningu | Ania widzi pod listą sumę minut wszystkich treningów | — | US-01 | ready |

## Baseline

- **Frontend:** present — strona `/` z listą treningów w `src/index.js`.
- **Deploy / infra:** present — Cloudflare Workers, wersja bez włączenia i włączenie z GitHub Actions (`## Wdrożenie` w `CLAUDE.md`).

## Slices

### S-01: Lista treningów

- **Outcome:** Ania widzi listę swoich treningów
- **Change ID:** lista-treningow
- **PRD refs:** US-01, FR-001
- **Prerequisites:** —
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** —
- **Risk:** zrobione
- **Status:** done
- **Potrzebuje:** nic

### S-02: Wpis treningu

- **Outcome:** Ania widzi pod listą sumę minut wszystkich treningów
- **Change ID:** wpis-treningu
- **PRD refs:** US-01, FR-001
- **Prerequisites:** —
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** —
- **Risk:** suma liczona z listy treningów w kodzie, bez zapisu i bez bazy
- **Status:** ready
- **Potrzebuje:** nic

## Done

- **S-02: Ania widzi pod listą sumę minut wszystkich treningów** — Archived 2026-12-12 → `context/archive/2026-12-12-wpis-treningu/`. Lesson: —.
