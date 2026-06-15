import axios from 'axios';

/**
 * Dev / `vite preview`: use relative `/api/game` so Vite proxies to the backend (avoids CORS
 * and works whether you open the app via localhost or 127.0.0.1).
 * Production: set `VITE_API_BASE_URL` (e.g. https://api.example.com) or it defaults to localhost:8080.
 */
const API_ORIGIN = import.meta.env.VITE_API_BASE_URL ?? (import.meta.env.DEV ? '' : 'http://localhost:8080');
const trimmed = String(API_ORIGIN).replace(/\/$/, '');
const BASE_URL = trimmed === '' ? '/api/game' : `${trimmed}/api/game`;

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

export const createGame = () =>
  api.post('/new').then((res) => res.data);

export const getGameState = (gameId) =>
  api.get(`/${gameId}`).then((res) => res.data);

export const rollDice = (gameId) =>
  api.post(`/${gameId}/roll`).then((res) => res.data);

export const moveToken = (gameId, tokenId) =>
  api.post(`/${gameId}/move`, { tokenId }).then((res) => res.data);

export const resetGame = (gameId) =>
  api.post(`/${gameId}/reset`).then((res) => res.data);
