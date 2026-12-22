# BAAHUBALI: THE IMPOSSIBLE CLIMB — Product Requirements Document

**Product Requirements Document (PRD) + Technical Build Specification**  
**Document status:** Implementation-ready for a hackathon prototype  
**Target platform:** Desktop browser  
**Primary target:** 6-hour hackathon MVP  
**Stretch target:** One-day expanded version  
**Recommended stack:** Next.js + TypeScript + Phaser 3 + Phaser Arcade Physics  
**AI:** Server-side LLM call used by the Mountain Director to select the next challenge and by Avantika's appearances to provide contextual guidance  
**Official prototype title:** BAAHUBALI: THE IMPOSSIBLE CLIMB  
**Short name:** BAAHUBALI IMC  
**Proposed domain:** `baahubali-imc.com` (registration availability not verified)  
**Fan-game framing:** Unofficial, non-commercial Baahubali-inspired hackathon prototype

---

# 0. Read this first — the game in 60 seconds

## What are we making?

We are making a **small, difficult, funny-but-epic 2D browser platformer** inspired by the waterfall-climbing sequence and characters from *Baahubali: The Beginning*.

The player controls **Shiva**, the young man who becomes determined to climb the enormous waterfall mountain after glimpsing **Avantika** above it. The goal is simple: climb as high as possible and eventually reach her.

The mountain is the game. It is a tall side-view platforming level made from rainforest ledges, slippery rocks, fragile branches, moving platforms, falling stones, water currents and occasional ridiculous traps. The player only needs to run and jump. The challenge comes from timing, route choice and learning the terrain.

When Shiva falls, the climb restarts. The player keeps their personal records, but loses the height gained during that attempt. This creates the same high-stakes "one more try" feeling that makes games like *Getting Over It* compelling.

At important moments, blue butterflies gather and Avantika appears in her flowing white outfit, with long fabric trails extending from her arms. She gives a short hint or a line of encouragement, then vanishes through the butterfly effect. Her appearances make the climb feel like it is leading somewhere emotionally meaningful, rather than just asking the player to reach an arbitrary high score.

The mountain also has memory. An AI game director observes where the player struggles and chooses the next challenge from a small catalogue of hand-designed, tested obstacle patterns. It can also choose a context-aware Avantika line. **AI changes the actual challenge, not just the dialogue.**

## The player fantasy

> I am Shiva. I have seen the woman I want to meet somewhere above this impossible waterfall. I am going to reach her, even if this mountain throws me back down a hundred times.

## The one-line pitch

**A Baahubali-inspired rage platformer: play as Shiva, climb the impossible waterfall, survive ridiculous traps, and follow the blue butterflies that lead you towards Avantika.**

## What makes it distinctive?

It combines three recognisable ingredients into one coherent game:

1. **The waterfall and the longing to reach Avantika** give the climb a concrete emotional goal.
2. **The unforgiving ascent and meaningful falls** create mastery, persistence and the "one more attempt" loop.
3. **The blue-butterfly appearances and adaptive mountain** give the game a memorable visual identity and an AI-driven gameplay hook.

The build should be intentionally small. It is not an open-world game, a realistic climbing simulator or a recreation of the entire film.

---

# 1. Hackathon brief and project constraints

## 1.1 Problem statement supplied by the organiser

The hackathon theme is **"Build a game people can't stop playing."** The supplied brief calls for:

- A real browser game, not a quiz or a chatbot.
- AI at the heart of the gameplay experience.
- A game world or set of places to explore.
- Different modes and replayability.
- A strong "one more try" reason to continue playing.
- A blank repository at the start of the build.
- A six-hour build window.
- A working demo and a 90-second video due by 6:00 PM IST.
- No AI credits supplied; teams use available free tiers or local options.

These are the constraints used for this PRD. If the organiser's final kickoff statement changes any of them, follow the final statement.

## 1.2 What that means for this project

The six-hour submission must be a complete, playable game slice. It does **not** need to contain the entire mountain or the full story.

The MVP must demonstrate:

1. A recognisable Shiva-inspired playable character.
2. A waterfall mountain environment that scrolls vertically.
3. Responsive run-and-jump gameplay.
4. Hazards that create difficult but understandable failures.
5. A clear fall, restart and personal-best loop.
6. At least one Avantika / blue-butterfly encounter.
7. At least one AI decision that changes which obstacle pattern appears next.
8. A second replay option such as a seeded Daily Climb, if the core is stable.

**Priority rule:** a polished 3–5 minute playable climb with one working AI gameplay decision is better than a large unfinished game.

---

# 2. Game identity, premise and tone

## 2.1 Final game identity

- **Game title:** BAAHUBALI: THE IMPOSSIBLE CLIMB
- **Short name:** BAAHUBALI IMC
- **Proposed domain:** `baahubali-imc.com` (check availability with a registrar before purchase)
- **Tagline:** *She is somewhere above the clouds. Keep climbing.*
- **Genre:** 2D precision platformer / rage game / short-session browser game
- **Camera:** Side view with vertical scrolling
- **Player count:** Single-player for the hackathon MVP
- **Session style:** Short attempts, repeated runs, visible height progression

Treat the title and proposed domain as the selected project identity for this build. Do not spend hackathon time revisiting naming.

## 2.2 Story premise

Shiva sees Avantika high above the waterfall. Her image becomes the thing he cannot stop thinking about. He starts climbing the enormous mountain to reach her.

The player experiences the climb directly. The mountain is beautiful, enormous and hostile. It is full of places that look safe but are not, narrow routes, unstable branches and hazards that punish careless jumps.

Avantika appears at rare moments through a trail of blue butterflies. She may point towards a route, warn Shiva about a dangerous surface, or simply remind him why he started. Her appearances are brief. She disappears before the player can reach her, keeping the summit and meeting as the long-term goal.

The prototype does not need to explain the full story. The premise should be understandable from the opening image and one short line of text.

## 2.3 Tone: epic motivation, silly difficulty

The game should not take itself too seriously all the time.

