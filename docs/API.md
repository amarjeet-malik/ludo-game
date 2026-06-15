# REST API — `/api/game`

All endpoints are served by the Spring Boot application (default `http://localhost:8080`). The React dev server proxies `/api` to that origin so the browser can use relative URLs in development.

**Base path:** `/api/game`

**Content type:** JSON for successful responses and for request bodies where noted.

---

## Overview

The API drives a single-board, four-player Ludo session. The server owns all rules: dice rolls, valid moves, captures, turn order, and win detection. The client only displays `GameStateDTO` and sends minimal commands (`roll`, `move` with `tokenId`).

---

## Endpoints

### `POST /api/game/new`

Creates a new game and returns its initial state.

| | |
|--|--|
| **Request body** | None |
| **Success** | `200 OK` — `GameStateDTO` |
| **Errors** | None for a normal create |

**Example (curl):**

```bash
curl -s -X POST http://localhost:8080/api/game/new | jq .
```

---

### `GET /api/game/{gameId}`

Returns the current state for an existing session.

| | |
|--|--|
| **Path** | `gameId` — UUID string returned by `POST /new` |
| **Success** | `200 OK` — `GameStateDTO` |
| **Errors** | `400 Bad Request` — plain text, e.g. `Game not found: <id>` |

```bash
curl -s "http://localhost:8080/api/game/$GAME_ID" | jq .
```

---

### `POST /api/game/{gameId}/roll`

Rolls the dice for the **current** player, updates `diceValue`, `validMoves`, and `phase` according to rules (including triple-six forfeit and auto-skip when no moves exist).

| | |
|--|--|
| **Path** | `gameId` |
| **Request body** | None |
| **Success** | `200 OK` — `GameStateDTO` |
| **Errors** | `400 Bad Request` — e.g. wrong phase (`Cannot roll dice now — phase is MOVE`) |

```bash
curl -s -X POST "http://localhost:8080/api/game/$GAME_ID/roll" | jq .
```

**Behavior notes:**

- If the roll is the third consecutive `6`, the turn is forfeited: `diceValue` becomes `0`, `validMoves` empty, phase returns to `ROLL` for the **next** player.
- If there are no legal moves for the roll, the engine advances to the next player automatically (still `200` with updated state).

---

### `POST /api/game/{gameId}/move`

Applies a move for the current player using the dice value from the last successful roll in `MOVE` phase.

| | |
|--|--|
| **Path** | `gameId` |
| **Request body** | JSON object `MoveRequest` |
| **Success** | `200 OK` — `GameStateDTO` |
| **Errors** | `400 Bad Request` — wrong phase, invalid `tokenId`, or token not in `validMoves` |

**Request body (`MoveRequest`):**

| Field | Type | Description |
|-------|------|-------------|
| `tokenId` | string | ID of one of the current player’s tokens; must appear in `validMoves` |

```bash
curl -s -X POST "http://localhost:8080/api/game/$GAME_ID/move" \
  -H "Content-Type: application/json" \
  -d '{"tokenId":"RED_1"}' | jq .
```

---

### `POST /api/game/{gameId}/reset`

Replaces the session’s game state with a fresh `GameState` for the **same** `gameId` (new board, Red to roll). Useful for “Play again” without changing the client’s stored id.

| | |
|--|--|
| **Path** | `gameId` |
| **Request body** | None |
| **Success** | `200 OK` — `GameStateDTO` |
| **Errors** | `400` if `gameId` is unknown |

---

## Response shape — `GameStateDTO`

| Field | Type | Description |
|-------|------|-------------|
| `gameId` | string | Session id |
| `currentPlayer` | string | `RED`, `BLUE`, `GREEN`, or `YELLOW` |
| `diceValue` | number | Last roll `1–6`, or `0` if not rolled / forfeited triple-six |
| `diceRolled` | boolean | Whether the current player has a pending roll result for UI |
| `consecutiveSixes` | number | Count toward triple-six rule (`0–2` in normal play) |
| `validMoves` | string[] | Token ids that may be moved; empty if phase is not `MOVE` or no moves |
| `players` | `PlayerDTO[]` | All four players |
| `winner` | string \| null | Winner color name when `phase === "GAME_OVER"` |
| `phase` | string | `ROLL`, `MOVE`, or `GAME_OVER` |

### `PlayerDTO`

| Field | Type | Description |
|-------|------|-------------|
| `color` | string | `RED`, `BLUE`, `GREEN`, `YELLOW` |
| `tokens` | `TokenDTO[]` | That player’s four tokens |

### `TokenDTO`

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Stable id within the player (e.g. `RED_1`) |
| `state` | string | `HOME`, `ACTIVE`, `HOME_STRETCH`, `FINISHED` |
| `absolutePosition` | number | `0–51` on outer track when `ACTIVE`; `-1` otherwise |
| `homeStretchStep` | number | `0` if not in home column; `1–5` in column; `6` when `FINISHED` |

---

## Error handling

`GameController` maps `IllegalArgumentException` and `IllegalStateException` to **`400 Bad Request`** with a **plain-text** body (the exception message), not a JSON `{ "message": "..." }` wrapper.

Clients should treat `response.data` as either JSON (success) or a string (typical 400). The bundled React hook falls back to `err.message` when a structured message is absent.

**Common causes:**

- Rolling when `phase !== ROLL`
- Moving when `phase !== MOVE`
- Unknown `gameId`
- `tokenId` not in `validMoves`

---

## CORS and production

- **CORS** is configured for `http://localhost:*` and `http://127.0.0.1:*` on `/api/**` (see `CorsConfig`).
- **Frontend production builds** can set `VITE_API_BASE_URL` (no trailing slash) so Axios calls `https://your-api/api/game/...` directly; otherwise the default is `http://localhost:8080` when not in Vite dev mode.

---

## Example flow

1. `POST /new` → store `gameId`, show board.
2. Loop: `POST .../roll` until `phase === "MOVE"` and user picks a token.
3. `POST .../move` with `{ "tokenId": "..." }`.
4. If `winner` is set, show end screen; optionally `POST .../reset` with same id.

There is no server-side “session” beyond the in-memory map: restarting the backend clears all games.
