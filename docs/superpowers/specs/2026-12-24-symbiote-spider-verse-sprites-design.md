# Comic / Spider-Verse PNG Sprite Design for `symbioteWeaver`

## 1. Goal & Scope
Upgrade the dual-form skin `symbioteWeaver` (**Spider** and **Venom**) with a cohesive set of 12 hand-inked **Comic / Spider-Verse** PNG sprites stored under `assets/sprites/symbiote/`, covering character animations, Boss Raid projectiles, flap/transform/hit-impact bursts, rotating back aura motifs, and death effect props — while preserving complete procedural Canvas2D fallbacks when images are not yet loaded (or absent in headless test sandboxes).

## 2. Art Direction (`Comic / Spider-Verse`)
- **Outlines & Shading:** Bold black comic ink outlines (`#09090b`), crisp cel-shaded rim lights, and subtle Ben-Day halftone dots.
- **Spider Form:** Crimson-red & royal-blue webbed suit, expressive angular white comic mask lenses with electric cyan highlight, crisp black chest spider emblem, translucent silver-white web-wings, cyan/red chromatic pop accents.
- **Venom Form:** Glossy obsidian-black & deep violet symbiote biomass, jagged swept-back white comic eyes, bold jagged white spider emblem, razor-sharp white comic fangs, pink-magenta lashing tongue, purple halftone rim highlights, layered with live procedural flowing tendrils (`drawFlowingAppendage`).
- **Direction & Background:** All bird frames and directional projectiles face strictly **RIGHT (`+X`)**; burst fans originate near the right edge and spray **LEFT (`-X`)**. Raw generation uses flat `#00FF00` neon-green chroma-key background (zero green in subject palettes) for clean alpha separation of both pure white webs/eyes and pure black ink outlines.

## 3. Asset Inventory (12 RGBA PNGs in `assets/sprites/symbiote/`)
| File | Dimensions | Usage |
| :--- | :--- | :--- |
| `spider_sheet.png` | `576×192` | 3-frame Spider flight sheet (`up`, `mid`, `down`; `192×192`/cell) |
| `venom_sheet.png` | `576×192` | 3-frame Venom jaw-snap sheet (`closed`, `mid`, `open`; `192×192`/cell) |
| `spider_bullet.png` | `128×96` | Boss Raid light `spiderWeb` projectile |
| `spider_heavy.png` | `160×160` | Boss Raid heavy `heavySpiderWeb` rotating web-net disc |
| `venom_bullet.png` | `160×96` | Boss Raid light `venomTendril` & companion tendrils |
| `venom_heavy.png` | `192×144` | Boss Raid heavy `heavyVenomTendril` snarling jaws |
| `spider_web_burst.png` | `192×192` | `webBurst` particle (flap, transform, heavy hit, death) |
| `venom_lash_burst.png` | `192×192` | `symbioteLash` particle (flap, transform, heavy hit, death) |
| `spider_aura.png` | `192×192` | Rotating back aura portal ring (`drawSkinBackMotif`) |
| `venom_aura.png` | `192×192` | Rotating back ink vortex ring (`drawSkinBackMotif`) |
| `spider_death_mask.png` | `160×160` | Death prop `spiderMaskShard` |
| `venom_death_splat.png` | `160×160` | Death prop `venomSplatter` |

## 4. Processing Pipeline (Pure-Python Pillow)
1. Border-seeded BFS flood-fill removes `#00FF00` background at native resolution.
2. Interior enclosed chroma-green holes (between web strands, inside hollow aura rings) are keyed cleanly.
3. Edge green despill clamps `g = min(g, max(r, b))` and softens edge alpha within 2px of transparency to prevent green halos on both dark and light maps.
4. Bird animation strips use a single shared scale factor per form and consistent center alignment across all 3 frames to prevent jitter.
5. Every output PNG is saved as optimized RGBA (`optimize=True`, target `< 350 KB`), with all 4 corners transparent (`alpha === 0`), and visually verified on a dual light/dark checkerboard QA contact sheet.

## 5. Runtime Architecture & PWA Integration
- Lazy loader in `game.js` (`SYMBIOTE_SPRITE_URLS`, `SYMBIOTE_SPRITES`, `isSymbioteSpriteReady`, `getSymbioteSprite`, `getReadySymbioteSprite`) mirroring `getPipeSprite`.
- Strict fallback invariant: every sprite hook (`drawSymbioteWeaver`, `drawSkinBackMotif`, `drawPlayerProjectiles`, `drawParticles` for `webBurst`/`symbioteLash`/`spiderMaskShard`/`venomSplatter`) renders procedural Canvas2D art whenever its image is not ready, with zero `ctx.shadowBlur` and zero `ctx.fillRect`/`ctx.strokeRect`.
- `drawSkinBackMotif` retains shop thumbnail LOD culling (`bScale < 0.78`).
- `drawAfterimages` emits a 2-tone Spider-Verse chromatic echo for `symbioteWeaver`.
- `sw.js` bumps `CACHE_NAME` to `"flappy-bird-pwa-v8"` and appends all 12 `./assets/sprites/symbiote/*.png` URLs to `CORE_ASSETS`.

## 6. Verification Plan
- `tests/symbiote-sprites.test.js` checks PNG headers, dimensions, RGBA mode, file size bounds, unfiltered transparent corners, opaque coverage, `sw.js` precaching, and both unloaded fallback + mock-loaded `drawImage` runtime paths across all renderers and VFX triggers.
- Run `node --check roguelike-core.js`, `node --check game.js`, `node --check sw.js`, and all 13 test suites (`node --test tests/*.test.js`).
