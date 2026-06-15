import { useState, useEffect } from 'react';

// Dot positions as [top%, left%] inside the die face
const DOT_CONFIG = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[28, 28], [50, 50], [72, 72]],
  4: [[28, 28], [28, 72], [72, 28], [72, 72]],
  5: [[28, 28], [28, 72], [50, 50], [72, 28], [72, 72]],
  6: [[28, 28], [28, 72], [50, 28], [50, 72], [72, 28], [72, 72]],
};

const PLAYER_TEXT = {
  RED:    'text-red-400',
  BLUE:   'text-blue-400',
  GREEN:  'text-green-400',
  YELLOW: 'text-yellow-400',
};

const PANEL_BORDER = {
  RED:    'border-red-500',
  BLUE:   'border-blue-500',
  GREEN:  'border-green-500',
  YELLOW: 'border-yellow-400',
};

function DieFace({ value, rolling }) {
  const dots = DOT_CONFIG[value] ?? [];
  return (
    <div
      className={[
        'relative w-14 h-14 bg-white rounded-xl shadow-md border-2 border-gray-300',
        rolling ? 'dice-rolling' : '',
      ].join(' ')}
    >
      {dots.map(([top, left], i) => (
        <div
          key={i}
          className="absolute w-2.5 h-2.5 bg-gray-800 rounded-full"
          style={{
            top: `${top}%`,
            left: `${left}%`,
            transform: 'translate(-50%, -50%)',
          }}
        />
      ))}
    </div>
  );
}

export default function DicePanel({
  diceValue,
  diceRolled,
  currentPlayer,
  consecutiveSixes,
  phase,
  loading,
  onRoll,
}) {
  const [rolling, setRolling] = useState(false);

  const canRoll = phase === 'ROLL' && !loading;

  // Clear rolling animation after server state arrives (defer to avoid sync setState in effect)
  useEffect(() => {
    if (!diceRolled) return undefined;
    const id = requestAnimationFrame(() => {
      setRolling(false);
    });
    return () => cancelAnimationFrame(id);
  }, [diceValue, diceRolled]);

  const handleRoll = () => {
    if (!canRoll) return;
    setRolling(true);
    onRoll();
  };

  let buttonLabel = 'Roll Dice';
  if (loading)          buttonLabel = 'Wait…';
  else if (phase === 'MOVE') buttonLabel = 'Pick a token';

  const borderClass = PANEL_BORDER[currentPlayer] ?? 'border-gray-600';

  return (
    <div
      className={`flex flex-col items-center gap-3 p-4 bg-gray-800 rounded-2xl shadow-lg w-full border-2 transition-colors ${borderClass}`}
    >
      <p className="text-gray-400 text-xs uppercase tracking-widest">Current Turn</p>
      <p className={`text-lg font-bold ${PLAYER_TEXT[currentPlayer] ?? 'text-white'}`}>
        {currentPlayer
          ? currentPlayer.charAt(0) + currentPlayer.slice(1).toLowerCase()
          : '—'}
      </p>

      {consecutiveSixes > 0 && (
        <p className="text-orange-400 text-xs font-semibold text-center leading-tight">
          {consecutiveSixes === 2
            ? '⚠ Two 6s — next 6 forfeits!'
            : `${consecutiveSixes}× six in a row`}
        </p>
      )}

      {/* Die face */}
      <div className="h-14 flex items-center justify-center">
        {diceValue ? (
          <DieFace value={diceValue} rolling={rolling} />
        ) : (
          <div className="w-14 h-14 rounded-xl border-2 border-dashed border-gray-600 flex items-center justify-center text-gray-600 text-xl">
            ?
          </div>
        )}
      </div>

      <button
        onClick={handleRoll}
        disabled={!canRoll}
        className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors text-sm"
      >
        {buttonLabel}
      </button>

      {diceValue > 0 && (
        <p className="text-gray-500 text-xs">
          Rolled: <span className="text-white font-bold">{diceValue}</span>
        </p>
      )}
    </div>
  );
}
