# Ludo Game — Documentation

This folder holds deeper documentation for contributors and integrators. For setup and how to run the app, see the [root README](../README.md).

| Document | Contents |
|----------|----------|
| [API.md](./API.md) | HTTP REST contract, request/response shapes, errors, examples |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | System layout, game engine design, frontend flow, pitfalls |

## Quick glossary

| Term | Meaning |
|------|---------|
| **Game session** | One in-memory game keyed by `gameId` (UUID). Lost when the JVM stops. |
| **Phase** | `ROLL` (dice), `MOVE` (pick token), or `GAME_OVER`. |
| **Progress** | Backend-only: steps from a token’s entry square; see `GameBoard` constants in code. |
| **Absolute position** | Index `0–51` on the shared 52-cell outer track (used in API for `ACTIVE` tokens). |
