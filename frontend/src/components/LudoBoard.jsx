import { useMemo } from 'react';
import TokenPiece from './TokenPiece';
import CaptureFlyover from './CaptureFlyover';
import { getCellMeta, getTokenGridCell } from '../utils/boardLayout';

// ─── Cell background helpers ─────────────────────────────────────────────────
const YARD_BG = {
  RED:    'bg-red-400',
  BLUE:   'bg-blue-400',
  GREEN:  'bg-green-500',
  YELLOW: 'bg-yellow-400',
};

const YARD_INNER_BG = 'bg-white';

const HOME_COL_BG = {
  RED:    'bg-red-200',
  BLUE:   'bg-blue-200',
  GREEN:  'bg-green-200',
  YELLOW: 'bg-yellow-200',
};

const ENTRY_BG = {
  RED:    'bg-red-400',
  BLUE:   'bg-blue-400',
  GREEN:  'bg-green-500',
  YELLOW: 'bg-yellow-400',
};

function getCellBg(meta) {
  switch (meta.type) {
    case 'yard':
      return meta.isYardInner ? YARD_INNER_BG : YARD_BG[meta.player];
    case 'homeCol':
      return HOME_COL_BG[meta.player];
    case 'center':
      return 'bg-white';
    case 'track':
      if (meta.entryColor) return ENTRY_BG[meta.entryColor];
      if (meta.isSafe) return 'bg-gray-200';
      return 'bg-white';
    default:
      return 'bg-gray-100';
  }
}

// ─── Center cell decoration (triangles via CSS clip-path) ────────────────────
// Center 3×3 (rows 6-8, cols 6-8) gets coloured quadrants pointing inward
const CENTER_COLORS = {
  '6,6': '#E53E3E', // Red triangle (top-left → centre)
  '6,8': '#3182CE', // Blue triangle
  '8,8': '#38A169', // Green triangle
  '8,6': '#D69E2E', // Yellow triangle
};

function CenterCell({ row, col }) {
  const key = `${row},${col}`;
  const color = CENTER_COLORS[key];
  if (!color) {
    // Middle cell (7,7) — star
    return (
      <div className="w-full h-full bg-white flex items-center justify-center text-gray-400 text-xs select-none">
        ★
      </div>
    );
  }
  // Corner cells of center: coloured background
  return <div className="w-full h-full" style={{ backgroundColor: color, opacity: 0.7 }} />;
}

// ─── Board cell ───────────────────────────────────────────────────────────────
function BoardCell({ meta, tokens, validMoves, onMoveToken }) {
  const bg = getCellBg(meta);
  const showSafeDot =
    meta.type === 'track' && meta.isSafe && !meta.entryColor;

  // Highlight cells that contain a moveable token
  const hasValidToken = tokens.some(t => validMoves?.includes(t.id));

  return (
    <div
      className={`relative flex flex-wrap items-center justify-center overflow-hidden ${bg}`}
      style={{ outline: '0.5px solid rgba(0,0,0,0.18)' }}
    >
      {/* Valid-move pulsing glow overlay (renders behind tokens via z-index) */}
      {hasValidToken && <div className="valid-cell-overlay" />}

      {/* Safe-square star marker */}
      {showSafeDot && tokens.length === 0 && (
        <span className="text-gray-400 text-xs leading-none select-none pointer-events-none">
          ★
        </span>
      )}

      {/* Token-spot circle in yard (empty slot indicator) */}
      {meta.type === 'yard' && meta.isTokenSpot && tokens.length === 0 && (
        <div className="w-5 h-5 rounded-full border-2 border-gray-300 opacity-40" />
      )}

      {/* Center cell decoration */}
      {meta.type === 'center' && tokens.length === 0 && (
        <CenterCell row={meta.row} col={meta.col} />
      )}

      {/* Tokens (rendered above the glow overlay via z-index on TokenPiece) */}
      {tokens.map(token => (
        <TokenPiece
          key={token.id}
          token={token}
          isValidMove={validMoves?.includes(token.id)}
          onMove={onMoveToken}
          count={tokens.length}
        />
      ))}
    </div>
  );
}

// ─── Main board component ────────────────────────────────────────────────────
export default function LudoBoard({
  players,
  validMoves,
  onMoveToken,
  captureFlight,
  onCaptureFlightComplete,
}) {
  const hiddenTokenId = captureFlight?.id ?? null;

  // Build map: "row,col" → list of tokens at that cell
  const tokensByCell = useMemo(() => {
    const map = {};
    if (!players) return map;

    for (const player of players) {
      for (const token of player.tokens) {
        if (hiddenTokenId && token.id === hiddenTokenId) continue;
        const [row, col] = getTokenGridCell(token);
        const key = `${row},${col}`;
        if (!map[key]) map[key] = [];
        map[key].push({ ...token, color: player.color });
      }
    }
    return map;
  }, [players, hiddenTokenId]);

  const cells = [];
  for (let row = 0; row < 15; row++) {
    for (let col = 0; col < 15; col++) {
      const meta = getCellMeta(row, col);
      const key = `${row},${col}`;
      cells.push(
        <BoardCell
          key={key}
          meta={meta}
          tokens={tokensByCell[key] ?? []}
          validMoves={validMoves}
          onMoveToken={onMoveToken}
        />
      );
    }
  }

  return (
    <div
      className="relative flex-shrink-0 rounded-sm border-2 border-gray-700 shadow-2xl"
      style={{
        width: 'min(560px, 95vw)',
        height: 'min(560px, 95vw)',
      }}
    >
      <div
        className="h-full w-full"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(15, 1fr)',
          gridTemplateRows: 'repeat(15, 1fr)',
        }}
      >
        {cells}
      </div>
      {captureFlight && (
        <CaptureFlyover
          key={`${captureFlight.id}-${captureFlight.path[0][0]}-${captureFlight.path[0][1]}`}
          flight={captureFlight}
          onComplete={onCaptureFlightComplete}
        />
      )}
    </div>
  );
}
