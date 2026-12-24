# KaijuTyper

**KaijuTyper** is a fast-paced solo and co-op multiplayer typing boss-rush game. Type accurately to build combos, trigger critical strikes, and defeat waves of monsters—culminating in a colossal Kaiju boss—before the monster's attacks deplete your team's HP.

---

## Features

- **Solo Campaign (5 Waves)**: Battle through 5 escalating waves (`Slime-ling`, `Fang Wyvern`, `Ironclad Golem`, `Void Leviathan`, and `Ignis Rex`), each with distinct HP, attack intervals, and prompt difficulty.
- **Co-op Multiplayer**: Create a 6-character room code, invite up to 4 players, ready up in the lobby, and fight scaled monsters together in real time.
- **Combo & Critical Hit System**: Flawless streaks increase your damage multiplier (up to 3.0x) and unlock critical hits; mistakes trigger a `MISS!` shake and reset your combo.
- **Real-time Squad Telemetry**: View teammates' live WPM, damage, prompt progress bars, and peer cursor positions.
- **Authoritative Server & Anti-Cheat**: Server manages monster HP, team HP, monster attack timers, and validates client typing speed (`MAX_HUMAN_CPS`).
- **Disconnect & Reconnect**: 30-second grace window on unexpected disconnects, automatic host transfer when the host leaves, and automatic empty-room cleanup.
- **End-of-Match Scoreboard**: Ranked breakdown with damage dealt, contribution percentage, WPM, accuracy, max combo, and **MVP** badge.
- **Web Audio Sound Effects**: Zero-dependency synthesized SFX with persistent mute toggle, plus responsive mobile/desktop layout.

---

## Tech Stack

- **Frontend (`client`)**: React 18, TypeScript (strict), Vite, Tailwind CSS, Framer Motion, Zustand, Socket.IO Client, Lucide Icons
- **Backend (`server`)**: Node.js, TypeScript, Express, Socket.IO
- **Shared (`shared`)**: Pure game logic (damage, combo, wave scaling, WPM/accuracy, validation), shared types, constants, and typed Socket.IO contracts
- **Testing**: Vitest

---

## Monorepo Structure

```text
KaijuTyper/
├── client/          # React + Vite + Tailwind frontend (Vercel)
├── server/          # Express + Socket.IO authoritative backend (Render / Railway)
├── shared/          # Pure game logic, types, constants, Vitest unit tests
├── scripts/dev.mjs  # Cross-platform concurrent dev runner
├── render.yaml      # Render deployment blueprint
└── railway.json     # Railway deployment config
```

---

## Multiplayer Architecture

The server is the **single source of truth** for monster HP, team HP, wave transitions, and player scores. Clients render instant local keystroke feedback and send batched progress updates throttled to **100 ms**.

```mermaid
sequenceDiagram
    autonumber
    participant C1 as Client 1 (Host)
    participant C2 as Client 2
    participant S as Server (Socket.IO + RoomManager)

    C1->>S: room:create (playerName)
    S-->>C1: room:state (6-char code)
    C2->>S: room:join (code, playerName)
    S-->>C1: room:state (players, scaled HP)
    S-->>C2: room:state (players, scaled HP)

    C2->>S: room:toggle-ready
    C1->>S: game:start
    S-->>C1: game:countdown (3..2..1)
    S-->>C2: game:countdown (3..2..1)
    S-->>C1: room:state (phase: playing)
    S-->>C2: room:state (phase: playing)

    loop Every ~100ms while typing
        C1->>S: typing:progress (promptIndex, cursorIndex, deltas)
        S->>S: validateTypingProgress() + calculateBatchDamage()
        alt Valid
            S-->>C1: game:attack + room:state
            S-->>C2: game:attack + room:state
        else Exceeds human CPS / invalid bounds
            S-->>C1: typing:rejected (reason)
        end
    end

    loop Server Monster Attack Interval
        S->>S: applyMonsterAttack(teamHp)
        S-->>C1: game:monster-attack + room:state
        S-->>C2: game:monster-attack + room:state
    end

    Note over C2,S: On unexpected disconnect during match
    C2--xS: socket disconnect
    S-->>C1: room:state (C2 isConnected: false)
    C2->>S: room:reconnect (roomCode, playerId) within 30s
    S-->>C1: room:state (C2 restored)
    S-->>C2: room:state (C2 restored)
```

---

## Local Development

### Prerequisites
- Node.js 20+ and npm 10+

### Setup & Run
```bash
# Install all workspace dependencies
npm install

# Run server (http://localhost:3001) and client (http://localhost:5173) together
npm run dev
```

### Tests & Build
```bash
# Run pure game logic unit tests in shared/
npm test

# Typecheck & build all workspaces (shared -> server -> client)
npm run build
```

---

## Deployment

### 1. Backend (`server` -> Render or Railway)
- **Render**: Connect your repository and use [render.yaml](render.yaml). Set `CORS_ORIGIN` to your Vercel frontend URL (e.g. `https://kaijutyper.vercel.app`).
- **Railway**: Connect your repository using [railway.json](railway.json) and set `CORS_ORIGIN` to your Vercel frontend URL.
- Health check endpoint: `GET /health`

### 2. Frontend (`client` -> Vercel)
- Import the repository in Vercel and set the **Root Directory** to `client` (uses [client/vercel.json](client/vercel.json)).
- Add environment variable:
  - `VITE_SERVER_URL=https://your-server-url.onrender.com` (or Railway URL)

---

## Asset & License Attribution

- **Monster Sprites & Attack VFX**: Original inline SVG artwork created specifically for KaijuTyper (no external copyrighted assets).
- **Audio / Sound Effects**: Synthesized in real time via the browser's Web Audio API (`client/src/lib/sound.ts`).
- **Icons**: [Lucide React](https://lucide.dev/) (ISC License).
