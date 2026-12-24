import type { MonsterTemplate, TextDifficulty } from './types.js';

export const GAME_CONSTANTS = {
  // Damage & Combo
  BASE_CHAR_DAMAGE: 10,
  COMBO_MULTIPLIER_STEP: 0.05, // +5% per combo step (every 5 combo)
  COMBO_STEP_SIZE: 5,
  MAX_COMBO_MULTIPLIER: 3.0,
  CRIT_COMBO_THRESHOLD: 15,
  CRIT_CHANCE_BASE: 0.05,
  CRIT_CHANCE_PER_COMBO: 0.005,
  CRIT_CHANCE_MAX: 0.35,
  CRIT_MULTIPLIER: 1.75,

  // Health
  SOLO_MAX_HP: 100,
  COOP_BASE_TEAM_HP: 120,
  COOP_HP_PER_PLAYER: 40,
  COOP_MONSTER_HP_SCALE_PER_PLAYER: 0.65, // +65% monster HP per additional player

  // Timing & Validation
  PROGRESS_THROTTLE_MS: 100,
  MAX_HUMAN_CPS: 25, // 25 chars/sec (~300 WPM burst ceiling)
  MIN_VALIDATION_WINDOW_MS: 200,
  COUNTDOWN_SECONDS: 3,

  // Room & Multiplayer
  ROOM_CODE_LENGTH: 6,
  ROOM_CODE_CHARS: 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789',
  MAX_PLAYERS_PER_ROOM: 4,
  RECONNECT_GRACE_MS: 30_000,
} as const;

export const PLAYER_COLORS = [
  '#38bdf8', // Sky
  '#f472b6', // Pink
  '#34d399', // Emerald
  '#fbbf24', // Amber
] as const;

export const WAVE_MONSTERS: MonsterTemplate[] = [
  {
    id: 'slime-ling',
    name: 'Slime-ling',
    title: 'Gelatinous Scout',
    tier: 'normal',
    baseHp: 220,
    attackDamage: 8,
    attackIntervalMs: 4500,
    difficulty: 'easy',
    spriteKey: 'slime',
  },
  {
    id: 'fang-wyvern',
    name: 'Fang Wyvern',
    title: 'Ashwing Stalker',
    tier: 'normal',
    baseHp: 380,
    attackDamage: 12,
    attackIntervalMs: 3800,
    difficulty: 'easy',
    spriteKey: 'wyvern',
  },
  {
    id: 'iron-golem',
    name: 'Ironclad Golem',
    title: 'Bastion Crusher',
    tier: 'elite',
    baseHp: 580,
    attackDamage: 16,
    attackIntervalMs: 3400,
    difficulty: 'medium',
    spriteKey: 'golem',
  },
  {
    id: 'void-leviathan',
    name: 'Void Leviathan',
    title: 'Abyssal Terror',
    tier: 'elite',
    baseHp: 820,
    attackDamage: 20,
    attackIntervalMs: 3000,
    difficulty: 'hard',
    spriteKey: 'leviathan',
  },
  {
    id: 'ignis-kaiju',
    name: 'Ignis Rex',
    title: 'Cataclysmic Kaiju',
    tier: 'boss',
    baseHp: 1300,
    attackDamage: 26,
    attackIntervalMs: 2600,
    difficulty: 'boss',
    spriteKey: 'kaiju',
  },
];

export const TYPING_PROMPTS: Record<TextDifficulty, string[]> = {
  easy: [
    'strike the beast with swift and steady keystrokes',
    'raise your shield before the monster lunges forward',
    'focus your mind and type every letter cleanly',
    'a sharp blade cuts deep through heavy scales',
    'hold the line and watch the creature stagger back',
    'ember sparks fly across the dark stone arena',
  ],
  medium: [
    'channel arcane lightning through your fingertips to shatter its armor',
    'the towering guardian roars as crimson shockwaves ripple across the ground',
    'precision beats panic when the cavern walls begin to tremble violently',
    'time your strikes between its heavy blows to build an unstoppable combo',
    'ancient runes flare brightly whenever a flawless volley lands on target',
    'coordinate every attack so the beast cannot recover its defensive stance',
  ],
  hard: [
    'cataclysmic tremors erupt beneath the obsidian citadel as plasma arcs ignite',
    'unwavering rhythm transforms rapid keystrokes into devastating critical strikes',
    'mythic leviathans guard the abyssal trench with relentless supersonic blasts',
    'synchronize your offensive cadence before the voidcore overloads completely',
    'refracted starlight pierces the armored carapace with surgical precision',
    'momentum surges exponentially when zero mistakes interrupt the barrage',
  ],
  boss: [
    'the colossal kaiju unleashes a blinding solar flare across the shattered skyline',
    'deliver the final synchronized barrage to topple the apex titan once and for all',
    'tectonic plates fracture under the weight of its seismic stomp—keep typing fast',
    'every flawless sequence weakens the molten core pulsing inside its chestplate',
    'stand unbroken against the apocalyptic roar and unleash maximum critical fury',
    'victory belongs to the squad whose focus never wavers in the heat of battle',
  ],
};
