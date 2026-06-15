// 15×15 grid (row 0=top, col 0=left).
// Home yards (6×6 corners):
//   RED    → rows 0-5,  cols 0-5
//   BLUE   → rows 0-5,  cols 9-14
//   GREEN  → rows 9-14, cols 9-14
//   YELLOW → rows 9-14, cols 0-5
// Cross arms: left (rows 6-8, cols 0-5), right (rows 6-8, cols 9-14),
//             top (rows 0-5, cols 6-8), bottom (rows 9-14, cols 6-8)
// Center 3×3: rows 6-8, cols 6-8

// ─── 52-square clockwise track ───────────────────────────────────────────────
// pos 0  = Red entry   (0,6)
// pos 13 = Blue entry  (6,14)
// pos 26 = Green entry (14,8)
// pos 39 = Yellow entry(8,0)
export const TRACK_CELLS = [
  // 0-2 : top edge of top arm →
  [0,6],[0,7],[0,8],
  // 3-7 : right col of top arm ↓
  [1,8],[2,8],[3,8],[4,8],[5,8],
  // 8-13: top row of right arm →  (safe @8, Blue entry @13)
  [6,9],[6,10],[6,11],[6,12],[6,13],[6,14],
  // 14-15: right col of right arm ↓
  [7,14],[8,14],
  // 16-20: bottom row of right arm ←
  [8,13],[8,12],[8,11],[8,10],[8,9],
  // 21-26: right col of bottom arm ↓  (safe @21, Green entry @26)
  [9,8],[10,8],[11,8],[12,8],[13,8],[14,8],
  // 27-28: bottom edge of bottom arm ←
  [14,7],[14,6],
  // 29-33: left col of bottom arm ↑
  [13,6],[12,6],[11,6],[10,6],[9,6],
  // 34-39: bottom row of left arm ←  (safe @34, Yellow entry @39)
  [8,5],[8,4],[8,3],[8,2],[8,1],[8,0],
  // 40-41: left col of left arm ↑
  [7,0],[6,0],
  // 42-46: top row of left arm →
  [6,1],[6,2],[6,3],[6,4],[6,5],
  // 47-51: left col of top arm ↑  (safe @47)
  [5,6],[4,6],[3,6],[2,6],[1,6],
];

// O(1) track-index lookup
const TRACK_CELL_MAP = new Map(
  TRACK_CELLS.map(([r, c], idx) => [`${r},${c}`, idx])
);

export const SAFE_SET = new Set([0, 8, 13, 21, 26, 34, 39, 47]);

export const ENTRY_SQUARES = { RED: 0, BLUE: 13, GREEN: 26, YELLOW: 39 };

const ENTRY_IDX_TO_COLOR = new Map(
  Object.entries(ENTRY_SQUARES).map(([color, idx]) => [idx, color])
);

// ─── Home columns (progress 52-56 = indices 0-4; progress 57/FINISHED = index 5)
export const HOME_COL_CELLS = {
  RED:    [[1,7],[2,7],[3,7],[4,7],[5,7],[6,7]],   // ↓ along col 7
  BLUE:   [[7,13],[7,12],[7,11],[7,10],[7,9],[7,8]], // ← along row 7
  GREEN:  [[13,7],[12,7],[11,7],[10,7],[9,7],[8,7]], // ↑ along col 7
  YELLOW: [[7,1],[7,2],[7,3],[7,4],[7,5],[7,6]],    // → along row 7
};

// ─── Token parking spots inside each home yard ───────────────────────────────
export const HOME_YARD_POSITIONS = {
  RED:    [[1,1],[1,3],[3,1],[3,3]],
  BLUE:   [[1,10],[1,12],[3,10],[3,12]],
  GREEN:  [[10,10],[10,12],[12,10],[12,12]],
  YELLOW: [[10,1],[10,3],[12,1],[12,3]],
};

// ─── Grid cell → [row, col] for a given token ────────────────────────────────
const TOKEN_COLOR_MAP = { R: 'RED', B: 'BLUE', G: 'GREEN', Y: 'YELLOW' };

