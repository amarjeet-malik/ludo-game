import { useGame } from './hooks/useGame';
import LudoBoard from './components/LudoBoard';
import DicePanel from './components/DicePanel';
import PlayerPanel from './components/PlayerPanel';

// ─── Colour helpers ───────────────────────────────────────────────────────────
const COLOR_TEXT = {
  RED:    'text-red-400',
  BLUE:   'text-blue-400',
  GREEN:  'text-green-400',
  YELLOW: 'text-yellow-400',
};

const COLOR_DOT = {
  RED:    'bg-red-500',
  BLUE:   'bg-blue-500',
  GREEN:  'bg-green-500',
  YELLOW: 'bg-yellow-400',
};

const COLOR_BG_MUTED = {
  RED:    'bg-red-900/40',
  BLUE:   'bg-blue-900/40',
  GREEN:  'bg-green-900/40',
  YELLOW: 'bg-yellow-900/40',
};

// ─── Status message derivation ────────────────────────────────────────────────
function getStatusInfo(gameState) {
  if (!gameState) return { msg: '', color: null };

  const { currentPlayer, phase, diceValue, validMoves, consecutiveSixes } = gameState;
  const name = currentPlayer
    ? currentPlayer.charAt(0) + currentPlayer.slice(1).toLowerCase()
    : '';

  if (consecutiveSixes === 2 && phase === 'ROLL') {
    return {
      msg: `⚠ ${name} rolled two 6s — one more will forfeit the turn!`,
      color: currentPlayer,
      extra: 'text-orange-300',
    };
  }

  if (phase === 'ROLL') {
    return { msg: `${name}'s turn — Roll the dice`, color: currentPlayer };
  }

  if (phase === 'MOVE') {
    if (!validMoves || validMoves.length === 0) {
      return { msg: `${name} rolled ${diceValue} — No valid moves, turn skipped`, color: currentPlayer };
    }
    return { msg: `${name} rolled ${diceValue} — Pick a token to move`, color: currentPlayer };
  }

  return { msg: '', color: null };
}

