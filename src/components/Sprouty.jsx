import React from 'react';

export function Sprouty({ mood = 'idle', message, onPoke }) {
  const animClass =
    mood === 'happy' || mood === 'proud' || mood === 'kind'
      ? 'anim-happy'
      : mood === 'sad'
        ? 'anim-sad'
        : 'anim-idle';

  const moodBadge = {
    idle: '🌱 Sprouty is ready!',
    happy: '🪙 Woohoo! Treasure!',
    sad: '💸 Careful spender!',
    proud: '🌳 Growing strong!',
    kind: '🌸 Kindness hero!',
  }[mood] || '🌱 Sprouty';

  return (
    <div className="sprouty-stage" data-tour="sprouty">
      <div
        className={`sprouty-avatar-wrap ${animClass}`}
        onClick={onPoke}
        title="Tap Sprouty!"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onPoke?.();
        }}
      >
        <svg viewBox="0 0 120 120" width="110" height="110" aria-label="Sprouty mascot">
          {/* Sprout leaves on top */}
          <path
            d="M60 28 C46 10, 26 16, 36 32 C44 40, 56 34, 60 28 Z"
            fill="#22c55e"
            stroke="#15803d"
            strokeWidth="3"
          />
          <path
            d="M60 28 C74 8, 96 16, 84 32 C76 40, 64 34, 60 28 Z"
            fill="#4ade80"
            stroke="#15803d"
            strokeWidth="3"
          />
          <line x1="60" y1="26" x2="60" y2="40" stroke="#15803d" strokeWidth="4" strokeLinecap="round" />

          {/* Round cute coin-sprout body */}
          <circle
            cx="60"
            cy="72"
            r="36"
            fill={mood === 'kind' ? '#fbcfe8' : mood === 'sad' ? '#ffe4e6' : '#fef08a'}
            stroke={mood === 'kind' ? '#db2777' : mood === 'sad' ? '#e11d48' : '#ca8a04'}
            strokeWidth="4"
          />

          {/* Cheeks */}
          <circle cx="38" cy="76" r="5" fill="#fda4af" opacity="0.85" />
          <circle cx="82" cy="76" r="5" fill="#fda4af" opacity="0.85" />

          {/* Eyes */}
          {mood === 'happy' || mood === 'proud' ? (
            <>
              <path d="M41 66 Q47 58 53 66" fill="none" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M67 66 Q73 58 79 66" fill="none" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
            </>
          ) : mood === 'kind' ? (
            <>
              <text x="41" y="70" fontSize="14">💖</text>
              <text x="67" y="70" fontSize="14">💖</text>
            </>
          ) : (
            <>
              <circle cx="47" cy="66" r="4.5" fill="#1e293b" />
              <circle cx="73" cy="66" r="4.5" fill="#1e293b" />
              <circle cx="48.5" cy="64.5" r="1.6" fill="white" />
              <circle cx="74.5" cy="64.5" r="1.6" fill="white" />
            </>
          )}

          {/* Funny tear drop when sad */}
          {mood === 'sad' && (
            <path d="M39 72 Q35 80 39 84 Q43 80 39 72 Z" fill="#38bdf8" />
          )}

          {/* Mouth */}
          {mood === 'sad' ? (
            <path d="M49 87 Q60 79 71 87" fill="none" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
          ) : mood === 'happy' || mood === 'proud' || mood === 'kind' ? (
            <path d="M46 80 Q60 95 74 80 Z" fill="#ef4444" stroke="#1e293b" strokeWidth="3" strokeLinejoin="round" />
          ) : (
            <path d="M50 82 Q60 90 70 82" fill="none" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
          )}
        </svg>
      </div>

      <div className="speech-bubble">
        <span className="speech-bubble-tag">{moodBadge}</span>
        <p>{message}</p>
      </div>
    </div>
  );
}
