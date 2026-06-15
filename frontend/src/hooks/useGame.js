import { useState, useCallback, useRef, useEffect } from 'react';
import * as gameApi from '../api/gameApi';
import { detectCaptureFlights } from '../utils/captureFlight';

export function useGame() {
  const [gameId, setGameId] = useState(null);
  const [gameState, setGameState] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [captureFlightQueue, setCaptureFlightQueue] = useState([]);
  const gameRef = useRef(null);

  useEffect(() => {
    gameRef.current = gameState;
  }, [gameState]);

  const handleRequest = useCallback(async (fn) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fn();
      setGameState(data);
      return data;
    } catch (err) {
      const message = err.response?.data?.message ?? err.message ?? 'Unknown error';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const createGame = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await gameApi.createGame();
      setGameId(data.gameId);
      setGameState(data);
      setCaptureFlightQueue([]);
      return data;
    } catch (err) {
      const message = err.response?.data?.message ?? err.message ?? 'Unknown error';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const rollDice = useCallback(() => {
    if (!gameId) return;
    return handleRequest(() => gameApi.rollDice(gameId));
  }, [gameId, handleRequest]);

  const moveToken = useCallback(async (tokenId) => {
    if (!gameId) return;
    setLoading(true);
    setError(null);
    const prev = gameRef.current;
    try {
      const data = await gameApi.moveToken(gameId, tokenId);
      const flights = detectCaptureFlights(prev, data);
      if (flights.length) {
        setCaptureFlightQueue((q) => [...q, ...flights]);
      }
      setGameState(data);
      return data;
    } catch (err) {
      const message = err.response?.data?.message ?? err.message ?? 'Unknown error';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [gameId]);

  const finishCaptureFlight = useCallback(() => {
    setCaptureFlightQueue((q) => q.slice(1));
  }, []);

  const resetGame = useCallback(async () => {
    if (!gameId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await gameApi.resetGame(gameId);
      setCaptureFlightQueue([]);
      setGameState(data);
      return data;
    } catch (err) {
      const message = err.response?.data?.message ?? err.message ?? 'Unknown error';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [gameId]);

  // Clears local state entirely — returns user to the Lobby screen.
  const leaveGame = useCallback(() => {
    setGameId(null);
    setGameState(null);
    setError(null);
    setCaptureFlightQueue([]);
  }, []);

  return {
    gameId,
    gameState,
    loading,
    error,
    createGame,
    rollDice,
    moveToken,
    resetGame,
    leaveGame,
    activeCaptureFlight: captureFlightQueue[0] ?? null,
    finishCaptureFlight,
  };
}
