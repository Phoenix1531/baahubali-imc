# Level Baahubali

> Every level lies. Nobody knows what waits at the top.

**Play:** https://level-baahubali.live

A troll platformer in the browser. Shiva climbs the great waterfall toward Avantika, one single-screen level at a time, and every level hides a trick: floors that drop, spikes that wake up, gates that run away, thorns that only appear if you jump. You die, you retry instantly, you learn the trick, and you climb on.

Inspired by **Level Devil** (learnable troll traps), **Getting Over It** (stubborn persistence) and **Candy Crush** (a long map of numbered levels), set in the waterfall world of *Baahubali: The Beginning*.

## Story

First-time players get a six-panel illustrated intro before level 1: who Shiva is, why he keeps climbing, and who he glimpsed above the falls. It's skippable and can be replayed from **STORY** on the menu. The script is in `src/game/story.ts`.

## Why you come back

- **Hooks early:** levels 1–5 each show a different trick within seconds.
- **The mist:** new levels emerge every day with a countdown on the map, and the map ends in a misted "?".
- **Avantika:** she appears only at chapter ends and never says what is at the top.
- **Progress:** deaths and best time are saved for every level, and you can share a clear: `Level 5 "Don't Look Down" cleared · 💀 23 · ⏱ 0:41`.

## Controls

`A`/`D` or arrows to move · `Space` to jump · `R` to retry · `Esc` to pause

## Run it

```bash
npm install
npm run dev    # http://localhost:3000
npm test       # level data, solvability of every level, save logic
```

Built with Next.js, TypeScript and Phaser 3 (Arcade Physics).

**Code layout**
- `src/game/levels.ts`: the levels as data (objects plus traps).
- `src/game/LevelScene.ts`: the engine.
- `src/app/page.tsx`: menus, map and HUD.

**Art**
- Lives in `public/assets/` as WebP, listed in `manifest.json` (see `public/assets/README.md`).
- Full-size originals are in `art-src/`.
- Anything missing falls back to code-drawn art.

## Fan-game note

Unofficial and non-commercial. It uses recognisable *Baahubali* characters as a fan tribute and is not endorsed by the film's creators or rights holders. No film frames or soundtrack are used; the art is newly generated, and the sounds are synthesized in code.