- The **world and character entrance** can feel grand and cinematic.
- The **gameplay** can be mischievous, difficult and occasionally ridiculous.
- A tiny mistake can cause a dramatic fall.
- The player should laugh, groan, retry and eventually feel proud of a difficult climb.
- Avantika's dialogue should remain sincere and mysterious; the humour should mostly come from the absurd traps and the player's suffering.

Avoid making the whole game look like generic AI-generated fantasy art. Keep a consistent visual style, recognisable silhouettes and a small number of polished effects.

---

# 3. Inspirations and the design philosophies to borrow

This section explains why the references matter. The goal is to borrow the **player experience**, not copy complete levels or systems.

## 3.1 Getting Over It with Bennett Foddy — effort, mastery and consequence

**What we borrow:**

- One simple control scheme that takes practice to master.
- A difficult ascent with a clear distant goal.
- The emotional weight of losing hard-earned progress.
- The feeling that improvement comes from the player's skill, not character upgrades.
- A summit that becomes meaningful because of the time and effort invested.

**How that becomes our game:**

- The player has ordinary platformer controls: move left, move right and jump.
- The challenge comes from accurately timing jumps and reading platforms.
- A major fall resets the current attempt to the base.
- Height, best attempt and total falls remain visible as personal records.

**Do not copy:** the cauldron character, hammer controls, exact physics, level layout, voice-over or distinctive visual assets.

## 3.2 Level Devil — surprise, misdirection and fast retries

**What we borrow:**

- Familiar platform-game expectations can be broken.
- A platform may move, collapse or reveal a trap.
- The player should be surprised but able to understand the trick after it happens.
- Short obstacle patterns create memorable reactions.
- Fast retries encourage the player to apply what they learned.

**How that becomes our game:**

- Fragile branches, misleading ledges, falling rocks and changing water hazards.
- A few hand-authored surprise moments along the waterfall.
- Some obstacles can be cheeky or deliberately annoying, but must have a clue or a learnable rule.
- Restart should be quick; do not make the player watch a long death animation.

**Do not copy:** exact Level Devil levels, trap sequences, artwork, UI or branding.

## 3.3 Baahubali: The Beginning — character, waterfall and emotional motivation

The uploaded references establish the creative direction for this fan-game prototype:

- The protagonist is **Shiva**, portrayed with the recognisable rugged, athletic look from the waterfall-climbing part of the film.
- The woman is **Avantika**, shown in the supplied references in a dreamlike white/ivory flowing outfit.
- Her look includes long loose fabric trails extending from her arms/hands. These cloth ends should visibly move in the wind and become part of her silhouette.
- The waterfall is enormous and visually dominant. Shiva should look small against it.
- Blue butterflies gather around Avantika and create the transition into and out of her appearances.
- The protagonist's motivation is personal: he is not climbing for a score or treasure; he is trying to reach her.

**How that becomes our game:**

- Use Shiva and Avantika as recognisable fan-game characters for this hackathon prototype.
- The waterfall scene is the main environment identity, not a generic mountain background.
- The game begins with a clear view of the waterfall and a glimpse of Avantika above it.
- The player repeatedly sees the woman as a distant goal and occasionally encounters her apparition during the climb.
- The summit remains a visible promise.

**Do not turn the game into a full film recreation.** The prototype is a small, playful browser game centred on one iconic motivation and one climb.

## 3.4 The combination — our own game identity

| Source | Design principle | What appears in BAAHUBALI: THE IMPOSSIBLE CLIMB |
|---|---|---|
| Getting Over It | Mastery and costly failure | One climb, simple controls, full-attempt restart |
| Level Devil | Surprising hazards and learnable tricks | Fragile surfaces, fake-safe routes, traps and fast retries |
| Baahubali | Waterfall scale, Shiva, Avantika and longing | Recognisable fan-game characters, waterfall world, blue butterflies and a concrete emotional destination |
| Our contribution | The mountain remembers the player | AI selects the next tested challenge pattern based on how the player has been performing |

The result should feel like **a silly, difficult Baahubali waterfall-climb browser game**, not a generic rage game with a film reference pasted on top.

---

# 4. Visual reference board and character direction

The six images supplied with this brief are copied into the `references/` folder beside this PRD. The coding agent should open them before creating character or environment assets.

## 4.1 Reference images

### Waterfall scale and the central meeting image

![Waterfall meeting reference](references/01_waterfall_meeting_scene.webp)

Use this as the main composition reference: Shiva is small in the scene, the waterfall dominates the background, and Avantika appears above him with white fabric flowing in the air.

### Avantika — front view and white flowing costume

![Avantika white costume reference](references/02_avantika_white_costume_front.webp)

Use this for the white/ivory outfit, gold-toned upper costume details, long dark hair and graceful apparition silhouette.

### Avantika — pose and fabric trails

![Avantika flowing cloth reference](references/03_avantika_flowing_cloth_pose.webp)

Use this for the long cloth strips extending from her arms/hands. The fabric is an important visual signature: it should trail, sway and react to the wind rather than appear as a rigid cape.

### Blue butterfly transformation

![Blue butterfly transformation reference](references/04_blue_butterfly_transformation.webp)

Use this for the appearance/disappearance effect: blue butterflies gather around Avantika and disperse as she vanishes. The prototype can use simple particles rather than a complex simulation.

### Shiva — character reference 1

![Shiva character reference](references/05_shiva_character_reference_1.webp)

Use this for the face, hair, rugged expression and green sleeveless costume direction.

### Shiva — character reference 2

![Shiva character reference](references/06_shiva_character_reference_2.webp)

Use this as a second reference for the protagonist's hair, facial hair, build, green tunic, necklace and arm/shoulder styling.

## 4.2 Shiva — playable character specification

**Character identity:** Shiva / young Mahendra Baahubali, as represented in the waterfall-climbing portion of *Baahubali: The Beginning*.

**Recognisable visual cues from the supplied images:**

