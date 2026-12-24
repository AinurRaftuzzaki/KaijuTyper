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
    title: 'Pengintai Berlendir',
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
    title: 'Pemburu Sayap Abu',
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
    title: 'Penghancur Benteng',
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
    title: 'Teror Jurang Gelap',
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
    title: 'Kaiju Penguasa Api',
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
    'serang monster itu dengan ketikan cepat dan tepat',
    'angkat perisai sebelum cakar tajamnya menerjang kita',
    'fokuskan pikiran dan tekan setiap huruf tanpa ragu',
    'tebasan kilat menembus sisik keras di tubuh raksasa',
    'bertahan di garis depan sambil menjaga ritme serangan',
    'percikan api beterbangan di tengah arena pertempuran',
  ],
  medium: [
    'alirkan energi petir lewat ujung jari untuk menghancurkan zirah baja',
    'raungan monster menggema keras saat gelombang kejut mengguncang tanah',
    'ketepatan mengalahkan kepanikan ketika dinding benteng mulai bergetar hebat',
    'atur tempo serangan di sela pukulan berat agar combo tidak terputus',
    'rune kuno bersinar terang setiap kali rentetan serangan mendarat telak',
    'samakan langkah seluruh tim supaya monster gagal memulihkan pertahanan',
  ],
  hard: [
    'gempa dahsyat meledak di bawah menara obsidian saat meriam plasma menyala',
    'irama ketikan tanpa celah mengubah kecepatan jari menjadi serangan kritikal',
    'leviathan raksasa menjaga palung samudra dengan semburan energi supersonik',
    'sinkronkan seluruh serangan sebelum inti reaktor mengalami panas berlebih',
    'cahaya bintang menembus perisai kristal dengan presisi yang sangat tinggi',
    'daya rusak meningkat berlipat ganda selama tidak ada satu pun salah ketik',
  ],
  boss: [
    'sang kaiju raksasa melepaskan badai api menyilaukan ke seluruh penjuru kota',
    'lepaskan rentetan serangan terakhir untuk menumbangkan penguasa puncak selamanya',
    'lempeng bumi retak menahan hentakan kakinya jangan pernah berhenti mengetik',
    'setiap rangkaian kata yang sempurna melemahkan inti magma di dalam dadanya',
    'tetap berdiri kokoh menghadapi auman kehancuran dan raih serangan kritikal',
    'kemenangan mutlak menjadi milik pasukan yang fokusnya tak tergoyahkan di arena',
  ],
};
