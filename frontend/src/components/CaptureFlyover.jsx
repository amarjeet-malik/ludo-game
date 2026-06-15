import { useEffect, useState } from 'react';

const TOKEN_COLORS = {
  RED: { fill: '#E53E3E', stroke: '#9B2C2C' },
  BLUE: { fill: '#3182CE', stroke: '#2C5282' },
  GREEN: { fill: '#38A169', stroke: '#276749' },
  YELLOW: { fill: '#D69E2E', stroke: '#975A16' },
};

const STEP_MS = 72;
const END_PAUSE_MS = 160;

/**
 * Animates a captured token from its last board cell back along the outer track
 * to its entry, then into its yard slot (matches backend “sent home” outcome).
 */
export default function CaptureFlyover({ flight, onComplete }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!flight?.path?.length) return undefined;

    let i = 0;
    let endTimeout;

    const id = setInterval(() => {
      if (i >= flight.path.length - 1) {
        clearInterval(id);
        endTimeout = setTimeout(() => {
          onComplete?.();
        }, END_PAUSE_MS);
        return;
      }
      i += 1;
      setStep(i);
    }, STEP_MS);

    return () => {
      clearInterval(id);
      if (endTimeout) clearTimeout(endTimeout);
    };
  }, [flight, onComplete]);

  if (!flight?.path?.length) return null;

  const [row, col] = flight.path[Math.min(step, flight.path.length - 1)];
  const { fill, stroke } = TOKEN_COLORS[flight.color] ?? TOKEN_COLORS.RED;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-sm"
      aria-hidden
    >
      <div
        className="absolute flex h-6 w-6 items-center justify-center rounded-full border-2 shadow-lg"
        style={{
          left: `${((col + 0.5) / 15) * 100}%`,
          top: `${((row + 0.5) / 15) * 100}%`,
          transform: 'translate(-50%, -50%)',
          backgroundColor: fill,
          borderColor: stroke,
          transition: 'left 70ms linear, top 70ms linear',
        }}
      >
        <span className="text-[0.55rem] font-bold leading-none text-white drop-shadow">
          {flight.id}
        </span>
      </div>
    </div>
  );
}
