import { buildCapturePathToYard } from './boardLayout';

/**
 * After a move, find tokens that went from ACTIVE on the track to HOME (captured).
 * Returns flight descriptors for visual animation.
 */
export function detectCaptureFlights(prev, next) {
  if (!prev?.players || !next?.players) return [];
  const flights = [];
  for (const nextPl of next.players) {
    for (const t of nextPl.tokens) {
      if (t.state !== 'HOME') continue;
      const prevPl = prev.players.find((p) => p.color === nextPl.color);
      const prevTok = prevPl?.tokens.find((x) => x.id === t.id);
      if (
        prevTok?.state === 'ACTIVE' &&
        typeof prevTok.absolutePosition === 'number' &&
        prevTok.absolutePosition >= 0
      ) {
        flights.push({
          id: t.id,
          color: nextPl.color,
          path: buildCapturePathToYard(nextPl.color, prevTok.absolutePosition, t.id),
        });
      }
    }
  }
  return flights;
}