- Athletic male silhouette.
- Thick, shoulder-length dark hair.
- Rugged face and facial hair.
- Dark green sleeveless, rough-textured tunic/vest.
- Simple earthy-toned lower clothing.
- Necklace/pendant and simple arm/shoulder accessories.
- Barefoot or simple footwear depending on the chosen sprite design; do not spend time modelling footwear detail.

**Implementation instruction:** make a readable 2D side-view sprite or sprite sheet. The face does not need photoreal detail at gameplay scale. The green tunic, hair silhouette and necklace are the key recognition cues. Provide at least idle, run, jump/fall and landing states. If a full sprite sheet is too expensive, use a single character illustration with simple procedural bob/lean animations as a fallback.

## 4.3 Avantika — apparition specification

**Character identity:** Avantika, based on the supplied waterfall-scene references.

**Recognisable visual cues:**

- Long dark hair.
- White/ivory flowing outfit.
- Gold-toned upper costume detail.
- Long white sheer fabric trails extending from both arms/hands.
- Graceful floating or wind-swept pose.
- Blue butterflies gathering around her.

**Implementation instruction:** for the MVP, Avantika does not need to be a fully playable or fully animated NPC. Use one high-quality transparent 2D illustration/sprite, a slight float animation, a gentle cloth sway (a simple tween is enough), blue butterfly particles and a fade-out. Her appearance should be visually special compared with ordinary gameplay.

## 4.4 Environment art direction

The primary scene is a **giant tropical waterfall mountain**:

- A towering waterfall that can be seen behind and beside the play area.
- Dense green rainforest near the base.
- Wet dark rocks, roots, vines and branches.
- Mist and spray around the waterfall.
- A few distant cliff silhouettes to communicate scale.
- Small protagonist against a huge landscape.
- The summit or a high ledge should be visible as a distant goal where possible.

For the hackathon, use a layered 2D scene with parallax backgrounds. Do not build a 3D landscape or simulate real water.

## 4.5 Asset creation and fan-game note

This project intentionally uses recognisable Baahubali characters as a **fan-game prototype** because the user explicitly chose that direction. Use the supplied images as visual references to create or commission simplified in-game art. Do not use full movie frames as gameplay backgrounds, rip assets from the movie, or add the official soundtrack, film logo or unlicensed promotional material.

The game is unofficial and not endorsed by the film's creators or rights holders. Keep the hackathon version non-commercial. Any public commercial release, monetisation, official branding or distribution that relies on protected characters or film assets would require appropriate rights-holder permissions. If the project later needs to become a standalone public product, redesign the characters and story into original equivalents before that release.

---

# 5. Player experience and game flow

## 5.1 Opening flow

1. Show the waterfall mountain in a wide establishing view.
2. Show Shiva at the base, looking up.
3. Briefly reveal Avantika high above the waterfall, with her white cloth trails moving in the wind and blue butterflies around her.
4. Display the premise: **"Somewhere beyond the clouds, she is waiting."**
5. Show `START CLIMB` and the controls.
6. Start gameplay immediately after the player presses the button.

Keep the opening cinematic to roughly 5–8 seconds. It must be skippable. Do not build a long cutscene.

## 5.2 Main gameplay flow

```mermaid
flowchart TD
    A[Start screen: waterfall and distant Avantika] --> B[Start Climb]
    B --> C[Shiva runs and jumps through the mountain]
    C --> D{Reached next segment gate?}
    D -- Yes --> E[Send compact player summary to AI Director]
    E --> F[Load one validated obstacle pattern]
    F --> C
    D -- No --> G{Fell into a lethal area?}
    G -- No --> C
    G -- Yes --> H[Show fall result and update personal records]
    H --> I[AI prepares a challenge choice for the next attempt]
    I --> J[Retry]
    J --> C
    C --> K{Reached Avantika encounter landmark?}
    K -- Yes --> L[Blue butterflies gather; Avantika appears and speaks]
    L --> C
```

The exact placement of the AI call can be simplified during implementation. The important thing is that it chooses an actual upcoming gameplay challenge and never blocks movement while waiting.

## 5.3 Fall and retry flow

- A fall below the kill boundary or collision with a lethal hazard ends the current attempt.
- Play a short fall/fade transition (target under 1.5 seconds).
- Show a result card with:
  - Height reached this attempt.
  - Personal best height.
  - Total falls.
  - A short humorous or story line.
- Offer `CLIMB AGAIN`.
- On retry, restart at the base and load the next challenge pattern selected by the AI (or fallback logic).
- The retry must be immediate. No long loading screen.

## 5.4 Avantika encounter flow

- Trigger at an authored landmark, after a significant milestone or on a defined story event.
- Reduce or pause gameplay briefly so the dialogue can be read.
- Blue particles enter first and gather around the apparition.
- Avantika fades in with subtle floating movement and flowing white fabric.
- Show one short line (preferably 5–14 words).
- Her image dissolves into blue butterflies, which fly away.
- Gameplay resumes.

Do not trigger her on every failure. Her appearances must feel rare and worth noticing.

---

# 6. Controls and core gameplay mechanics

## 6.1 Controls — keep them conventional

| Input | Action |
|---|---|
| `A` or `←` | Move left |
| `D` or `→` | Move right |
| `Space` or `W` or `↑` | Jump |
| `R` | Restart the current attempt after death |
| `Esc` | Pause / resume |

There is no hammer, grappling hook, rope, swinging, climbing animation system or mouse aiming in this MVP.

## 6.2 Movement model

- Use a conventional platformer controller.
- The player is affected by gravity.
- Left and right inputs control horizontal movement.
- Jump is only available while grounded (or within optional small coyote time if easy to add).
- The player can change horizontal direction in the air, but with slightly less control than on the ground.
- Landing should feel predictable.
- The collision body should be slightly smaller than the visible sprite to make platform landings fair.
- Do not make movement slippery by default. Slippery behaviour belongs only to clearly marked terrain zones.

**Initial tuning values (starting points, not final balancing):**

```ts
const PLAYER_CONFIG = {
  moveSpeed: 220,
  groundAcceleration: 1400,
  airAcceleration: 800,
  jumpVelocity: -430,
  gravityY: 900,
  maxFallSpeed: 700,
};
```