// ─── Loading spinner overlay ──────────────────────────────────────────────────
function LoadingOverlay() {
  return (
    <div className="absolute inset-0 bg-gray-900/60 flex items-center justify-center z-50 rounded-2xl pointer-events-none">
      <div className="w-10 h-10 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

// ─── Lobby screen ─────────────────────────────────────────────────────────────
function LobbyScreen({ onStart, loading, error }) {
  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center gap-8 p-6">
      <h1 className="text-6xl font-extrabold text-white tracking-widest drop-shadow-lg">
        LUDO
      </h1>
      <p className="text-gray-400 text-lg">4-Player Classic Board Game</p>

      <div className="flex gap-4">
        {Object.entries(COLOR_DOT).map(([c, bg]) => (
          <div key={c} className={`w-5 h-5 rounded-full ${bg}`} />
        ))}
      </div>

      {error && (
        <p className="text-red-400 text-sm bg-red-900/30 px-4 py-2 rounded-lg">{error}</p>
      )}

      <button
        onClick={onStart}
        disabled={loading}
        className="px-12 py-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xl font-semibold rounded-2xl transition-colors shadow-lg"
      >
        {loading ? 'Starting…' : 'Start Game'}
      </button>
    </div>
  );
}

// ─── Winner screen ────────────────────────────────────────────────────────────
function WinnerScreen({ winner, onReset, onNewGame, loading }) {
  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-6">
      <div className="bg-gray-800 rounded-3xl p-14 flex flex-col items-center gap-6 shadow-2xl">
        <span className="text-7xl">🏆</span>
        <h2 className="text-4xl font-bold text-white">Game Over!</h2>
        <p className="text-2xl text-gray-300">
          <span className={`font-bold ${COLOR_TEXT[winner]}`}>
            {winner.charAt(0) + winner.slice(1).toLowerCase()}
          </span>{' '}
          wins!
        </p>
        <div className="flex gap-3">
          <button
            onClick={onReset}
            disabled={loading}
            className="px-10 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-lg font-semibold rounded-2xl transition-colors"
          >
            {loading ? 'Resetting…' : 'Play Again'}
          </button>
          <button
            onClick={onNewGame}
            disabled={loading}
            className="px-6 py-3 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 text-gray-300 text-lg font-semibold rounded-2xl transition-colors"
          >
            New Game
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Status bar ───────────────────────────────────────────────────────────────
function StatusBar({ gameState }) {
  const { msg, color, extra } = getStatusInfo(gameState);
  if (!msg) return null;

  const bgMuted = color ? COLOR_BG_MUTED[color] : 'bg-gray-800';
  const textColor = color ? COLOR_TEXT[color] : 'text-gray-300';

  return (
    <div
      className={`w-full max-w-xl px-4 py-2 rounded-xl text-sm font-medium text-center transition-all ${bgMuted} ${textColor} ${extra ?? ''}`}
    >
      {msg}
    </div>
  );
}

// ─── Active game screen ───────────────────────────────────────────────────────
function GameScreen({
  gameState,
  loading,
  error,
  onRoll,
  onMoveToken,
  onReset,
  onLeave,
  activeCaptureFlight,
  onCaptureFlightComplete,
}) {
  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center gap-3 p-4">
      <h1 className="text-2xl font-bold text-white tracking-widest">LUDO</h1>

      {/* Status bar */}
      <StatusBar gameState={gameState} />

      <div className="flex flex-col lg:flex-row gap-6 items-center lg:items-start justify-center w-full max-w-5xl">
        {/* Board — relative so the loading overlay can be positioned inside */}
        <div className="relative flex-shrink-0">
          <LudoBoard
            players={gameState.players}
            validMoves={gameState.validMoves}
            onMoveToken={onMoveToken}
            captureFlight={activeCaptureFlight}
            onCaptureFlightComplete={onCaptureFlightComplete}
          />
          {loading && <LoadingOverlay />}
        </div>

        {/* Right-side panel */}
        <div className="flex flex-col gap-4 w-full lg:w-60">
          <DicePanel
            diceValue={gameState.diceValue}
            diceRolled={gameState.diceRolled}
            currentPlayer={gameState.currentPlayer}
            consecutiveSixes={gameState.consecutiveSixes}
            phase={gameState.phase}
            loading={loading}
            onRoll={onRoll}
          />

          <div className="flex flex-col gap-2">
            {gameState.players.map(player => (
              <PlayerPanel
                key={player.color}
                player={player}
                isCurrentPlayer={player.color === gameState.currentPlayer}
              />
            ))}
          </div>

          {/* Action buttons */}
          <div className="flex gap-2">
            <button
              onClick={onReset}
              disabled={loading}
              className="flex-1 py-2 px-3 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 text-gray-300 text-xs rounded-xl transition-colors"
            >
              Reset
            </button>
            <button
              onClick={onLeave}
              disabled={loading}
              className="flex-1 py-2 px-3 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 text-gray-400 text-xs rounded-xl transition-colors"
            >
              Leave
            </button>
          </div>

          {/* Error message */}
          {error && (
            <p className="text-red-400 text-xs bg-red-900/30 p-2 rounded-lg">{error}</p>
          )}

          {/* No valid moves notice */}
          {gameState.phase === 'MOVE' &&
            gameState.validMoves &&
            gameState.validMoves.length === 0 && (
              <p className="text-yellow-400 text-xs bg-yellow-900/20 p-2 rounded-lg text-center">
                No valid moves for this roll. Turn will be passed automatically.
              </p>
            )}
        </div>
      </div>
    </div>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────
export default function App() {
  const {
    gameState,
    loading,
    error,
    createGame,
    rollDice,
    moveToken,
    resetGame,
    leaveGame,
    activeCaptureFlight,
    finishCaptureFlight,
  } = useGame();

  if (!gameState) {
    return <LobbyScreen onStart={createGame} loading={loading} error={error} />;
  }

  if (gameState.winner) {
    return (
      <WinnerScreen
        winner={gameState.winner}
        onReset={resetGame}
        onNewGame={leaveGame}
        loading={loading}
      />
    );
  }

  return (
    <GameScreen
      gameState={gameState}
      loading={loading}
      error={error}
      onRoll={rollDice}
      onMoveToken={moveToken}
      onReset={resetGame}
      onLeave={leaveGame}
      activeCaptureFlight={activeCaptureFlight}
      onCaptureFlightComplete={finishCaptureFlight}
    />
  );
}