export function getTokenGridCell(token) {
  const color = TOKEN_COLOR_MAP[token.id[0]];
  const tokenIdx = parseInt(token.id[1], 10) - 1;

  switch (token.state) {
    case 'HOME':
      return HOME_YARD_POSITIONS[color][tokenIdx];
    case 'ACTIVE':
      // Backend DTO field: absolutePosition (0-51 on the main 52-square track)
      return TRACK_CELLS[token.absolutePosition] ?? [7, 7];
    case 'HOME_STRETCH': {
      // Backend DTO field: homeStretchStep (1-5; step 1 = first cell, step 5 = last before finish)
      const idx = Math.max(0, Math.min(token.homeStretchStep - 1, 4));
      return HOME_COL_CELLS[color][idx];
    }
    case 'FINISHED':
      return HOME_COL_CELLS[color][5]; // finish cell (center-adjacent)
    default:
      return [7, 7];
  }
}

// ─── Classify every cell in the 15×15 grid ───────────────────────────────────
function yardMeta(row, col, player, innerRows, innerCols, spotRows, spotCols) {
  const isYardInner =
    row >= innerRows[0] && row <= innerRows[1] &&
    col >= innerCols[0] && col <= innerCols[1];
  const isTokenSpot = isYardInner && spotRows.includes(row) && spotCols.includes(col);
  return { type: 'yard', player, isYardInner, isTokenSpot };
}

/**
 * Grid cells walked when a captured token is sent home: reverse along the main
 * track from the capture square back to that color's entry, then into its yard slot.
 */
export function buildCapturePathToYard(playerColor, fromAbsolutePosition, tokenId) {
  const entry = ENTRY_SQUARES[playerColor];
  const pathIdxs = [fromAbsolutePosition];
  let cur = fromAbsolutePosition;
  for (let guard = 0; guard < 55 && cur !== entry; guard++) {
    cur = (cur - 1 + 52) % 52;
    pathIdxs.push(cur);
  }
  const tokenIdx = Math.max(0, Math.min(parseInt(tokenId[1], 10) - 1, 3));
  const cells = pathIdxs.map((i) => TRACK_CELLS[i]).filter(Boolean);
  cells.push(HOME_YARD_POSITIONS[playerColor][tokenIdx]);
  return cells;
}

export function getCellMeta(row, col) {
  // Yard corners
  if (row < 6 && col < 6)
    return yardMeta(row, col, 'RED',    [1,4],[1,4],    [1,3],[1,3]);
  if (row < 6 && col > 8)
    return yardMeta(row, col, 'BLUE',   [1,4],[10,13],  [1,3],[10,12]);
  if (row > 8 && col > 8)
    return yardMeta(row, col, 'GREEN',  [10,13],[10,13],[10,12],[10,12]);
  if (row > 8 && col < 6)
    return yardMeta(row, col, 'YELLOW', [10,13],[1,4],  [10,12],[1,3]);

  // Center 3×3
  if (row >= 6 && row <= 8 && col >= 6 && col <= 8)
    return { type: 'center', row, col };

  // Home columns (middle lane of each arm)
  if (col === 7 && row >= 1 && row <= 5)  return { type: 'homeCol', player: 'RED' };
  if (row === 7 && col >= 9 && col <= 13) return { type: 'homeCol', player: 'BLUE' };
  if (col === 7 && row >= 9 && row <= 13) return { type: 'homeCol', player: 'GREEN' };
  if (row === 7 && col >= 1 && col <= 5)  return { type: 'homeCol', player: 'YELLOW' };

  // Track cells
  const trackIdx = TRACK_CELL_MAP.get(`${row},${col}`);
  if (trackIdx !== undefined) {
    return {
      type: 'track',
      trackIdx,
      isSafe: SAFE_SET.has(trackIdx),
      entryColor: ENTRY_IDX_TO_COLOR.get(trackIdx) ?? null,
    };
  }

  return { type: 'empty' };
}