Tune these values in the browser. The character should feel responsive and forgiving enough that failure is caused by level decisions, not delayed input.

## 6.3 What the player is trying to do

- Reach higher platforms.
- Avoid dangerous surfaces and hazards.
- Learn the timing of moving/fragile platforms.
- Discover the route through each designed section.
- Reach the next landmark and eventually the summit.

The player does not collect dozens of items or manage inventory in the MVP. The primary reward is reaching a new height.

---

# 7. World structure and level design

## 7.1 One continuous vertical mountain

The game is a tall 2D level, not a collection of unrelated menus or rooms. The camera follows Shiva upwards. The background changes as he climbs.

The world can be built from **hand-authored vertical segments**. A segment is a small arrangement of platforms and hazards with a known entry and exit. Segments connect vertically to create the feeling of a continuous climb.

For the six-hour MVP, one polished rainforest-to-waterfall section is enough. For the one-day version, add more segments and distinct visual zones.

## 7.2 Planned regions

### Region 1 — The Rainforest

- Dense foliage and giant roots.
- Wide rocks and branch platforms.
- First fragile branches.
- Small gaps and forgiving jumps.
- Teaches the controls.

### Region 2 — The Waterfall Face

- Wet narrow ledges.
- Water-current zones that push the player sideways.
- Falling rocks.
- Mist and spray.
- More difficult platform spacing.

### Region 3 — Above the Canopy

- Exposed cliffs.
- Strong wind zones.
- Narrow moving platforms.
- Larger gaps and more demanding jumps.
- A clear view of the summit/Avantika's destination.

**Six-hour target:** build a compact route that visually suggests Region 1 and Region 2.  
**One-day target:** add a small playable portion of Region 3.

## 7.3 Segment structure

Each segment should be a hand-authored module with:

- A segment ID.
- A region ID.
- Entry and exit markers.
- Stable platforms.
- Optional hazards.
- A difficulty tier.
- A short label for debugging.

The AI chooses a segment ID or challenge-pack ID. It never invents arbitrary platform coordinates or executable code.

---

# 8. Obstacle catalogue

Implement a few reusable objects. These objects are simple; the challenge comes from where and when they are placed.

## 8.1 Required for MVP

### A. Stable rock / root platform

- Static collision surface.
- Can use several visual skins but one shared collision implementation.
- Main safe landing surface.

### B. Fragile branch

States: `STABLE → CRACKING → BROKEN`.

- On landing, start a short timer (initially 900–1,300 ms).
- Show a shake/crack cue and optional small sound.
- When the timer ends, disable collision and play a small particle effect.
- The player must jump away before it breaks.

### C. Moving rock platform

- Moves horizontally between two authored limits.
- Uses a tween or deterministic movement update.
- Has a predictable speed and reversal point.
- Do not generate unpredictable movement every frame.

### D. Lethal pit / fall boundary

- The player can fall between platforms.
- If they cross the configured kill boundary, the attempt ends.
- The pit can be implied by the environment; no complex pit simulation is needed.

## 8.2 Add if time permits

### E. Falling rock

- Show a warning shadow or dust cue.
- Spawn or release the rock at a known point.
- Move it down using Arcade Physics.
- Collision triggers a fall/death.

### F. Water-current zone

- Use a rectangular overlap zone.
- While the player is inside it, apply a controlled horizontal push.
- Add animated streaks or a translucent water overlay.
- No fluid simulation.

### G. Wind gust

- Apply a short horizontal impulse at a known interval.
- Show leaves/mist moving in the same direction so the player can read the gust.

### H. Deceptive / Level Devil-style obstacle

- A ledge looks stable but moves or collapses after a clear cue.
- A safe route may contain a surprise, but the clue should be visible on repeat attempts.
- Use one or two authored gags, not random invisible traps.

## 8.3 Fairness rules

- Every segment must be tested and completable with the current movement physics.
- Do not let the AI combine hazards into an impossible sequence.
- Do not use invisible hitboxes or untelegraphed lethal events.
- Keep hazard collision shapes fair.
- A difficult section should be learnable after one or more attempts.
- The same player input should produce consistent results; don't introduce random physics variation.

---

# 9. AI design — the Mountain remembers, Avantika responds

## 9.1 One AI system with two visible responsibilities

Use one small server-side AI service called the **Mountain Director**. It has two jobs:

1. **Gameplay job:** select which pre-authored obstacle pattern the player encounters next. This is the required AI gameplay feature.
2. **Story job:** when an Avantika encounter is due, choose or generate one short line that reflects the player's progress.

Avantika is not a free-roaming NPC and does not need pathfinding, a chat window or a live conversational interface. Her appearances are pre-scripted events with AI-selected dialogue.

## 9.2 What the AI observes

Track compact counters during gameplay:

```ts
export interface PlayerRunSummary {
  attemptNumber: number;
  currentHeight: number;
  bestHeight: number;
  totalFalls: number;
  deathsByObstacle: {
    fragileBranch: number;
    movingPlatform: number;
    fallingRock: number;
    waterCurrent: number;
    pit: number;
  };
  completedSegmentIds: string[];
  recentChallengePackIds: string[];
  timeInCurrentRunSeconds: number;
}
```

No accounts or personal information are needed. Store full history locally; send only the small summary needed for the next decision.

## 9.3 The challenge-pack catalogue

Create a finite catalogue of tested packs, for example:

- `ROOTS_AND_GAPS` — wide roots and basic jumps.
- `FRAGILE_BRANCH_CHAIN` — a sequence of branches that break after landing.
- `MOVING_ROCK_CROSSING` — moving ledges over a pit.
- `WATERFALL_SIDE_PUSH` — narrow ledges with a water-current zone.
- `FALLING_ROCK_DODGE` — warning cues followed by falling rocks.
- `MIXED_WATERFALL_TRICK` — a tested combination of two known obstacle types.

Each pack is defined in local game data. The AI may choose only from the IDs supplied to it.

