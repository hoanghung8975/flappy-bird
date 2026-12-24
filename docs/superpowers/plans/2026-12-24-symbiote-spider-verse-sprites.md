# Implementation Plan: Comic / Spider-Verse PNG Sprites for `symbioteWeaver`

## Tasks
1. **Docs & Branch Setup:** Create `feat/symbiote-spiderverse-sprites`, commit approved spec and this plan.
2. **Generate Raw Artwork (`generate_image`):**
   - Batch A: `spider_frame_mid`, `venom_frame_closed` (inspect both via `view_file`).
   - Batch B: Reference-chained `spider_frame_up`, `spider_frame_down`, `venom_frame_mid`, `venom_frame_open`.
   - Batch C: `spider_bullet`, `spider_heavy`, `venom_bullet`, `venom_heavy`.
   - Batch D: `spider_web_burst`, `venom_lash_burst`, `spider_aura`, `venom_aura`, `spider_death_mask`, `venom_death_splat`.
3. **Chroma-Key & Pack PNGs:** Run `scratch/process_symbiote_sprites.py` (Pillow BFS flood-fill, interior hole keying, edge despill, shared-scale 3-frame strip packing, `optimize=True`) into `assets/sprites/symbiote/`. Generate dual light/dark checkerboard QA contact sheet and inspect with `view_file`; regenerate or tune any flawed asset.
4. **Integrate in `game.js` & `sw.js`:**
   - Add `SYMBIOTE_SPRITE_URLS`, `SYMBIOTE_SPRITES`, `isSymbioteSpriteReady`, `getSymbioteSprite`, `getReadySymbioteSprite`.
   - Hook `drawSymbioteWeaver` (3-frame animation + live Venom tendrils + chromatic pop burst).
   - Add `symbioteWeaver` to `drawSkinBackMotif` (sprite + sculpted procedural fallback, keeping `bScale < 0.78` LOD cull).
   - Hook `drawPlayerProjectiles` (`spiderweb`, `venomtendril` light/heavy/companion).
   - Hook `drawParticles` (`webBurst`, `symbioteLash`, new death props `spiderMaskShard` and `venomSplatter`).
   - Update `spawnSkinDeathEffect`, `toggleDualForm`, `triggerSkinFlapSkill`, `spawnHitImpact`, and `drawAfterimages` for Spider-Verse chromatic comic sync.
   - Bump `sw.js` `CACHE_NAME` to `"flappy-bird-pwa-v8"` and precache all 12 sprite URLs.
5. **Test & Verify:** Create `tests/symbiote-sprites.test.js`, run `node --check roguelike-core.js && node --check game.js && node --check sw.js` and `node --test tests/*.test.js` (all 13 files must pass).
6. **Review, Merge & Push:** Read-only code review of `git diff main...HEAD`, fix any Critical/Important findings, merge `--ff-only` into `main`, re-verify on `main`, and push to `origin/main`.
