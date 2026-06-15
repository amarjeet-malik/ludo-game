const TOKEN_COLORS = {
  RED:    { fill: '#E53E3E', stroke: '#9B2C2C' },
  BLUE:   { fill: '#3182CE', stroke: '#2C5282' },
  GREEN:  { fill: '#38A169', stroke: '#276749' },
  YELLOW: { fill: '#D69E2E', stroke: '#975A16' },
};

export default function TokenPiece({ token, isValidMove, onMove, count = 1 }) {
  const { fill, stroke } = TOKEN_COLORS[token.color] ?? TOKEN_COLORS.RED;

  const sizeClass =
    count === 1 ? 'w-6 h-6' :
    count === 2 ? 'w-5 h-5' : 'w-4 h-4';

  return (
    <div
      title={`${token.color} token ${token.id}${isValidMove ? ' — click to move' : ''}`}
      onClick={isValidMove ? () => onMove(token.id) : undefined}
      className={[
        // base
        'rounded-full border-2 flex items-center justify-center select-none transition-transform',
        sizeClass,
        // stacking above the glow overlay
        'relative z-10',
        // valid-move state
        isValidMove
          ? 'cursor-pointer ring-2 ring-white ring-offset-1 ring-offset-black animate-bounce scale-110'
          : 'cursor-default',
      ].join(' ')}
      style={{ backgroundColor: fill, borderColor: stroke }}
    >
      <span
        className="text-white font-bold leading-none drop-shadow"
        style={{ fontSize: count === 1 ? '0.55rem' : '0.45rem' }}
      >
        {token.id}
      </span>
    </div>
  );
}