## 9.4 Example AI input

```json
{
  "event": "attempt_ended",
  "player": {
    "attemptNumber": 4,
    "bestHeight": 1260,
    "currentHeight": 1260,
    "totalFalls": 9,
    "deathsByObstacle": {
      "fragileBranch": 5,
      "movingPlatform": 1,
      "fallingRock": 1,
      "waterCurrent": 0,
      "pit": 2
    },
    "recentChallengePackIds": ["ROOTS_AND_GAPS", "FRAGILE_BRANCH_CHAIN"]
  },
  "allowedChallengePackIds": [
    "ROOTS_AND_GAPS",
    "MOVING_ROCK_CROSSING",
    "WATERFALL_SIDE_PUSH",
    "MIXED_WATERFALL_TRICK"
  ],
  "avantikaEncounterDue": true
}
```

## 9.5 Example AI output

```json
{
  "challengePackId": "MOVING_ROCK_CROSSING",
  "difficulty": 2,
  "avantikaLine": "The branches keep breaking. Trust the stone beneath the water."
}
```

The line is an example. Keep all dialogue short, relevant and consistent with Avantika's character.

## 9.6 AI behaviour rules

- The AI must select a valid ID from `allowedChallengePackIds`.
- The AI can choose a difficulty tier only from the supported range, e.g. 1–3.
- It should use player failure patterns to introduce a different challenge, not endlessly punish the same weakness.
- If the player repeatedly fails on fragile branches, it may choose a moving-platform pack or a mixed pack that teaches a new route-reading skill.
- If the player is progressing easily, it may choose a harder validated variant.
- Avoid repeating the same pack too often.
- Do not change the player's controls or physics mid-run.
- Do not create arbitrary coordinates, collision shapes, code or sprite references.
- The player should not see AI reasoning. The result should appear as a natural change in the mountain.

## 9.7 How to make AI visibly matter

After the player falls and presses retry, the next attempt should load the challenge pack returned by the AI. The player should be able to notice that the mountain has presented a different obstacle pattern based on the previous attempt.

This is the core demo moment: **the mountain remembers how Shiva failed and changes the next challenge.**

## 9.8 API latency and fallback

- Make the AI request while the death/result screen is visible, not during active movement.
- Do not block the retry button. If a response is ready, use it; otherwise use the local fallback.
- Set a short request timeout (e.g. 3 seconds for the MVP).
- Validate the response against a strict schema and the local challenge-pack allowlist.
- If the model is unavailable, use deterministic local selection based on the most frequent failure type.
- Use prewritten Avantika lines if AI dialogue is unavailable.
- Gameplay must never depend on successful network access.

## 9.9 AI provider integration

- Implement one provider only for the hackathon (Gemini or Groq, whichever has an available key/free tier).
- Hide provider-specific logic behind `DirectorProvider` so it can be changed later.
- Call the provider from a Next.js server route, never directly from the browser.
- Store the API key in an environment variable, never in source code or client-side config.
- Request structured JSON output where supported; always validate it in application code.
- Use a small token limit and low-cost model suitable for short structured decisions.

Suggested environment variables:

```env
AI_PROVIDER=gemini
GEMINI_API_KEY=replace_me
# If using Groq instead:
# AI_PROVIDER=groq
# GROQ_API_KEY=replace_me
```

The coding agent should choose and implement one provider. Do not implement multiple providers in the MVP.

---

# 10. Game modes and replayability

## 10.1 Required mode — Story Climb

- The main waterfall ascent.
- The player starts at the base.
- Falls reset the attempt to the base.
- Challenge packs can change between attempts based on AI decisions.
- Avantika appears at a small number of authored story landmarks.
- Best height and attempt stats persist locally.

## 10.2 Second mode — Daily Climb (one-day target; simplified for six hours if possible)

- A short fixed-seed challenge that is the same for everyone on a given day.
- Uses the same controls, player and obstacle catalogue.
- Has a time/height/least-falls score.
- The seed can be derived from the current date; no backend is required for the local prototype.
- If a backend is added later, scores can be submitted to a global leaderboard.

## 10.3 Replay hooks

- Best height.
- Attempts and total falls.
- A different challenge pack on a subsequent run.
- The same daily seed for fair comparison.
- A visible distant summit.
- Rare Avantika encounters.
- A humorous result card that players can screenshot or share.

## 10.4 Shareable fall card (viral-friendly, optional but valuable)

After a fall, show a compact card containing:

- `Shiva reached: [height]`
- `Personal best: [best height]`
- `Falls: [count]`
- One short humorous line, e.g. `The waterfall remains undefeated.`
- A `Share result` or `Copy result` action.

Use the Web Share API where supported and a clipboard fallback. Do not spend core build time on server leaderboards, user profiles or social integrations.

---

# 11. UI and presentation requirements

## 11.1 Start screen

- Full-bleed waterfall background.
- Game title: `BAAHUBALI: THE IMPOSSIBLE CLIMB`.
- Short premise: `Somewhere beyond the clouds, she is waiting.`
- `START CLIMB` button.
- Controls hint: `A/D move · SPACE jump`.
- Optional sound toggle.
- The start screen should show a small view of Shiva and a distant Avantika silhouette if art is ready.

## 11.2 In-game HUD

Keep it minimal:

- Current height.
- Personal best.
- Small controls reminder (fade after the first few seconds).
- Optional tiny butterfly/landmark indicator; no minimap needed.

## 11.3 Death / retry screen

- A short dramatic fall transition.
- Height reached.
- Personal best.
- Total falls or attempt number.
- One short humorous or story-flavoured sentence.
- `CLIMB AGAIN` button.
- If AI selection is pending, show a subtle `The mountain is shifting...` label, but allow retry immediately with fallback.

## 11.4 Avantika encounter overlay

- Blue butterflies appear first.
- Avantika fades or materialises.
- Long white fabric trails sway gently.
- One line of dialogue appears.
- She dissolves into butterflies.
- The entire encounter should take approximately 3–5 seconds and be skippable after the line appears.

