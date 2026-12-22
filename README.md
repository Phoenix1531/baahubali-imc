# BAAHUBALI: THE IMPOSSIBLE CLIMB — Browser Fan-Game

> **She is somewhere above the clouds. Keep climbing.**

## What is BAAHUBALI: THE IMPOSSIBLE CLIMB?

BAAHUBALI: THE IMPOSSIBLE CLIMB is a small, difficult, funny-but-epic 2D browser platformer. You play as **Shiva**, a determined young man climbing an enormous waterfall mountain because he hopes to meet **Avantika**, the mysterious woman he glimpsed above the falls.

The mountain is the game: a tall vertical route through rainforest ledges, slippery rocks, fragile branches, moving platforms, falling stones, water currents and occasional unfair-looking surprises. The controls stay deliberately simple — move left, move right and jump. The challenge comes from timing, judgement, learning the terrain and the consequences of falling.

At rare moments, blue butterflies gather and Avantika appears in her flowing white outfit, with long fabric trails extending from her arms. She offers a short hint or a line of encouragement, then disappears in a blue-butterfly effect. Her presence gives the climb an emotional destination: the player is not climbing just to increase a score; Shiva is climbing because someone is waiting above.

An AI **Mountain Director** observes where the player struggles and selects the next challenge from a catalogue of hand-designed, tested obstacle patterns. AI decisions affect gameplay; they do not control physics or invent unchecked level geometry. Avantika's contextual dialogue can also be selected or generated from a compact player-progress summary.

## The inspirations

- **Getting Over It with Bennett Foddy** — persistence, difficult mastery, consequential falls and the emotional reward of making progress after repeated failure. BAAHUBALI: THE IMPOSSIBLE CLIMB does not copy its cauldron character, hammer controls or exact physics.
- **Level Devil** — deceptive hazards, surprising level interactions, simple controls and the urge to retry after an unexpected failure. BAAHUBALI: THE IMPOSSIBLE CLIMB uses its own obstacle designs and mountain setting.
- **Baahubali: The Beginning** — the enormous waterfall, Shiva's determination to climb it, the glimpse of Avantika, her white flowing fabric and the blue-butterfly visual motif. This is an unofficial fan-game prototype, not an official game.

## What to build first

The six-hour hackathon MVP is a complete, playable vertical slice:

1. A recognisable Shiva-inspired playable character.
2. A vertically scrolling waterfall-mountain environment.
3. Responsive left/right movement and jumping.
4. A small hand-built climb with readable hazards.
5. Falling, full-attempt restart and a persistent personal-best height.
6. One short Avantika / blue-butterfly encounter.
7. At least one AI decision that selects a different, prevalidated obstacle pattern for a later section.

Do not begin with a huge world, multiplayer, 3D rendering, realistic climbing physics or fully generated terrain. The first goal is a polished, fun climb that works in a browser.

## Project identity

- **Game title:** BAAHUBALI: THE IMPOSSIBLE CLIMB
- **Short name:** BAAHUBALI IMC
- **Proposed domain:** `baahubali-imc.com` (availability has not been verified; check before registering)
- **Character:** Shiva
- **Story character:** Avantika

## Documentation and visual references

- **Full implementation PRD:** [`BAAHUBALI_IMC_PRD.md`](BAAHUBALI_IMC_PRD.md)
- **Reference images:** [`references/`](references/)

The PRD contains the game premise, identity, inspirations, mechanics, art direction, character specifications, AI design, technical architecture, API contracts, project structure, acceptance criteria, six-hour schedule and one-day stretch plan. Read it before implementing.

## Technical direction

- Next.js + TypeScript for the web shell, menus and secure server API route.
- Phaser 3 for the 2D game, camera, input, collisions, platforms and effects.
- Phaser Arcade Physics for straightforward platformer movement.
- One server-side LLM provider (for example, an available Gemini or Groq free tier) for Mountain Director decisions and optional contextual dialogue.
- Local storage for personal-best height and basic run history in the MVP.

Keep AI calls between sections or after a run — never in the per-frame movement loop. Validate every AI response against an allowlist of obstacle-pattern IDs and use a deterministic fallback if the provider fails.

## What the full-day build adds

- **Three regions, one climb:** Rainforest → Waterfall Face → Above the Canopy, summit at height 2960. Two slots hold challenge packs (7 in all); the Mountain Director's pick goes into its slot and the other slot rotates, so every attempt is different.
- **Level Devil-style tricks, always with a tell:** fake ledges (paler, shedding dust) that drop when you land, shy ledges that tremble and then dodge once, rocks that fall after a dust puff and a growing shadow, gusts announced by blowing leaves.
- **Getting Over It-style falls:** only the river ends a run; long falls cost height and earn a dry one-liner (“−265 · The mountain does not hate you…”), and your biggest fall is tracked.
- **Daily Climb:** the same packs for everyone each day, a streak, one sealed letter from Avantika per day (14 in all), and a share-able result with a countdown to tomorrow's climb.
- **Sound:** synthesized effects and a waterfall bed, with a mute toggle.

`tests/level.test.ts` checks every pack combination is climbable with the jump physics and that every fake ledge has a real twin.

## Running it

```bash
npm install && cp .env.example .env.local   # add GROQ_API_KEY; without it the Mountain Director uses its local fallback
npm run dev    # http://localhost:3000
npm test       # director validation/fallback tests
```

Painted art goes in `public/assets/` — see [`public/assets/README.md`](public/assets/README.md) for keys and sizes.

## Important fan-game note

This prototype intentionally uses recognisable Baahubali characters and visual references for a small, non-commercial hackathon fan-game. It is unofficial and not endorsed by the film's creators or rights holders. Do not extract movie assets or use the official soundtrack. Any commercial release, monetisation or distribution relying on protected characters, branding or film assets requires appropriate permissions. A standalone public product should replace these elements with original characters and story.
