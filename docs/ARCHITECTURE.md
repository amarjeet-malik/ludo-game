# Architecture

## Purpose

This repository implements a **local, four-player Ludo** experience: one human operates the UI on behalf of all colors in turn. The **Spring Boot** service holds authoritative game state and rules; the **React** client renders the board and issues REST calls. There is no multiplayer networking or persistence across server restarts.

---

## High-level layout

```mermaid
flowchart LR
  subgraph client [React + Vite]
    UI[App / LudoBoard / DicePanel]
    Hook[useGame]
    API[gameApi.js]
  end
  subgraph server [Spring Boot]
    Ctrl[GameController]
    Svc[GameService]
    Eng[GameEngine]
    State[(In-memory sessions)]
  end
  UI --> Hook --> API
  API -->|HTTP JSON| Ctrl --> Svc --> Eng
  Svc --> State
```

- **`GameController`**: HTTP adapter; maps exceptions to `400` + text body.
- **`GameService`**: `ConcurrentHashMap` of `gameId` → `GameState`; orchestrates engine calls.
- **`GameEngine`**: Pure Java rules (no Spring); mutates `GameState` in place.
- **`GameBoard`**: Constants — track length, entry squares, safe squares, finish progress.
- **Models** (`GameState`, `Player`, `Token`, enums): domain objects; **DTOs** mirror them for JSON.

---

## Game engine — design decisions

1. **Stateless engine class**  
   `GameEngine` keeps no per-game fields (only a shared `Random`). Every operation receives the live `GameState`, which keeps the logic testable and free of framework coupling.

2. **Phases**  
   - `ROLL`: only `rollDice` is legal.  
   - `MOVE`: only `moveToken` with an id in `validMoves` is legal.  
   - `GAME_OVER`: terminal.

3. **Triple six**  
   Three consecutive `6` rolls for the same turn chain forfeit the turn; the third roll sets `diceValue` to `0`, clears moves, and advances `currentPlayer`.

4. **No valid moves**  
   After a roll, if `computeValidMoves` is empty, the service/engine advances to the next player without requiring a move POST.

5. **Captures**  
   On the main track only, non-safe squares: capture happens only if **exactly one** opponent token occupies the landing cell (stack-friendly / mobile-style rule). Safe squares are listed in `GameBoard.SAFE_SQUARES`.

6. **Bonus turn**  
   Rolling a `6` grants another roll for the same player unless the triple-six rule fires. After a successful move with a `6`, phase returns to `ROLL` for the same `currentPlayer`.

7. **Token progress (backend)**  
   Documented on `Token` and `GameBoard`: HOME uses `-1`; main track `0–51`; home stretch `52–56`; finished `57`. The API exposes `absolutePosition` / `homeStretchStep` via `TokenDTO` for the UI.

---

## Frontend structure

| Path | Role |
|------|------|
| `src/api/gameApi.js` | Axios instance; base URL from `VITE_API_BASE_URL` or dev proxy |
| `src/hooks/useGame.js` | Session state, loading/errors, wraps API; queues capture animations |
| `src/App.jsx` | Lobby → game → winner screens; wires hook to board and panels |
| `src/components/LudoBoard.jsx` | Board rendering and token interaction |
| `src/components/DicePanel.jsx` | Roll button and dice display |
| `src/components/PlayerPanel.jsx` | Per-player summary |
| `src/utils/boardLayout.js` | Geometry / layout for tokens |
| `src/utils/captureFlight.js` | Detects capture transitions for `CaptureFlyover` |

**Dev proxy:** `vite.config.js` forwards `/api` to `http://localhost:8080`, so the browser uses same-origin requests and avoids CORS during local development.

---

## Dependencies (conceptual)

- **Backend:** Spring Web, Lombok; JUnit tests under `backend/src/test` exercise `GameEngine`.
- **Frontend:** React 19, Vite 8, Tailwind, Axios. Node **20.19+** required for Vite 8.

---

## Common use cases

| Goal | Approach |
|------|----------|
| New match | `POST /api/game/new`, keep `gameId` in client state |
| Refresh UI | `GET /api/game/{gameId}` |
| Same players, new board | `POST /api/game/{gameId}/reset` |
| Leave to lobby | Client clears `gameId` (server session remains until GC or shutdown) |

---

## Pitfalls and limitations

1. **In-memory sessions** — Deploying or restarting the backend loses every `gameId`. There is no database.
2. **Single client assumption** — Two browsers with the same `gameId` would interleave mutations unpredictably; the app is built for one operator.
3. **400 response body** — Plain string, not JSON; generic error parsers expecting `{ message }` may need a fallback (the bundled hook uses one).
4. **CORS in production** — If the UI and API are on different origins, extend `CorsConfig` (or serve the SPA from the same host as the API).
5. **`MoveResult`** — Returned from `engine.applyMove` but not exposed over HTTP; the client infers captures by diffing previous and new `GameStateDTO` for animations.

---

## Testing

- Run backend unit tests: `cd backend && mvn test`  
  Core rules are covered in `GameEngineTest`.

For manual checks, start backend then frontend per the root README and walk through roll → move → win and reset paths.