## 11.5 Visual effects

Required or high-value:

- Waterfall mist/spray particles.
- Subtle parallax background movement.
- Branch crack/shake/break effect.
- Rock impact dust.
- Blue butterfly arrival/disappearance.
- Character jump/landing response.
- Screen shake only for significant events; avoid making the game hard to read.

---

# 12. Technical architecture

## 12.1 Recommended technology stack

| Layer | Technology | Responsibility |
|---|---|---|
| Web app shell | Next.js App Router + TypeScript | Start screen, mode selection, overlays, API route and deployment |
| Game engine | Phaser 3 | Canvas rendering, scenes, keyboard input, camera, sprite animation and particles |
| Physics | Phaser Arcade Physics | Gravity, jumping, platform collision, moving platforms and overlap zones |
| Styling | CSS or Tailwind | HTML screens and overlays; do not use React to redraw the game every frame |
| AI service | Next.js Route Handler | Secure server-side AI request and response validation |
| AI provider | Gemini or Groq (one only) | Challenge-pack selection and optional Avantika dialogue |
| Persistence | `localStorage` | Best height, attempts, falls, mode preferences and daily score |
| Hosting | Vercel or another Next-compatible host | Host the browser game and server API route |

Do not use Unity, Unreal, Godot, Blender or a desktop game editor for this build. Do not add a database, authentication, multiplayer or 3D rendering to the MVP.

## 12.2 Architecture diagram

```text
Browser
├── Next.js app shell
│   ├── Start screen
│   ├── Mode selection
│   ├── Phaser game container
│   ├── HUD / dialogue / retry overlays
│   └── POST /api/mountain-director
│
├── Phaser 3 game
│   ├── BootScene / PreloadScene
│   ├── ClimbScene
│   ├── ShivaPlayer
│   ├── PlatformFactory
│   ├── ObstacleFactory
│   ├── SegmentManager
│   ├── MountainDirectorClient
│   ├── PlayerBehaviourTracker
│   ├── AvantikaEncounterController
│   ├── CameraAndParallaxController
│   └── LocalProgressStore
│
└── Next.js server route
    ├── Validate player summary
    ├── Load allowed challenge IDs
    ├── Call selected AI provider
    ├── Validate structured response
    └── Return decision or deterministic fallback
```

## 12.3 Suggested project structure

Adapt to the blank repository's conventions, but keep responsibilities clear:

```text
src/
  app/
    page.tsx
    layout.tsx
    globals.css
    api/
      mountain-director/
        route.ts
  components/
    StartScreen.tsx
    GameShell.tsx
    GameHud.tsx
    RetryOverlay.tsx
    AvantikaDialogue.tsx
    ModeSelect.tsx
  game/
    config.ts
    createGame.ts
    scenes/
      BootScene.ts
      PreloadScene.ts
      ClimbScene.ts
    entities/
      ShivaPlayer.ts
      Platform.ts
      FragileBranch.ts
      MovingPlatform.ts
      FallingRock.ts
      WaterCurrentZone.ts
    systems/
      SegmentManager.ts
      ObstacleFactory.ts
      PlayerBehaviourTracker.ts
      MountainDirectorClient.ts
      AvantikaEncounterController.ts
      CameraController.ts
      ParallaxController.ts
      ProgressStore.ts
      DeathManager.ts
    levels/
      challengePacks.ts
      rainforestSegments.ts
      waterfallSegments.ts
    data/
      dialogueFallbacks.ts
    types/
      game.ts
      director.ts
  lib/
    ai/
      provider.ts
      geminiProvider.ts    # or groqProvider.ts; implement one
      directorSchema.ts
      fallbackDirector.ts
public/
  assets/
    characters/
      shiva/
      avantika/
    backgrounds/
    platforms/
    hazards/
    effects/
    audio/
```

Do not spend the first hour building folders. Make the first scene playable, then separate code when the responsibility becomes clear.

## 12.4 Phaser / React integration

- Phaser must be instantiated in a client-only component.
- Create the Phaser instance inside a React effect and destroy it on unmount.
- Prevent duplicate canvases and duplicate keyboard listeners.
- Keep per-frame player and obstacle state inside Phaser.
- Use React state only for infrequent events: start, pause, death, result, dialogue and mode changes.
- Use a fixed logical game size (start with 960×540) and scale to the available browser viewport.
- Handle browser resize without recreating the game repeatedly.

## 12.5 Physics setup

Use Phaser Arcade Physics. No custom rigid-body engine is required.

Player body:

- Dynamic body with downward gravity.
- Horizontal movement from A/D or arrow keys.
- Jump only when grounded.
- Maximum horizontal speed.
- Air control lower than ground control.
- Maximum fall speed.
- Collision with platform surfaces.

Platforms and hazards:

- Stable platforms: static bodies.
- Moving platforms: a tested immovable moving-body pattern; ensure the player is carried or can reliably stay on top.
- Fragile branches: disable the body after a timer.
- Falling rocks: dynamic Arcade Physics bodies.
- Water currents: overlap zone applying a small bounded horizontal velocity/force.
- Death: all lethal events call one `DeathManager.handleDeath(reason)` method.

## 12.6 World and camera

- Start with a logical width around 960 px.
- Build a tall level from authored segment modules.
- Phaser Y coordinates increase downward; calculate climb height from the base Y minus player Y.
- Camera follows the player vertically with smoothing and a dead zone.
- Keep the player within a comfortable viewing area.
- Use 2–4 parallax layers: far cliffs, waterfall, midground trees/rocks and foreground foliage.
- Use a kill boundary below the lowest recoverable platform.
- Do not dynamically generate an infinite world for the MVP.

---

# 13. Data contracts and game logic

## 13.1 Challenge pack definition

