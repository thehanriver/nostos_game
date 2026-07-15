# Nostos The Game

Nostos The Game is a lightweight, Greek-mythology arcade survival shooter that's built with Phaser. Its main aim was to mimic the old charm arcade games have from the 80s and 90s. Try to survive as long as you can...if you can. Go with the blessing of the Gods and complete your Nostos!

**Note:** This game was created primarily for Reddit's Devvit Hackathon. We plan to develop it into a standalone game with additional features, enemies, weapons, and much more!

## Gameplay Demo

[Watch the Nostos gameplay demo on YouTube](https://www.youtube.com/watch?v=LCt4P-mGqaw)

## Screenshots

![Gameplay1](docs/Gameplay1.png)
![Gameplay2](docs/Gameplay2.png)
![Gameplay3](docs/Gameplay3.png)
![Leaderboard](docs/Leaderboard.png)

### Main Menu Game Desktop

![Main Menu](docs/NostosMain.png)

### Main Menu Game Mobile

![Main Menu](docs/NostosMobileMain.png)

### Mobile Gameplay

![Gameplay](docs/NostosMobile1.png)

### Boss Encounter

![Boss Encounter](docs/NostosGame1.png)

## Features

- Continuous arcade combat
- Keyboard, mouse/touch movement, and mobile Dash controls
- Dash invulnerability frames, cooldown indicator, and visual trail
- Player damage invulnerability to prevent repeated collision damage
- Responsive play arena for desktop, ultrawide, and mobile layouts
- Dynamic dusk-to-blood-moon background tint as difficulty increases
- Code-generated hit sparks, death bursts, pickup effects, and screen-clear waves
- Day/night background music progression and event-driven sound effects

## Enemies and Attack Patterns

Seven mythological enemies use distinct sprites, movement, and projectile patterns:

- Skeleton Warrior — aimed shots
- Trojan — three-shot fan
- Harpy — opposing double sine waves
- Siren — sweeping projectile wall with a moving opening
- Chimera — radial bursts and focused streams
- PotHead — fan and rotating spiral attacks
- Hydra — multi-weapon boss encounter

Available projectile patterns include aimed shots, fan spreads, radial bursts, twin waves, crossing diagonals, rotating spirals, focused streams, and downward walls.

Standard enemies, elites, and bosses have separate health, scoring, spawn, and weapon rules. Difficulty increases enemy health, spawn frequency, elite probability, and boss loadouts while retaining defined caps.

## Bosses

- Hydra appears as the first boss.
- Later bosses use randomized appearances and weapon combinations.
- The secret boss `???` can appear after Hydra and is guaranteed to appear by the seventh boss encounter if earlier rolls fail.
- `???` uses all weapon families, has a two-stage fight, and pauses at 240 health before beginning phase two.
- Defeating `???` awards 100,000 points and drops an ascended set of upgrades capable of exceeding the normal player caps once per run.

## Pickups

Ten pickups support the player as the difficulty gets harder:

- Health restoration
- Damage
- Fire rate
- Projectile count
- Projectile speed
- Dash cooldown
- Dash duration
- Temporary shield
- Enemy-projectile screen clear
- Temporary piercing laser

Completed upgrades are removed from the normal drop pool. The secret-boss reward is the only way to exceed normal permanent upgrade limits.

## Scoring and Leaderboard

- Standard enemies, elites, regular bosses, and `???` award different score values.
- Personal bests are tied to the authenticated Reddit username.
- A global top-ten leaderboard is available from the Main Menu.
- Score submissions use expiring, single-use, username-bound run IDs.

## Controls

### Desktop

- `WASD` or arrow keys — Move
- `Space` — Dash
- `Esc` — Pause
- Firing is automatic

### Mobile

- Drag — Move
- Dash button — Dash in the current movement direction
- Firing is automatic

## Bestiary

The Main Menu includes a responsive Bestiary and Pickup Guide. It shows enemy roles, attack behavior, lore, pickup artwork, exact upgrade amounts, and effect durations.

## Technology

- Phaser 4
- TypeScript
- Vite
- Devvit Web
- Hono server routes
- Redis persistence

## Development

- Node.js 22 or newer
- A Reddit account enrolled in the Developer Platform
- Devvit CLI access
- A test subreddit where you are a moderator

Nostos can be built locally, but complete gameplay testing requires a Devvit
playtest running inside Reddit. Authentication, Redis persistence, leaderboard
features, custom posts, and server routes depend on the Reddit Developer
Platform.

```bash
npm install
npm run dev
```

Useful checks:

```bash
npm run type-check
npm run lint
npm run build
```

Use `npm run deploy` to upload a Devvit build and `npm run launch` when the application is ready for review.

## Project Structure

- `src/client` — Phaser scenes, entities, combat, UI, effects, and input
- `src/server` — Devvit/Hono API routes and Redis-backed scoring
- `src/shared` — Shared client/server API types
- `public/assets` — Sprites, backgrounds, buttons, and pickup artwork
- `public/sounds` — Music and sound effects

## Post-Competition Roadmap

The competition build focuses on a complete, replayable survival run. The architecture is intended to support a larger standalone edition later, potentially including:

- Opening and story scenes
- Additional arenas and terrain
- More bosses, enemy families, and attack patterns
- Expanded progression and build synergies
- Achievements and challenge modes
- Controller support
- Steam release as a small low-cost arcade game

## Credits

Created with Phaser and Devvit.

### Audio

- [Free Fantasy 200 SFX Pack by TomMusic](https://tommusic.itch.io/free-fantasy-200-sfx-pack) — royalty-free for commercial and noncommercial projects. Credit is optional but appreciated. The original assets may not be resold or redistributed as a standalone asset pack.
- [400 Sounds Pack by Cici](https://ci.itch.io/400-sounds-pack) — free for commercial and noncommercial use, with or without attribution. The unaltered assets may not be sold or redistributed as standalone game assets.

Audio from these packs is included only as part of the game and is not offered for standalone resale or redistribution.
