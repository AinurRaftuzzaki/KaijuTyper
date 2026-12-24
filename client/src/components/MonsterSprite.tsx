import React from 'react';
import { motion } from 'framer-motion';

interface MonsterSpriteProps {
  spriteKey: string;
  hitId: number;
  attackId: number;
  isDead?: boolean;
}

export const MonsterSprite: React.FC<MonsterSpriteProps> = ({
  spriteKey,
  hitId,
  attackId,
  isDead = false,
}) => {
  return (
    <motion.div
      key={`attack-${attackId}`}
      animate={
        isDead
          ? { opacity: 0, scale: 0.5, y: 24 }
          : attackId > 0
            ? { scale: [1, 1.18, 1], y: [0, 18, 0] }
            : { y: [0, -6, 0] }
      }
      transition={
        isDead
          ? { duration: 0.4 }
          : attackId > 0
            ? { duration: 0.3, ease: 'easeInOut' }
            : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
      }
      className="relative flex items-center justify-center"
    >
      <motion.div
        key={`hit-${hitId}`}
        animate={
          hitId > 0
            ? {
                x: [-7, 7, -5, 4, 0],
                filter: [
                  'brightness(1)',
                  'brightness(2.2) saturate(0.4)',
                  'brightness(1)',
                ],
              }
            : {}
        }
        transition={{ duration: 0.18 }}
        className="h-44 w-44 sm:h-52 sm:w-52 drop-shadow-[0_14px_24px_rgba(0,0,0,0.6)]"
      >
        {renderMonsterSvg(spriteKey)}
      </motion.div>
    </motion.div>
  );
};

function renderMonsterSvg(spriteKey: string): React.ReactNode {
  switch (spriteKey) {
    case 'slime':
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full">
          <defs>
            <radialGradient id="slimeGrad" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#6ee7b7" />
              <stop offset="65%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#065f46" />
            </radialGradient>
          </defs>
          <path
            d="M35 145 C25 100 50 48 100 45 C150 48 175 100 165 145 C158 168 42 168 35 145 Z"
            fill="url(#slimeGrad)"
            stroke="#34d399"
            strokeWidth="4"
          />
          <ellipse cx="75" cy="80" rx="16" ry="8" fill="#a7f3d0" opacity="0.55" transform="rotate(-20 75 80)" />
          <circle cx="76" cy="110" r="11" fill="#0f172a" />
          <circle cx="124" cy="110" r="11" fill="#0f172a" />
          <circle cx="79" cy="106" r="3.5" fill="#ffffff" />
          <circle cx="127" cy="106" r="3.5" fill="#ffffff" />
          <path d="M84 132 Q100 144 116 132" stroke="#064e3b" strokeWidth="5" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'wyvern':
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full">
          {/* Wings */}
          <path d="M58 95 L14 48 L35 108 Z" fill="#7c2d12" stroke="#fb923c" strokeWidth="3" />
          <path d="M142 95 L186 48 L165 108 Z" fill="#7c2d12" stroke="#fb923c" strokeWidth="3" />
          {/* Body */}
          <ellipse cx="100" cy="118" rx="44" ry="48" fill="#c2410c" stroke="#fdba74" strokeWidth="3" />
          {/* Horns */}
          <path d="M72 68 L54 32 L86 58 Z" fill="#fed7aa" />
          <path d="M128 68 L146 32 L114 58 Z" fill="#fed7aa" />
          {/* Eyes */}
          <polygon points="72,96 90,104 76,112" fill="#fef08a" />
          <polygon points="128,96 110,104 124,112" fill="#fef08a" />
          {/* Fangs */}
          <path d="M78 130 L85 144 L92 130 L108 130 L115 144 L122 130" fill="#ffffff" />
        </svg>
      );

    case 'golem':
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full">
          {/* Shoulders */}
          <rect x="28" y="64" width="144" height="96" rx="18" fill="#334155" stroke="#94a3b8" strokeWidth="4" />
          {/* Chest core */}
          <polygon points="100,98 118,120 100,142 82,120" fill="#38bdf8" stroke="#bae6fd" strokeWidth="3" />
          {/* Head */}
          <rect x="64" y="34" width="72" height="52" rx="10" fill="#475569" stroke="#cbd5e1" strokeWidth="4" />
          {/* Visor */}
          <rect x="74" y="52" width="52" height="12" rx="4" fill="#0f172a" />
          <circle cx="88" cy="58" r="4" fill="#38bdf8" />
          <circle cx="112" cy="58" r="4" fill="#38bdf8" />
        </svg>
      );

    case 'leviathan':
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full">
          {/* Tentacles */}
          <path d="M50 140 Q30 165 48 180" stroke="#7e22ce" strokeWidth="10" strokeLinecap="round" fill="none" />
          <path d="M150 140 Q170 165 152 180" stroke="#7e22ce" strokeWidth="10" strokeLinecap="round" fill="none" />
          <path d="M78 152 Q70 175 82 185" stroke="#9333ea" strokeWidth="9" strokeLinecap="round" fill="none" />
          <path d="M122 152 Q130 175 118 185" stroke="#9333ea" strokeWidth="9" strokeLinecap="round" fill="none" />
          {/* Void Mantle */}
          <path d="M100 22 C145 30 160 95 142 145 C120 158 80 158 58 145 C40 95 55 30 100 22 Z" fill="#581c87" stroke="#c084fc" strokeWidth="4" />
          {/* Abyssal Eyes */}
          <ellipse cx="80" cy="96" rx="10" ry="6" fill="#f0abfc" />
          <ellipse cx="120" cy="96" rx="10" ry="6" fill="#f0abfc" />
          <circle cx="100" cy="64" r="9" fill="#e879f9" stroke="#fae8ff" strokeWidth="2" />
        </svg>
      );

    case 'kaiju':
    default:
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full">
          <defs>
            <linearGradient id="kaijuGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#dc2626" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </linearGradient>
          </defs>
          {/* Dorsal Spikes */}
          <polygon points="100,14 114,42 86,42" fill="#fbbf24" />
          <polygon points="62,28 78,52 52,56" fill="#f59e0b" />
          <polygon points="138,28 148,56 122,52" fill="#f59e0b" />
          {/* Kaiju Body */}
          <path
            d="M44 162 L52 72 L78 44 L122 44 L148 72 L156 162 Z"
            fill="url(#kaijuGrad)"
            stroke="#fca5a5"
            strokeWidth="4"
          />
          {/* Molten Core */}
          <polygon points="100,112 122,134 100,156 78,134" fill="#fbbf24" stroke="#fef08a" strokeWidth="3" />
          {/* Glowing Eyes */}
          <polygon points="68,78 90,88 72,94" fill="#fef08a" />
          <polygon points="132,78 110,88 128,94" fill="#fef08a" />
          {/* Jaw */}
          <path d="M72 104 L128 104 L118 114 L82 114 Z" fill="#1e293b" />
          <polygon points="78,104 84,113 90,104" fill="#ffffff" />
          <polygon points="110,104 116,113 122,104" fill="#ffffff" />
        </svg>
      );
  }
}