```ts
export type ChallengePackId =
  | 'ROOTS_AND_GAPS'
  | 'FRAGILE_BRANCH_CHAIN'
  | 'MOVING_ROCK_CROSSING'
  | 'WATERFALL_SIDE_PUSH'
  | 'FALLING_ROCK_DODGE'
  | 'MIXED_WATERFALL_TRICK';

export interface ChallengePack {
  id: ChallengePackId;
  region: 'rainforest' | 'waterfall' | 'upper-cliffs';
  difficulty: 1 | 2 | 3;
  entry: { x: number; y: number };
  exit: { x: number; y: number };
  platforms: Array<{
    id: string;
    x: number;
    y: number;
    width: number;
    kind: 'stable' | 'fragile' | 'moving';
    breakDelayMs?: number;
    moveBetweenX?: [number, number];
    moveSpeed?: number;
  }>;
  hazards: Array<{
    id: string;
    kind: 'falling-rock' | 'water-current' | 'pit' | 'wind';
    x: number;
    y: number;
    width: number;
    height: number;
    forceX?: number;
  }>;
}
```

The challenge pack data is authored locally and validated manually. The AI returns only a `ChallengePackId` and supported difficulty tier.

## 13.2 AI response contract

```ts
export interface MountainDirectorDecision {
  challengePackId: ChallengePackId;
  difficulty: 1 | 2 | 3;
  avantikaLine?: string;
  source: 'ai' | 'fallback';
}
```

The `source` field is added by the server, not trusted from the model.

## 13.3 Lifetime progress

```ts
export interface LifetimeProgress {
  version: 1;
  bestHeight: number;
  totalAttempts: number;
  totalFalls: number;
  soundEnabled: boolean;
  lastDailySeed?: string;
  bestDailyScore?: number;
}
```

Persist to `localStorage`. Handle missing or malformed JSON safely.

## 13.4 Height calculation

Use a fixed base coordinate:

```ts
const height = Math.max(0, Math.floor(baseY - player.y));
```

Display as `HEIGHT` or `ALTITUDE`. Do not claim a real-world distance in metres unless the art scale is defined. A height score is enough for the hackathon.

## 13.5 Death event

All hazards and the fall boundary call one function:

```ts
handlePlayerDeath(reason: ObstacleDeathReason): void
```

This function should:

1. Ignore duplicate death triggers.
2. Disable player input and physics as appropriate.
3. Update run and lifetime counters.
4. Persist lifetime records.
5. Show the result/retry overlay.
6. Request the Mountain Director decision asynchronously.
7. Restart the scene when the player chooses retry.

---

# 14. API specification

## `POST /api/mountain-director`

**Purpose:** choose the next validated challenge pack and optionally return one Avantika line.

Request body:

```ts
export interface MountainDirectorRequest {
  event: 'attempt_ended' | 'segment_completed';
  player: PlayerRunSummary;
  allowedChallengePackIds: ChallengePackId[];
  avantikaEncounterDue: boolean;
}
```

Response body:

```ts
export interface MountainDirectorResponse {
  challengePackId: ChallengePackId;
  difficulty: 1 | 2 | 3;
  avantikaLine?: string;
  source: 'ai' | 'fallback';
}
```

Server responsibilities:

1. Validate request size and schema.
2. Check all allowed IDs against the server-side allowlist.
3. Build a constrained prompt with the player's aggregate stats.
4. Ask the provider for structured JSON.
5. Parse and validate the response.
6. Reject any challenge ID not in the allowlist.
7. Clamp difficulty to the supported range.
8. Limit dialogue to 140 characters and plain text.
9. Return a deterministic fallback if the provider fails.

Do not send the full player event log or frame-by-frame movement history.

---

# 15. Scope: six-hour MVP versus one-day version

## 15.1 Strict six-hour hackathon MVP — must ship

| Feature | Required outcome |
|---|---|
| Playable character | Shiva-inspired sprite with basic idle/run/jump/fall presentation |
| Movement | Left, right, jump; reliable collision and landing |
| Camera | Vertical follow through one tall section |
| Environment | Recognisable waterfall + rainforest layered background |
| Level | One hand-authored climb section with a visible upper ledge |
| Obstacles | Stable platforms, fragile branches, one moving platform, lethal fall boundary |
| Retry | Full attempt restart; height and personal best persist |
| Avantika | One blue-butterfly appearance with a short line |
| AI | One real AI decision selecting the next challenge pack from a small allowlist |
| Fallback | Local deterministic selection if the AI request fails |
| Demo readiness | Start, play, fall, retry, see different challenge, reach a milestone |

**If time is extremely tight:** keep only two challenge packs, one obstacle type plus pits, and one Avantika appearance. Do not remove the working AI gameplay decision if it can be avoided; it is central to the problem statement.

## 15.2 One-day expanded target — should ship if the core is stable

- Three visual sub-regions: rainforest, waterfall face and upper cliffs.
- Add falling rocks and water-current zones.
- Add 3–5 tested challenge packs.
- Two or three Avantika appearances with contextual dialogue.
- A simple Daily Climb mode using a date-derived seed.
- Shareable fall/result card.
- Better character animation and blue butterfly effects.
- Sound effects and waterfall ambience.
- More polished title, pause and end-of-slice screens.

## 15.3 Explicitly out of scope

- Full 3D world or open-world map.
- Realistic waterfall or fluid simulation.
- Full-body climbing/rope/hammer physics.
- Grappling hook or swinging system.
- Fully simulated Avantika NPC with pathfinding.
- Voice synthesis or live voice chat.
- Multiplayer, matchmaking or accounts.
- Online leaderboards and database integration for the six-hour MVP.
- Infinite terrain generation.
- AI-generated raw level geometry or executable game code.
- Full film recreation or long cinematic cutscenes.

---

# 16. Build plan and implementation order

## 16.1 Strict six-hour schedule

| Time | Build task | Done means |
|---|---|---|
| 0:00–0:45 | Scaffold Next.js + Phaser; create game canvas | Browser opens a Phaser scene |
| 0:45–1:45 | Shiva movement, gravity, jump and collision | Character can run, jump and land reliably |
| 1:45–2:30 | Tall level and vertical camera | Player climbs through a scrolling scene |
| 2:30–3:15 | Fragile branch, moving platform and pit/death | The climb has a real failure loop |
| 3:15–4:00 | Waterfall art layers, parallax and basic effects | It looks like the intended game, not a greybox |
| 4:00–4:40 | Avantika apparition + butterflies | One memorable story encounter works |
| 4:40–5:20 | Mountain Director API + challenge pack switch | AI changes the next attempt's obstacle pattern |
| 5:20–6:00 | Fix bugs, polish start/retry UI, deploy and record demo | A stranger can play the deployed build |

