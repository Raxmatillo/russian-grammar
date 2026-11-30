import React from 'react';

const R = 52;
const C = 2 * Math.PI * R;

/**
 * Animated circular countdown timer for timed lab exercises.
 * Renders a large right-center dock card in 1-player mode, or a compact ring in 2-player mode.
 */
export default function CountdownTimer({ seconds, total, compact = false }) {
  if (!total) return null;
  const safeTotal = Math.max(1, total);
  const clamped = Math.max(0, Math.min(safeTotal, seconds));
  const ratio = clamped / safeTotal;
  const offset = C * (1 - ratio);
  const urgent = clamped <= 10;
  const warn = !urgent && (clamped <= 20 || ratio <= 0.3);
  const state = urgent ? 'urgent' : warn ? 'warn' : 'calm';
  const mm = Math.floor(clamped / 60);
  const ss = String(clamped % 60).padStart(2, '0');

  return (
    <div
      className={`countdown-widget ${state} ${compact ? 'compact' : 'featured'}`}
      role="timer"
      aria-live="off"
      aria-label={`Осталось времени: ${mm}:${ss}`}
    >
      <div className="countdown-ring">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle className="ring-orbit" cx="60" cy="60" r="57" />
          <circle className="ring-track" cx="60" cy="60" r={R} />
          <circle
            className="ring-progress"
            cx="60"
            cy="60"
            r={R}
            strokeDasharray={C}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="countdown-readout">
          <span key={clamped} className="countdown-digits">{mm}:{ss}</span>
          {!compact && <small className="countdown-caption">осталось</small>}
        </div>
      </div>
      {!compact && (
        <div className="countdown-meta">
          <span className="countdown-dot" aria-hidden="true" />
          <span>{urgent ? 'Поспешите!' : warn ? 'Мало времени' : 'Таймер'}</span>
        </div>
      )}
    </div>
  );
}
