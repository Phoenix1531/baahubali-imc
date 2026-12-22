# Level Baahubali

**Climb the waterfall. Fall down. Get up. Try again.**

▶ **Play now: [level-baahubali.live](https://level-baahubali.live)**, free in your browser with no sign-up and no download.

![Level Baahubali start screen](docs/screenshots/start.webp)

## What is this game?

**Level Baahubali** is a simple game you play in your browser.

You play as **Shiva**, a young man who wants to climb a giant waterfall to reach **Avantika**, the woman he saw above the clouds. Each level is a single screen: walk, jump, and reach the glowing gate.

But the levels play tricks on you. The floor can drop away, spikes can pop up, the gate can run away. When you fall, the level starts again right away. You remember the trick, and you try once more.

## What is the game for?

The game is about **not giving up**.

- **Each level beats you first.** That is part of the plan, not a mistake.
- **Calm, steady focus is what gets you through.** Speed and luck don't.
- **Every try teaches you something.** Each one is a small win for patience.
- **New levels appear every day.** Nobody knows what waits at the top of the waterfall.

---

## Contents

- [Screenshots](#screenshots)
- [How to play](#how-to-play)
- [Features](#features)
- [The levels](#the-levels)
- [Why I made this](#why-i-made-this)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Run it locally](#run-it-locally)
- [Deploy (Cloudflare)](#deploy-cloudflare)
- [Adding a level](#adding-a-level)
- [Testing](#testing)
- [Art and AI usage](#art-and-ai-usage)
- [Fan-game note](#fan-game-note)

---

## Screenshots

| Story intro | Gameplay |
|---|---|
| ![Story intro panel](docs/screenshots/story.webp) | ![Gameplay](docs/screenshots/gameplay.webp) |
| **Level cleared** | **The climb (level map)** |
| ![Level cleared card](docs/screenshots/cleared.webp) | ![Level map with locked levels in the mist](docs/screenshots/map.webp) |

## How to play

| Key | Action |
|---|---|
| `A` / `D` or `←` / `→` | Move |
| `Space` / `W` / `↑` | Jump (tap for a short hop, hold for a full jump) |
| `R` | Restart the level instantly |
| `Esc` | Pause |
| `Enter` | Next level, on the cleared card |

**Goal:** reach the glowing stone gate on each screen. Every level hides at least one trick, and every trick has a tell if you look closely.

## Features

**The game**
- **17 handcrafted single-screen levels** in three chapters: the Rainforest, the Waterfall Face and Above the Canopy.
- **Lots of different tricks:**
  - floors that collapse
  - spikes that pop up
  - gates that run away, and a fake one
  - crushing ceilings
  - invisible ledges, marked only by resting butterflies
  - thorns that wake up when you jump
  - a floor that collapses behind you
  - a rising flood
  - wind gusts
  - reversed controls
  - platforms that slide out from under you
- **Instant retries:** fall, and you are back in under half a second.
- **Controls that feel fair:** jumps register even if you press a little early or late, tap for a small hop, hold for a big jump.
- **Little touches:** dust when you jump and land, a shake when a trap goes off, and a glowing gate to aim for.

**Story and suspense**
- **Story intro:** six illustrated panels with narration and dialogue tell newcomers who Shiva is, why he climbs, and who he saw above the falls. It plays before level 1 on a first visit, can be skipped, and can be replayed from **STORY**.
- **Avantika:** she appears only at chapter ends. She never says what is at the top.
- **The mist:** the level map ends in a "?". *Nobody knows what waits above the clouds.*

**Reasons to come back**
- **Daily releases:** levels 1–12 are open at launch, and one more emerges every day at midnight IST, with live countdowns. The day comes from the server, so changing the device clock doesn't unlock anything.
- **Progress:** deaths and best time are saved for each level, plus a lifetime death count ("Levels cleared X / ??").
- **Sharing:** a one-tap share, e.g. `Level 5 "Don't Look Down" cleared · 💀 23 · ⏱ 0:41`, with a link back to the game.

**Polish**
- **Painted art:** characters, backgrounds, platform textures and story panels, all served as WebP (about 1 MB for the whole game).
- **Synthesized sound:** effects and a waterfall ambience made with the Web Audio API, with no audio files, and a mute toggle.
- **Looks good on any screen:** from phones to big monitors.
- **Light anti-cheat:** saves are sealed. Cleared levels must be in order and released, with plausible times. Closing the tab mid-level counts as a death.

## The levels

| Chapter | Levels |
|---|---|
| **The Rainforest** | 1 Hello, Shiva · 2 Polite Spikes · 3 Trust Issues · 4 The Shy Gate · 5 Don't Look Down |
| **The Waterfall Face** | 6 Branch Manager · 7 Three Lies · 8 High Tide · 9 Leap of Faith · 10 Heads Up |
| **Above the Canopy** | 11 Backwards Day · 12 Double Bluff · 13 Gusty · 14 Gatekeeper · 15 Rug Pull · 16 Everything Moves · 17 The Mist |

Levels 13–17 release one per day after launch. What happens after 17? Nobody knows.

## Why I made this

I have **ADHD**. Fast, loud, high-stimulation games like Valorant are too much for me. They leave my head buzzing and make it harder to focus afterwards.

What helps me is the opposite: **simple games with one clear goal**, where the only way forward is to stay calm, stay consistent and keep trying. *Level Baahubali* is the game I wanted for that:

- **One goal at a time:** a single screen, a single gate and no clutter.
- **No rush:** a timer is shown, but nothing hurries you. Mistakes cost one second, not your progress.
- **Small, steady wins:** each trick you figure out is a step up the waterfall.
- **A daily habit:** a few new levels each day is easier to come back to than a marathon session.

Built for **LARPATHON** (22 Dec 2026), whose theme was *"Turn your real problem into a playable game"*:

| The brief asks | Level Baahubali |
|---|---|
| A real problem | Over-stimulating games make focusing harder for me (ADHD). I needed something calm that rewards patience. |
| How you face it | Stay calm, notice the trick, try again. Every trap works the same way each time, so steady effort always wins. |
| One clear rule | Reach the glowing gate. |
| A reason for "one more try" | Falling costs a second. You always feel one try away. |
| A reason to come back | New levels appear each day, and the story of what's at the top isn't finished. |

**Inspiration:**
- **Level Devil:** simple levels with surprises.
- **Getting Over It:** trying again and again.
- **Candy Crush:** a map of levels to climb.
- ***Baahubali: The Beginning*:** the waterfall and its characters.

## Tech stack

| Layer | Tech |
|---|---|
| Web app | **Next.js 16** (App Router) + **React 19** + **TypeScript** |
| Game engine | **Phaser 3.90** with Arcade Physics, a 1920×1080 canvas at 2× zoom for sharp art |
| Hosting | **Cloudflare Workers** via **OpenNext** (`@opennextjs/cloudflare`, `wrangler`) |
| Fonts | Cinzel (title), Cormorant Garamond, Oswald, Caveat Brush via `next/font` |
| Sound | Web Audio API, synthesized at runtime |
| Storage | `localStorage` (sealed save), with no accounts and no database |
| Tests | Node's built-in test runner (`node --test`) on the TypeScript sources |

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI["React UI<br/>src/app/page.tsx<br/>menus · story · map · HUD · cards"]
    Scene["Phaser LevelScene<br/>src/game/LevelScene.ts<br/>physics · traps · effects"]
    Data["Level data<br/>src/game/levels.ts"]
    Save["Sealed save<br/>src/game/save.ts → localStorage"]
    UI -- "goto / menu / skip events" --> Scene
    Scene -- "level-start / death / cleared events" --> UI
    Data --> Scene
    UI <--> Save
    Scene --> Save
  end
  API["/api/today<br/>server day (IST)"] --> UI
  Assets["public/assets/*.webp<br/>+ manifest.json"] --> UI
  Assets --> Scene
```

- **React** owns everything outside the canvas: menus, story, map, HUD and cards. **Phaser** owns the level. They talk only through events on `game.events`, so per-frame state never touches React.
- **Levels are pure data:** objects (solid, branch, spike, gate, reverse zone) plus traps of the form `when → targets → move / show / hide`. Adding a level needs no engine code.
- **Art is optional:** anything missing from `public/assets/manifest.json` falls back to code-drawn textures, so the game runs even with no images.

## Project structure

```
src/
  app/
    page.tsx                 menus, story player, level map, HUD, cleared card
    layout.tsx               fonts, metadata, Open Graph, preloads
    globals.css              all styling
    icon.svg                 favicon
    api/today/route.ts       server day, so release timing can't be faked
  game/
    LevelScene.ts            the engine: player, traps, effects, death and clear
    levels.ts                the 17 levels as data, chapters, release schedule
    story.ts                 the story intro script
    save.ts                  sealed progress, unlock and release rules
    textures.ts              code-drawn fallback art
    sfx.ts                   synthesized sound effects and ambience
    createGame.ts            Phaser config
tests/                       level solvability, save rules, and the legacy prototype
public/assets/               game art (WebP) + manifest.json (see its README)
art-src/                     full-size originals of the art
docs/screenshots/            images used in this README
```

**Legacy prototype (kept, not used by the game):** `src/game/ClimbScene.ts`, `level.ts`, `daily.ts`, `progress.ts`, `src/lib/director.ts` and `src/app/api/mountain-director/` are from an earlier vertical endless-climb version. That version had an AI "Mountain Director" (Groq) that chose obstacle packs from how you failed. They're kept for reference, and their tests still run.

## Run it locally

Requires **Node 22+**.

```bash
npm install
npm run dev        # http://localhost:3000
```

```bash
npm test           # level solvability, save and anti-cheat rules
npm run build      # production build
```

No environment variables are needed. The legacy AI director reads an optional `GROQ_API_KEY` (see `.env.example`), but the current game doesn't use it.

## Deploy (Cloudflare)

The site runs on Cloudflare Workers through OpenNext:

```bash
npx wrangler login     # once
npm run preview        # build and run the Worker locally
npm run deploy         # build and deploy (config: wrangler.jsonc, open-next.config.ts)
```

Art is cached by browsers for a day. When you replace an image, bump its `?v=` in `public/assets/manifest.json` (see `public/assets/README.md`).

## Adding a level

Levels live in `src/game/levels.ts`. Each one is a 960×540 screen with the ground at `y = 470`:

```ts
{
  name: 'Hello, Shiva', chapter: 0, releaseDay: 0, start: [60, GROUND],
  objects: [ground(0, 400), ground(520, 700), ground(700, 800, 'trapdoor'), ground(800, 960), exit(880, GROUND)],
  traps: [{ when: { x: 660 }, targets: ['trapdoor'], move: [0, 300], ms: 500 }], // the floor drops near the gate
}
```

- **Trap triggers:**
  - `{ x }` / `{ xl }`: Shiva passes an x position
  - `{ near: id, dist }`: Shiva comes within a distance of an object
  - `{ touch: id }`: Shiva stands on an object
  - `{ after: ms }`: time since the level started
  - `{ above: y }`: Shiva jumps above a height
- **Actions:** `move: [dx, dy]` with `ms`, `delay` and `loop`; `show`; `hide`.
- **Rules:** keep steps ≤ 80 px up and gaps ≤ 150 px. `npm test` fails if a level has no route to its gate once every trap has fired.

## Testing

```bash
npm test
```

| Suite | Checks |
|---|---|
| `tests/levels.test.ts` | Level data is consistent: ids, trap targets, starts on ground, and release days only grow. Every level is **solvable**, checked by a route search over its after-trap layout using the real jump reach. |
| `tests/save.test.ts` | Sealed saves round-trip and reject edits. Clears must be in order, released and possible. Abandoned tries count as deaths. The server day only moves forward. |
| `tests/director.test.ts`, `daily.test.ts`, `level.test.ts` | The legacy prototype. |

During development, most levels were also played by a scripted bot pressing the real keys, to confirm the learned routes clear and naive runs die. The bot runs aren't part of `npm test`.

## Art and AI usage

- **Art:** all art was newly generated with **ChatGPT image generation** from written prompts, then cut, tiled and converted to WebP. That covers the Shiva sprites, Avantika, the backgrounds, the platform textures, the portrait, the start, fall and win screens, and the story panels. No film frames or official assets were used.
- **Sound:** synthesized in code, with no music or film soundtrack.
- **Code:** written with AI pair-programming assistance (Claude Code).

## Fan-game note

*Level Baahubali* is an **unofficial, non-commercial fan game** inspired by *Baahubali: The Beginning*. It isn't affiliated with or endorsed by the film's creators or rights holders. Characters and story references belong to their owners. All game art was newly created, and no film footage, stills or soundtrack are used.