Time is a prioritisation plan, not a guarantee. If the schedule slips, use a static background and simple character animation before cutting the AI gameplay feature.

## 16.2 One-day schedule

| Phase | Task |
|---|---|
| First 2 hours | Core movement, world camera and basic terrain |
| Hours 2–4 | Obstacle catalogue and retry/persistence |
| Hours 4–5 | Main waterfall art and character presentation |
| Hours 5–6 | Avantika/butterfly sequence |
| Hours 6–7 | AI Director and adaptive challenge packs |
| Hours 7–8 | Daily Climb and share card |
| Hours 8–9 | Audio, animation and UI polish |
| Hours 9–10 | Testing, deployment and demo recording |

## 16.3 Agent execution rules

The coding agent must:

1. Inspect the starter repository before changing it.
2. Create a minimal Phaser scene and prove the game runs in the browser first.
3. Implement movement and collision before importing complex art.
4. Use the supplied reference images to guide the character and environment assets.
5. Keep every level segment hand-authored and testable.
6. Implement AI behind one server endpoint.
7. Keep a deterministic fallback so the game never becomes unplayable when AI is unavailable.
8. Run the game in a real browser after each major milestone.
9. Avoid adding dependencies unless they clearly reduce implementation time.
10. Stop adding features when the core loop, AI adaptation and demo are stable.

---

# 17. Acceptance criteria

The MVP is complete only when all required criteria below pass.

## Gameplay

- [ ] The player can start the game without creating an account.
- [ ] Shiva can move left and right and jump using keyboard controls.
- [ ] Jump cannot be repeatedly triggered while airborne.
- [ ] The player can land on stable platforms consistently.
- [ ] The camera follows the player vertically.
- [ ] At least one fragile branch visibly cracks and disappears.
- [ ] At least one moving platform works reliably.
- [ ] Falling below the kill boundary ends the attempt.
- [ ] Retry restarts the player at the base without refreshing the whole page.

## Identity and presentation

- [ ] The waterfall is recognisable as the main environment.
- [ ] Shiva's playable sprite clearly uses the supplied character reference cues.
- [ ] Avantika appears in a white/ivory flowing outfit with long cloth trails from her arms/hands.
- [ ] Blue butterflies are used in her arrival and disappearance.
- [ ] The opening communicates why Shiva is climbing.
- [ ] The game has a visible distant goal or summit cue.

## AI

- [ ] The client sends a compact player summary to the server route.
- [ ] The server calls the selected AI provider when configured.
- [ ] The AI returns a valid challenge-pack ID from the allowlist.
- [ ] The next run/segment visibly changes based on that selection.
- [ ] Invalid or unavailable AI output falls back safely.
- [ ] No API key is exposed in browser code.
- [ ] No AI request runs inside the frame/update loop.

## Replayability and stability

- [ ] Best height and lifetime attempt/fall counts persist after refresh.
- [ ] A player can restart quickly after failing.
- [ ] At least two challenge patterns are available for the AI to choose between.
- [ ] The game remains playable with the AI endpoint disabled.
- [ ] The game runs in a current desktop Chromium browser.

---

# 18. 90-second demo video plan

The video should communicate the premise and show real gameplay quickly.

| Time | What to show | Message |
|---|---|---|
| 0–10 sec | Huge waterfall, Shiva at the base, distant Avantika | "He saw her above the waterfall. Now he has to climb." |
| 10–20 sec | Controls and first jumps | Simple controls, difficult terrain |
| 20–35 sec | Branch breaks, player falls dramatically | One mistake can cost the climb |
| 35–48 sec | Retry; AI selects a different challenge pack | The mountain remembers how you failed |
| 48–62 sec | Waterfall hazards and upward camera reveal | More of the mountain, more difficulty |
| 62–75 sec | Blue butterflies gather; Avantika appears and speaks | A personal reason to keep climbing |
| 75–90 sec | Reach a new height, show score/share card and title | "The summit is still waiting." |

Show the AI changing the game. Do not spend the video explaining model architecture.

---

# 19. Final product principles — do not lose these

1. **The climb has a reason.** Shiva is climbing to reach Avantika, not just to beat a height score.
2. **The waterfall is the identity.** Do not replace it with a generic tower, dungeon or floating-platform world.
3. **Simple controls, difficult decisions.** Run, jump and read the terrain. Avoid unnecessary mechanics.
4. **Falling should hurt, but be fair.** Make progress loss meaningful; make traps learnable.
5. **Avantika is a rare, memorable presence.** Her white outfit, flowing cloth and blue butterflies are core visual signatures.
6. **AI must affect the challenge.** Dialogue alone is not enough; the Mountain Director must change a real obstacle pattern.
7. **Keep the game silly enough to be shareable.** Dramatic falls, ridiculous but fair traps and a good result card are part of its appeal.
8. **Ship the small version first.** One excellent waterfall climb is the MVP. More regions, modes and online features come later.

## Final instruction to the coding agent

Build the smallest complete version of this exact game: **a browser-based 2D platformer starring Shiva, climbing a huge waterfall mountain to reach Avantika.** Use the supplied images as character and composition references. Keep movement to left, right and jump. Build a hand-authored vertical climb with a few reliable hazards. Make falling restart the attempt. Show Avantika through a blue-butterfly encounter. Use a server-side AI Mountain Director to choose the next tested obstacle pattern based on the player's failures.

Do not reinterpret the concept as a generic rage game, do not replace the characters or waterfall identity, and do not add complex physics. The goal is a fun, recognisable, playable fan-game prototype that can be built and demonstrated within the hackathon window.
