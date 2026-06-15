const RING_COLOR = {
  RED:    '#EF4444',
  BLUE:   '#3B82F6',
  GREEN:  '#22C55E',
  YELLOW: '#EAB308',
};

const DOT_COLORS = {
  RED:    'bg-red-500',
  BLUE:   'bg-blue-500',
  GREEN:  'bg-green-500',
  YELLOW: 'bg-yellow-400',
};

const NAME_COLORS = {
  RED:    'text-red-400',
  BLUE:   'text-blue-400',
  GREEN:  'text-green-400',
  YELLOW: 'text-yellow-400',
};

function ProgressPips({ count, filled, color }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`w-2 h-2 rounded-full border ${
            i < filled
              ? DOT_COLORS[color] + ' border-transparent'
              : 'bg-transparent border-gray-500'
          }`}
        />
      ))}
    </div>
  );
}

export default function PlayerPanel({ player, isCurrentPlayer }) {
  const { color, tokens } = player;

  const home     = tokens.filter(t => t.state === 'HOME').length;
  const active   = tokens.filter(t => t.state === 'ACTIVE' || t.state === 'HOME_STRETCH').length;
  const finished = tokens.filter(t => t.state === 'FINISHED').length;
  const name = color.charAt(0) + color.slice(1).toLowerCase();

  return (
    <div
      className={[
        'flex flex-col gap-1.5 px-3 py-2.5 rounded-xl bg-gray-700 transition-all duration-300',
        isCurrentPlayer ? 'active-player-row' : '',
      ].join(' ')}
      style={isCurrentPlayer ? { color: RING_COLOR[color] } : {}}
    >
      <div className="flex items-center gap-2">
        <div className={`w-3 h-3 rounded-full flex-shrink-0 ${DOT_COLORS[color]}`} />

        <span className={`text-sm font-semibold flex-1 ${isCurrentPlayer ? NAME_COLORS[color] : 'text-white'}`}>
          {name}
        </span>

        {isCurrentPlayer && (
          <span className="text-yellow-400 text-xs animate-pulse">▶ Playing</span>
        )}
      </div>

      {/* Token progress pips */}
      <div className="flex items-center justify-between pl-5 pr-1">
        <span className="text-gray-500 text-[10px] uppercase tracking-wide">Progress</span>
        <ProgressPips count={4} filled={finished} color={color} />
      </div>

      {/* Stats row */}
      <div className="flex gap-3 pl-5 text-[11px] text-gray-400">
        <span title="Tokens at home base">🏠 {home}</span>
        <span title="Tokens on board">🎯 {active}</span>
        <span title="Tokens finished">✅ {finished}</span>
      </div>
    </div>
  );
}
