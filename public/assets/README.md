# Painted art slots

Drop images here (WebP preferred; originals live in `../../art-src`), then list them in `manifest.json`. A bare key means `<key>.png`; otherwise include the extension, e.g.

```json
["shiva-idle", "shiva-run1", "shiva-run2", "shiva-jump", "avantika", "bg-mid.jpg", "start-bg.jpg"]
```

Anything not listed falls back to the code-drawn art, so you can add files one at a time. Reload the page after editing the manifest.

The canvas renders at 2× (1920×1080 for a 960×540 world view), so supply art at **2× the world size** below to keep it sharp. Use our own painted art based on `references/` — no frames ripped from the film.

| Key | What | Size (px) | Notes |
|---|---|---|---|
| `shiva-idle` | Shiva standing, facing right | ~96×128 | Transparent background. Feet on the bottom edge, body centred. Shown 64 world units tall. |
| `shiva-run1`, `shiva-run2` | Two run poses | same as idle | **All four Shiva poses must share one canvas size and foot line.** |
| `shiva-jump` | Jump / fall pose | same as idle | |
| `avantika` | Avantika with white cloth trails | ~200×260 | Transparent. Include the trailing fabric in the image; shown 130 units tall with a float tween. |
| `rock` | Stable ledge tile | 128×44 | Tiles horizontally; top 8 px is the walkable surface (moss). |
| `branch` | Fragile branch tile | 128×28 | Tiles horizontally. |
| `mrock` | Moving rock tile | 128×44 | Tiles horizontally. |
| `bg-far` | Sky, clouds, distant cliffs, summit with tiny Avantika | 1920×1810 | Opaque. Slowest parallax layer; the top of the image is what the player sees near the summit. |
| `bg-mid` | Waterfall and cliff walls | 1920×2540 | May be transparent around the cliffs so `bg-far` shows through. Waterfall roughly centre-right (x 960–1560). |
| `portrait` | Shiva face for the HUD | 256×256 | Square, shown in a circle. |
| `start-bg` | Start screen illustration | 1920×1080 | Keep the left third calm for the title and the right third for the buttons. |
| `fall-bg` | "You Fell!" illustration | 1920×1080 | Right half sits under the result card. |
| `win-bg` | "You Made It!" illustration | 1920×1080 | Right half sits under the result card. |

**Updating art on the live site:** art is cached by browsers for a day. When you replace a file, bump its version in `manifest.json` (e.g. `"start-bg.webp?v=3"`), and for `start-bg` also the preload link in `src/app/layout.tsx`. The manifest itself is never cached.
