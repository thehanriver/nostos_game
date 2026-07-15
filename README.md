# GameTestApp

GameTestApp is a Greek-mythology arcade survival shooter with an intentionally plain, suspiciously unfinished name. Dodge dense enemy patterns, build an increasingly ridiculous weapon, defeat mythological bosses, and compete for a Reddit-wide high score.

Built for a Devvit game competition and designed to run directly inside Reddit.

## Screenshots

<!-- Replace these placeholders with final screenshots before submission. -->

### Main Menu

<!-- ![Main Menu](docs/screenshots/main-menu.png) -->

### Gameplay

<!-- ![Gameplay](docs/screenshots/gameplay.png) -->

### Boss Encounter

<!-- ![Boss Encounter](docs/screenshots/boss.png) -->

> Suggested captures: the Main Menu with personal best, a busy mid-run combat scene, the Hydra warning, and the `???` encounter. Create `docs/screenshots/` and replace the placeholder images when ready.

## Features

- Continuous auto-fire arcade combat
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
- The secret boss `???` can appear after Hydra and is guaranteed if its initial roll is missed long enough.
- `???` uses all weapon families, has a two-stage fight, and pauses at 240 health before beginning phase two.
- Defeating `???` awards 100,000 points and drops an ascended set of upgrades capable of exceeding the normal player caps once per run.

## Pickups and Builds

Ten pickups support different build directions:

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

- Standards, elites, regular bosses, and `???` award different score values.
- Personal bests are tied to the authenticated Reddit username.
- A global top-ten leaderboard is available from the Main Menu.
- Lower scores never overwrite an existing personal best.
- Score submissions use expiring, single-use, username-bound run IDs.
- The server rejects replayed runs and scores that are implausible for the recorded run duration.

Because gameplay executes in the client, these checks discourage casual request spoofing but are not equivalent to fully server-authoritative simulation.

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

Node.js 22 is required.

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

Created with Phaser and Devvit. Add final art, audio, playtesting, and contributor credits here before submission.
