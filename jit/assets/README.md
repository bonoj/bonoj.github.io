# JIT Assets — Machine-Readable Inventory

> Canonical source inventory for `bonoj/bonoj.github.io/jit/assets/`. This README describes **repository source**, not a verified live-browser smoke test.

## Contract for agents

- **Enumerate first:** `GET https://api.github.com/repos/bonoj/bonoj.github.io/contents/jit/assets` via the connected GitHub **fetch** operation; `fetch_file` is for files, not directories.
- **Discover recursively:** inspect each directory's Contents API endpoint. As inspected, each of the five project directories contains exactly one `index.html`.
- **Source of truth:** repository paths and HTML source, not previous conversation, semantic code search, or this potentially stale index. When a discrepancy appears, inspect the repository and update this README.
- **Paths:** directory entries have trailing slashes and resolve through their `index.html`; standalone entries are explicit `.html` files.
- **Use:** link to `live_url` for experiments; use `source_url` to inspect or modify; read source before making assumptions about runtime behavior.
- **Provenance:** descriptions, controls, and technology were derived from inspecting the HTML files on the default `master` branch on 2026-10-25. SHA fields for directories are Git **tree** SHAs; for standalone files, Git **blob** SHAs.
- **Limitations:** deployment availability, runtime success, mobile rendering, and interaction correctness were **not** independently tested. A directory listing is not a smoke test.
- **Index drift:** `jit/assets/index.html` is an independent hand-built visual cabinet and its “006 specimens” heading is **not** an authoritative total. Do not infer the complete inventory from that UI.
- **No automatic mutation:** read-only inventory unless explicitly requested to edit; preserve experiments and existing structure.

> **2026-11-01 addition:** `gear-civilization/` added to the visual cabinet as specimen 023. Historical inventory counts below remain snapshots, not current totals.

## Counts

> Added `living-forest-card/` on 2026-10-29. Historical counts and JSON snapshot below have not been fully re-enumerated.\n\n> Inventory snapshot counts below are historical; the Cartographer's Room was added 2026-10-28.\n

- **24** top-level entries: **13** experiment directories, **10** standalone experiment HTML files, **1** visual landing page (`index.html`).
- **23** distinct experiments indexed below; **13** nested `index.html` entrypoints.
- **29** total HTML files including nested entrypoints and the landing page; this README is additional.
- Earlier five directories were enumerated directly; the newer directories contain one entrypoint each. Re-enumerate for a fully refreshed snapshot.

> **Inventory maintenance note (2026-10-27):** Parchment Highlands was added after the inventory snapshot above. The historic counts and tree/blob SHAs in this README require a full re-enumeration; do not treat them as current.

## Human-readable experiment index

| Idiot Sandwich | canvas-emoji-sandwich-toy | [`idiot-sandwich/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/idiot-sandwich/index.html) | [Open](https://bonoj.github.io/jit/assets/idiot-sandwich/) | Specimen 053. Reuses the bread rendering style; nine emoji ingredients trigger a red INCORRECT stamp, while 🍞 drops a sloppily offset second slice and triggers CONGRATULATIONS / IDIOT SANDWICH. Reset supported. Source committed; live browser unverified. |

| Butter Thy Bread | canvas-culinary-toy | [`butter-thy-bread/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/butter-thy-bread/index.html) | [Open](https://bonoj.github.io/jit/assets/butter-thy-bread/) | Specimen 052. Canvas 2D bread-buttering game: pointer/touch knife dragging, accumulated coverage, butter meter, qualitative feedback, and reset. Source committed; live browser unverified. |

| Osteon · Anatomical Skull | threejs-imported-anatomy | [`osteon-skull/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/osteon-skull/index.html) | [Open](https://bonoj.github.io/jit/assets/osteon-skull/) | Specimen 051. Custom Three.js viewer for Khronos CC0 ScatteringSkull GLB; front/profile/crown, orbit, zoom, shader porosity and mineral controls. External GLB fetched from CDN with fallbacks; binary not vendored. Source committed; live browser unverified. |


| Fractal Highlands | threejs-procedural-terrain | [`fractal-highlands/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/fractal-highlands/index.html) | [Open](https://bonoj.github.io/jit/assets/fractal-highlands/) | Specimen 049. Deterministic multioctave ridged terrain, adjustable detail, roughness, relief, seed, and orbit camera. Fixed 160×160 mesh; not adaptive LOD. Source committed; browser runtime unverified. |


| Glyphfall · Unified Flow | threejs-symbolic-flow | [`glyphfall-unified-flow/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/glyphfall-unified-flow/index.html) | [Open](https://bonoj.github.io/jit/assets/glyphfall-unified-flow/) | Specimen 048. Continuous Catmull–Rom swept flow domain with animated atlas glyph quads, bank drag, and procedural stone. Separate from specimen 047. Source committed; live browser unverified. |


| Glyphfall · Rough Stone | threejs-procedural-stone | [`glyphfall-stone/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/glyphfall-stone/index.html) | [Open](https://bonoj.github.io/jit/assets/glyphfall-stone/) | Specimen 047. Procedural world-space stone grain and narrow glowing fractures; preserved independently from glyph-flow iteration. Source committed; live browser unverified. |


| The Unscripted Garden | threejs-procedural-motion | [`unscripted-garden/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/unscripted-garden/index.html) | [Open](https://bonoj.github.io/jit/assets/unscripted-garden/) | Specimen 046. Preserved single-prompt five-inhabitant world: tumbling stone, four-leg IK walker, pulsing floater, climbing vine, boid flock; focus controls, touch orbit and pinch zoom. Deliberately rough; source committed, browser runtime unverified. |


| Xbot · Humanoid Motion Study | threejs-skeletal-animation | [`xbot-motion-studio/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/xbot-motion-studio/index.html) | [Open](https://bonoj.github.io/jit/assets/xbot-motion-studio/) | Specimen 045. Human-proportioned Xbot GLB; dynamically discovers embedded skeletal clips; pointer orbit, pinch/wheel zoom, playback speed and crossfade. Source committed; live browser runtime not independently verified. |



| Humanoid Motion Studio | threejs-skeletal-animation | [`humanoid-motion-studio/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/humanoid-motion-studio/index.html) | [Open](https://bonoj.github.io/jit/assets/humanoid-motion-studio/) | Specimen 044. RobotExpressive GLB with idle, walk, run, jump, wave, dance, punch and sit; touch orbit, pinch/wheel zoom, speed and crossfade controls. Source committed; live browser runtime not independently verified. |






| Gingerbread · Gumdrop Forest | native-webgl2-procedural-material | [`gingerbread-hex/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/gingerbread-hex/index.html) | [Open](https://bonoj.github.io/jit/assets/gingerbread-hex/) | Specimen 043. Six-sided rounded biscuit with shader-based crumb and a forest of varied 3D gumdrops, autumn/winter colors, sugar-coating shader, orbit, pinch zoom, bake, grain, porosity, roundness and forest regeneration. Material remains exploratory. Source committed; browser runtime not independently verified. |


| Fullerene · 3D Shell | canvas2d-projected-3d-polyhedron | [`fullerene-shell/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/fullerene-shell/index.html) | [Open](https://bonoj.github.io/jit/assets/fullerene-shell/) | Interactive truncated icosahedron: 12 pentagons, 20 hexagons, 90 edges; drag rotation, pinch/wheel zoom, adjustable rear-edge opacity and auto-rotation. Source committed 2026-11-14; live browser runtime not independently verified. |


| Snowfield · Accretion Laboratory | canvas2d-perspective-heightfield | [`snowfield/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/snowfield/index.html) | [Open](https://bonoj.github.io/jit/assets/snowfield/) | Interactive 72×72 snow heightfield with footprint and furrow stamping, snowfall, approximate mass-conserving lateral redistribution, depth and speed controls. Source committed 2026-11-14; live browser runtime not independently verified. |


| The Last Lighthouse | canvas-autonomous-ecology | [`last-lighthouse/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/last-lighthouse/index.html) | [Open](https://bonoj.github.io/jit/assets/last-lighthouse/) | Self-contained Canvas simulation of three bioluminescent species, lighthouse beam color/intensity/rotation, feeding, reproduction, predation, currents, pause/reset. Browser runtime not independently verified. |


| Strand · Plateau Island | webgl-3d-terraced-terrain | [`strand/plateau-island/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/strand/plateau-island/index.html) | [Open](https://bonoj.github.io/jit/assets/strand/plateau-island/) | Self-contained native WebGL island with three plateaus, cliff walls, trees, houses, orbit camera, height and zoom controls. Source committed; browser runtime not independently verified. |
\n\n| Strand · Northfall | canvas2d-tactical-island-defense | [\`strand/northfall/\`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/strand/northfall/index.html) | [Open](https://bonoj.github.io/jit/assets/strand/northfall/) | Three squads, six longship waves, five destructible houses, terrain height, stamina, morale, abilities, and coin-funded upgrades. [Strand collection](./strand/). Chat-built source; browser runtime not independently verified. |\n

| The Impossible Machine · Instrument 001 | canvas2d-black-box-instrument | [`impossible-machine/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/impossible-machine/index.html) | [Open](https://bonoj.github.io/jit/assets/impossible-machine/) | Interactive autonomous instrument with impulse, bias, aperture, phase, memory and reversal controls; coupled charge, pressure, coherence, reserve, integrity, signal, event log and latch events. Chat-built source; browser runtime unverified. |


| Artificial Alchemy · Vessel 01 | canvas2d-cellular-material-experiment | [`artificial-alchemy/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/artificial-alchemy/index.html) | [Open](https://bonoj.github.io/jit/assets/artificial-alchemy/) | Chat-built 100×60 cell vessel with Cinder, Brine, Bloom and Aether, heat diffusion, gravity, vapor/condensation, mineral deposition, Bloom propagation, local reaction counters and touch painting. Finite authored states; not open-ended chemistry. Source committed; live browser unverified. |


**Strand battlefield and terrain collection:** [Strand index](./strand/) · [Pocket Battlefield (top-down)](./pocket-battlefield/) · [The Corpsefield (side view)](./corpsefield/) · [Northfall (tactical island defense)](./strand/northfall/) · [Plateau Island (3D WebGL)](./strand/plateau-island/). All are independent chat-built Canvas experiments, not Abyss Strand runtime.

| Strand · The Corpsefield (side view) | canvas2d-sideview-battlefield | [`corpsefield/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/corpsefield/index.html) | [Open](https://bonoj.github.io/jit/assets/corpsefield/) | Companion to Pocket Battlefield: gravity, climbing, falling damage, automatic tower arrows, persistent corpse piles that obstruct shots, rocks and trees. Chat-built prototype; browser runtime unverified. |

| Strand · Pocket Battlefield | canvas2d-emergent-battlefield | [`pocket-battlefield/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/pocket-battlefield/index.html) | [Open](https://bonoj.github.io/jit/assets/pocket-battlefield/) | Chat-built 2D toy: local steering, colliding creatures, fallen trees/logs, rocks, persistent corpse obstacles, and terrain excavation. Source committed 2026-11-11; browser runtime not independently verified. |


| GIBSTORM · Arena 01 | canvas2d-arcade-fps | [`gibstorm/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/gibstorm/index.html) | [Open](https://bonoj.github.io/jit/assets/gibstorm/) | Archived chat-built pseudo-3D tap-to-shoot alien arena, six weapons, waves, combo scoring and neon particle gibs. Not true 3D FPS; source committed 2026-11-04; live browser runtime unverified. |


| Femur III · Continuous Matter | canvas2d-implicit-surface-material-graph | [`femur-continuous/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/femur-continuous/index.html) | [Open](https://bonoj.github.io/jit/assets/femur-continuous/) | Procedural single implicit femur surface via marching tetrahedra, separate internal material actors and bonds, structure toggle, orbit, and prescribed fracture/rebond. No emergent fracture mechanics; source committed 2026-11-03; browser runtime unverified. |

| Ovis II · Skeletal Wanderer | canvas2d-software-3d | [`ovis-skeleton/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/ovis-skeleton/index.html) | [Open](https://bonoj.github.io/jit/assets/ovis-skeleton/) | Archived odd skeletal quadruped: ribs, spine, skull, four jointed kinematic legs, autonomous wandering, orbit and redirect. No dependencies; source committed 2026-11-03; browser runtime unverified. |


| Strand · Stone & Root | threejs-procedural-diorama | [`strand-stone-root/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/strand-stone-root/index.html) | [Open](https://bonoj.github.io/jit/assets/strand-stone-root/) | Orbitable miniature gatehouse with individually beveled masonry, arch, pitched tiled roof, boulder foundation, paving, vegetation and grow/roof/orbit controls. Source committed 2026-11-03; browser runtime unverified. |

| Orthanc · Ink & Stone (original; [Black Ink third study](https://bonoj.github.io/jit/assets/orthanc-ink/black-ink.html)) | threejs-comic-3d-study | [`orthanc-ink/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/orthanc-ink/index.html) | [Open](https://bonoj.github.io/jit/assets/orthanc-ink/) | Orbitable miniature Orthanc-inspired black-stone tower with cel shading, ink edge toggle, and touch orbit/pinch. Source committed 2026-11-02; browser runtime unverified. |
| Orthanc · Stone & Pigment | threejs-procedural-material-study | [`orthanc-ink/stone-pigment.html`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/orthanc-ink/stone-pigment.html) | [Open](https://bonoj.github.io/jit/assets/orthanc-ink/stone-pigment.html) | Third treatment in same Orthanc folder: coherent procedural height field with derived color, normal, and roughness maps; rotate light, orbit, and compare material modes. |
| Orthanc · Material Laboratory | threejs-procedural-material-lab | [`orthanc-ink/material-lab.html`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/orthanc-ink/material-lab.html) | [Open](https://bonoj.github.io/jit/assets/orthanc-ink/material-lab.html) | Fourth Orthanc treatment: coherent procedural stone maps with live fracture, mineral grain, and relief sliders; inspect isolated slab, rotate lighting, compare maps. |
| Orthanc · Pixel Depth (repair prototype) | threejs-lowres-3d-pixel-study | [`orthanc-ink/pixel-depth-repair.html`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/orthanc-ink/pixel-depth-repair.html) | [Open](https://bonoj.github.io/jit/assets/orthanc-ink/pixel-depth-repair.html) | Screen-space 240p/144p/360p pixelated Orthanc, surface-anchored stone chips, smooth 3D comparison, lighting and orbit; preserved before further fixes, live runtime unverified. |


| Fivefold · Material Defense | interactive-3d-tower-defense | [`fivefold/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/fivefold/index.html) | [Open](https://bonoj.github.io/jit/assets/fivefold/) | Five-color Three.js tower defense prototype with orbitable battlefield, foundations, mana, enemy waves and differentiated towers. Published source; live mobile behavior unverified. |

| Experiment | Type | Source | Live | What it does |
|---|---|---|---|---|
| Gear Civilization · The Great Turning | threejs-webgl-3d-study | [`gear-civilization/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/gear-civilization/index.html) | [Open](https://bonoj.github.io/jit/assets/gear-civilization/) | A civilization grows on the outer rim of a thick toothed gear; awakening rotation detaches people and buildings into world-space gravity. Perspective camera, orbit and pinch zoom. No rigid-body collisions; live browser behavior unverified. |
| Kingdom of Thorns · Vector Diorama | procedural-canvas-tower-defense | [`kingdom-of-thorns/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/kingdom-of-thorns/index.html) | [Open](https://bonoj.github.io/jit/assets/kingdom-of-thorns/) | Original vector-inspired Canvas landscape with four buildable tower classes, enemy waves, gold, and upgrades. Source committed; live browser behavior unverified. |
| Membrane Laboratory · Drum & Tear | interactive-membrane-study | [`drum-and-tear/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/drum-and-tear/index.html) | [Open](https://bonoj.github.io/jit/assets/drum-and-tear/) | Circular drumhead with fixed cylindrical rim, connected triangular mesh, transverse spring-driven motion, adjustable tension and strike force, and breakable bonds; torn triangles disappear. No lateral edge retraction. Browser runtime unverified. |
| [Autology / Iron · Eiffel Tower](./autology-iron/) | Canvas2D projected 3D structural lattice; aerial strikes, support graph, BB release, orbit and rebuild |\n
| Cube · External Spherical Erosion | interactive-voxel-study | [`external-cube-erosion/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/external-cube-erosion/index.html) | [Open](https://bonoj.github.io/jit/assets/external-cube-erosion/) | Archived starting point: 24³ voxel cube excavated by expanding spheres whose centers remain outside the material; orbit, manual/automatic attacks, rebuild, edges toggle. No structural fracture physics; browser runtime unverified. |
| Seven Wonders · Ruin Laboratory | interactive-physics-toy | [`seven-wonders/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/seven-wonders/index.html) | [Open](https://bonoj.github.io/jit/assets/seven-wonders/) | Seven ancient wonders assembled from bonded 2D material nodes; tap/drag to sever constraints, quake, reassemble, switch wonders. Archived rough prototype, not volumetric fracture; browser runtime not verified. |
| Forest · Living Land | interactive-3d-study | [`living-forest-card/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/living-forest-card/index.html) | [Open](https://bonoj.github.io/jit/assets/living-forest-card/) | Archived Three.js WebGL Forest land card, raised terrain, branching trees, orbit/pinch zoom. Source committed 2026-10-29; runtime not verified. |
| The Cartographer's Last Mistake | css-perspective-reading-toy | [\`cartographers-room/\`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/cartographers-room/index.html) | [Open](https://bonoj.github.io/jit/assets/cartographers-room/) | Original short fable in a CSS 3D foreshortened reading room; drag to orbit, double-tap or button to face text. |\n| Parchment Highlands | interactive-3d-study | [\`parchment-highlands/\`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/parchment-highlands/index.html) | [Open](https://bonoj.github.io/jit/assets/parchment-highlands/) | Three.js faceted snow-capped mountain chain and conifer forest on a parchment slab; drag to orbit, pinch/wheel to zoom, regrow forest. |
| BB Cake · Cascade | interactive-toy | [\`bb-cake/\`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/bb-cake/index.html) | [Open](https://bonoj.github.io/jit/assets/bb-cake/) | Two-tier BB cake; tap to blast fragments that bounce and burst into smaller BBs, drag to orbit, reset. |\n| The Eternal Pasture · Musical Ecology | procedural-music-toy | [`eternal-pasture.html`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/eternal-pasture.html) | [Open](https://bonoj.github.io/jit/assets/eternal-pasture.html) | Zero-asset, seven-stage sheep → meat → mushrooms → sprouts → trees → clouds → sheep cycle; Web Audio music changes with each stage. |\n| Für Elise · Self-playing Piano | musical-toy | [`fur-elise.html`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/fur-elise.html) | [Open](https://bonoj.github.io/jit/assets/fur-elise.html) | Touch-playable animated piano that autonomously performs the recognizable opening theme with lightweight Web Audio synthesis. |\n| Corporate Friction Garden v2 · Cat Patrol | interactive-toy | [`friction-garden-v2.html`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/friction-garden-v2.html) | [Open](https://bonoj.github.io/jit/assets/friction-garden-v2.html) | Preserves hold-to-deform with a grounded 🐈 that hops between bar tops, faces travel direction, and excavates independently. Deliberately naive left-right patrol, not tallest-stack priority. V1 preserved. |
| Corporate Friction Garden | interactive-toy | [`friction-garden.html`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/friction-garden.html) | [Open](https://bonoj.github.io/jit/assets/friction-garden.html) | Six independently growing corporate-friction stacks; sustained touch excavates the held stack and sheds emoji particles; release resumes growth. Hold-to-deform primitive. |
| Ant Axe Log Study | svg-animation | [`ant-axe-log-study.html`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/ant-axe-log-study.html) | [Open](https://bonoj.github.io/jit/assets/ant-axe-log-study.html) | Exploratory animated SVG composition of ant, axe and log; explicitly archived, not final art. |
| Ash and Root | generative-environment | [`ash-and-root/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/ash-and-root/index.html) | [Open](https://bonoj.github.io/jit/assets/ash-and-root/) | Organic growth, wind, fire, sand and embers; touch-reactive full-screen 2D environment. |
| Ball-Bearing Worm | interactive-simulation | [`ball-bearing-worm.html`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/ball-bearing-worm.html) | [Open](https://bonoj.github.io/jit/assets/ball-bearing-worm.html) | 3D segmented worm; orbit and tap to guide, feed mushrooms, introduce eagle, reset, adjust segment count. |
| Pocket Apiary | interactive-simulation | [`bees.html`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/bees.html) | [Open](https://bonoj.github.io/jit/assets/bees.html) | Canvas bee-foraging simulation with nectar, colony size, bloom and reset controls. |
| Daily Bread | autonomous-diorama | [`daily-bread/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/daily-bread/index.html) | [Open](https://bonoj.github.io/jit/assets/daily-bread/) | Blind pedestrian walks from home to bakery and back, untouched by autonomous car crashes, fires, meteor impacts and building collapses; silent looping emoji Canvas scene. |
| Evermore II D20 | interactive-toy | [`evermore-d20.html`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/evermore-d20.html) | [Open](https://bonoj.github.io/jit/assets/evermore-d20.html) | Tap-to-roll twenty-sided emoji die rendered in canvas. |
| Finger · Shared Switch (Original) | interactive-toy | [`finger-switch/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/finger-switch/index.html) | [Open](https://bonoj.github.io/jit/assets/finger-switch/) | Original unconstrained FABRIK finger autonomously presses a shared binary switch; user can toggle it too, with a separate autonomous-finger toggle. Preserved before correction attempts. |
| Fossil Cathedral | generative-environment | [`fossil-cathedral/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/fossil-cathedral/index.html) | [Open](https://bonoj.github.io/jit/assets/fossil-cathedral/) | Structural/growth study with wind, structural-view toggle, regenerate and pause. |
| The Cannon | interactive-physics-toy | [`cannon/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/cannon/index.html) | [Open](https://bonoj.github.io/jit/assets/cannon/) | Full-body emoji animals march into a cannon, becoming ballistic meat, bones and feathers with mass-dependent bounces, wall collisions, settling and gradual decay. |
| Chromatic Garden | generative-art | [`fractal-garden/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/fractal-garden/index.html) | [Open](https://bonoj.github.io/jit/assets/fractal-garden/) | Touch-reactive branching fractal garden with color palettes and bloom regeneration. |
| WordPrefect | hostile-productivity-toy | [`wordprefect/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/wordprefect/index.html) | [Open](https://bonoj.github.io/jit/assets/wordprefect/) | Credible rich-text editor that develops adversarial editorial intentions, resists deletion, revises prose, and contests saving. |
| The House of Spite | interactive-toy | [`house-of-spite/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/house-of-spite/index.html) | [Open](https://bonoj.github.io/jit/assets/house-of-spite/) | Six tappable household toggles; a resident walks to reverse disturbances and returns to eating spaghetti. |
| Leviathan II Planetbreaker | interactive-simulation | [`leviathan/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/leviathan/index.html) | [Open](https://bonoj.github.io/jit/assets/leviathan/) | Three.js planet and tentacles with RAVAGE action, deforming/damaging crust, reset. |
| Pocket Magnetarium | interactive-simulation | [`magnetarium.html`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/magnetarium.html) | [Open](https://bonoj.github.io/jit/assets/magnetarium.html) | Touch-steered dipoles, affinities and chain behavior; particle count, gold and reset controls. |
| Last Light Redshift Observatory | interactive-toy | [`redshift.html`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/redshift.html) | [Open](https://bonoj.github.io/jit/assets/redshift.html) | Cosmological redshift/time contemplation with adjustable slider and return control. |
| Sheepocalypse | interactive-toy | [`sheepocalypse/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/sheepocalypse/index.html) | [Open](https://bonoj.github.io/jit/assets/sheepocalypse/) | Roaming sheep herds and diving hawks explode into tumbling meat and feather fragments; surviving sheep collect landed meat. |
| Steak · Emoji Asset Study | static-asset-study | [`steak-study/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/steak-study/index.html) | [Open](https://bonoj.github.io/jit/assets/steak-study/) | Original static emoji scale study: 🥩 steak on a white elliptical plate, 🍖 meat and 🍗 drumstick; no animation. |
| THAW | interactive-toy | [`thaw/`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/thaw/index.html) | [Open](https://bonoj.github.io/jit/assets/thaw/) | Touch-and-hold melting ice with solid fraction meter, droplets and ripples. |

Visual cabinet: [`index.html`](https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/index.html) · [live](https://bonoj.github.io/jit/assets/)

## Structured inventory (JSON)\n\nNew additions: `jit/assets/fur-elise.html` and `jit/assets/eternal-pasture.html` (2026-10-26); the older JSON snapshot below is historical and should be refreshed by full enumeration.

This JSON is the canonical machine-friendly snapshot. `path` is repository-relative. `source_sha` is the observed blob/tree SHA, not the latest commit SHA. `runtime_verified` is deliberately false. External dependencies are declared only when detected in source.

```json
{
  "schema": "jit-assets-inventory/v1",
  "repository": "bonoj/bonoj.github.io",
  "branch": "master",
  "root": "jit/assets",
  "inspected_on": "2026-10-25",
  "verification": "repository-source-inspected;live-runtime-not-verified",
  "count": {
    "top_level_entries": 20,
    "experiment_directories": 13,
    "standalone_experiments": 6,
    "experiments": 19,
    "landing_pages": 1
  },
  "index": {
    "path": "jit/assets/index.html",
    "source_url": "https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/index.html",
    "live_url": "https://bonoj.github.io/jit/assets/",
    "source_sha": "0f1adbbcf31f3335dcaf8aa9194aa23aeebf71fe",
    "runtime_verified": false
  },
  "assets": [
    {
      "id": "wordprefect",
      "name": "WordPrefect",
      "kind": "hostile-productivity-toy",
      "path": "jit/assets/wordprefect/",
      "entrypoint": "jit/assets/wordprefect/index.html",
      "source_url": "https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/wordprefect/index.html",
      "live_url": "https://bonoj.github.io/jit/assets/wordprefect/",
      "description": "Functional contenteditable document editor whose autonomous editorial agenda emerges through hostile revisions, deletion resistance, and save conflict.",
      "renderer": "HTML,CSS,JavaScript",
      "controls": [
        "rich-text-editor",
        "format-toolbar",
        "undo-redo",
        "save",
        "document-title",
        "menus"
      ],
      "external_dependencies": [],
      "runtime_verified": false
    },
    {
      "id": "house-of-spite",
      "name": "The House of Spite",
      "kind": "interactive-toy",
      "path": "jit/assets/house-of-spite/",
      "entrypoint": "jit/assets/house-of-spite/index.html",
      "source_url": "https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/house-of-spite/index.html",
      "live_url": "https://bonoj.github.io/jit/assets/house-of-spite/",
      "description": "Six household toggles and an autonomous spaghetti-eating resident who walks to reverse user changes.",
      "renderer": "SVG,JavaScript",
      "controls": [
        "light",
        "window",
        "fan",
        "tv",
        "tap",
        "door"
      ],
      "external_dependencies": [],
      "runtime_verified": false
    },
    {
      "id": "finger-switch",
      "name": "Finger · Shared Switch (Original)",
      "kind": "interactive-toy",
      "path": "jit/assets/finger-switch/",
      "entrypoint": "jit/assets/finger-switch/index.html",
      "source_url": "https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/finger-switch/index.html",
      "live_url": "https://bonoj.github.io/jit/assets/finger-switch/",
      "description": "Original pre-correction autonomous finger and shared binary switch. Unconstrained FABRIK motion; scheduled finger actuation, not geometric contact detection.",
      "renderer": "SVG,JavaScript",
      "controls": [
        "shared-switch",
        "autonomous-finger-toggle"
      ],
      "external_dependencies": [],
      "runtime_verified": false
    },
    {
      "id": "cannon",
      "name": "The Cannon · Emoji Material Study",
      "kind": "interactive-physics-toy",
      "path": "jit/assets/cannon/",
      "entrypoint": "jit/assets/cannon/index.html",
      "source_url": "https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/cannon/index.html",
      "live_url": "https://bonoj.github.io/jit/assets/cannon/",
      "description": "Full-body emoji animals enter a cannon and convert to mass-dependent ballistic meats, bones and feathers; bounce off wall, settle and decay.",
      "renderer": "DOM,CSS,JavaScript",
      "controls": [
        "add-animal",
        "reset"
      ],
      "external_dependencies": [],
      "runtime_verified": false
    },
    {
      "id": "steak-study",
      "name": "Steak · Emoji Asset Study",
      "kind": "static-asset-study",
      "path": "jit/assets/steak-study/",
      "entrypoint": "jit/assets/steak-study/index.html",
      "source_url": "https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/steak-study/index.html",
      "live_url": "https://bonoj.github.io/jit/assets/steak-study/",
      "description": "Original static emoji asset scale study: steak on white elliptical plate, meat-on-bone and drumstick; no animation.",
      "renderer": "SVG,system-emoji",
      "controls": [
        "none"
      ],
      "external_dependencies": [],
      "runtime_verified": false
    },
    {
      "id": "sheepocalypse",
      "name": "Sheepocalypse",
      "kind": "interactive-toy",
      "path": "jit/assets/sheepocalypse/",
      "entrypoint": "jit/assets/sheepocalypse/index.html",
      "source_url": "https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/sheepocalypse/index.html",
      "live_url": "https://bonoj.github.io/jit/assets/sheepocalypse/",
      "description": "Roaming sheep herds, autonomous and tap-summoned hawk dives, tumbling meat and feathers, and sheep collecting landed meat.",
      "renderer": "DOM,CSS,JavaScript",
      "controls": [
        "tap-sheep",
        "add-sheep",
        "reset"
      ],
      "external_dependencies": [],
      "runtime_verified": false
    },
    {
      "id": "ant-axe-log-study",
      "name": "Ant Axe Log Study",
      "kind": "svg-animation",
      "path": "jit/assets/ant-axe-log-study.html",
      "entrypoint": "jit/assets/ant-axe-log-study.html",
      "source_url": "https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/ant-axe-log-study.html",
      "live_url": "https://bonoj.github.io/jit/assets/ant-axe-log-study.html",
      "description": "Exploratory animated SVG composition of ant, axe and log; explicitly archived, not final art.",
      "renderer": "SVG,CSS",
      "controls": [
        "none"
      ],
      "external_dependencies": [],
      "source_sha": "ae03834be337351689ced01e04bc8ff89c6f1655",
      "source_sha_type": "blob",
      "runtime_verified": false
    },
    {
      "id": "ash-and-root",
      "name": "Ash and Root",
      "kind": "generative-environment",
      "path": "jit/assets/ash-and-root/",
      "entrypoint": "jit/assets/ash-and-root/index.html",
      "source_url": "https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/ash-and-root/index.html",
      "live_url": "https://bonoj.github.io/jit/assets/ash-and-root/",
      "description": "Organic growth, wind, fire, sand and embers; touch-reactive full-screen 2D environment.",
      "renderer": "Canvas2D",
      "controls": [
        "regrow",
        "wind",
        "fire",
        "pause"
      ],
      "external_dependencies": [],
      "source_sha": "10aed38301dc28a086521915be6bbcb75b3050ea",
      "source_sha_type": "tree",
      "runtime_verified": false
    },
    {
      "id": "ball-bearing-worm",
      "name": "Ball-Bearing Worm",
      "kind": "interactive-simulation",
      "path": "jit/assets/ball-bearing-worm.html",
      "entrypoint": "jit/assets/ball-bearing-worm.html",
      "source_url": "https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/ball-bearing-worm.html",
      "live_url": "https://bonoj.github.io/jit/assets/ball-bearing-worm.html",
      "description": "3D segmented worm; orbit and tap to guide, feed mushrooms, introduce eagle, reset, adjust segment count.",
      "renderer": "Three.js/WebGL",
      "controls": [
        "feed",
        "eagle",
        "reset",
        "segments"
      ],
      "external_dependencies": [
        "https://esm.sh/three@0.180.0"
      ],
      "source_sha": "c252b90ff96a10d22515f2fc4bc1e99ce1250320",
      "source_sha_type": "blob",
      "runtime_verified": false
    },
    {
      "id": "bees",
      "name": "Pocket Apiary",
      "kind": "interactive-simulation",
      "path": "jit/assets/bees.html",
      "entrypoint": "jit/assets/bees.html",
      "source_url": "https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/bees.html",
      "live_url": "https://bonoj.github.io/jit/assets/bees.html",
      "description": "Canvas bee-foraging simulation with nectar, colony size, bloom and reset controls.",
      "renderer": "Canvas2D",
      "controls": [
        "bee-count",
        "bloom",
        "reset"
      ],
      "external_dependencies": [],
      "source_sha": "bb784b34b0d9bfdd41a7584676d354de2d512134",
      "source_sha_type": "blob",
      "runtime_verified": false
    },
    {
      "id": "daily-bread",
      "name": "Daily Bread",
      "kind": "autonomous-diorama",
      "path": "jit/assets/daily-bread/",
      "entrypoint": "jit/assets/daily-bread/index.html",
      "source_url": "https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/daily-bread/index.html",
      "live_url": "https://bonoj.github.io/jit/assets/daily-bread/",
      "description": "Silent looping emoji catastrophe diorama: blind pedestrian makes an untouched bakery bread run while cars crash, meteors fall, buildings collapse, and smoke/fire/debris spread.",
      "renderer": "Canvas2D",
      "controls": [
        "none"
      ],
      "external_dependencies": [],
      "source_sha": "3786af7bf3fba93890ca3f17e231a2ed31db2cd3",
      "source_sha_type": "blob",
      "runtime_verified": false
    },
    {
      "id": "evermore-d20",
      "name": "Evermore II D20",
      "kind": "interactive-toy",
      "path": "jit/assets/evermore-d20.html",
      "entrypoint": "jit/assets/evermore-d20.html",
      "source_url": "https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/evermore-d20.html",
      "live_url": "https://bonoj.github.io/jit/assets/evermore-d20.html",
      "description": "Tap-to-roll twenty-sided emoji die rendered in canvas.",
      "renderer": "Canvas2D",
      "controls": [
        "tap-roll"
      ],
      "external_dependencies": [],
      "source_sha": "53257d52c04704c206319109f19d2b5519f1a93a",
      "source_sha_type": "blob",
      "runtime_verified": false
    },
    {
      "id": "fossil-cathedral",
      "name": "Fossil Cathedral",
      "kind": "generative-environment",
      "path": "jit/assets/fossil-cathedral/",
      "entrypoint": "jit/assets/fossil-cathedral/index.html",
      "source_url": "https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/fossil-cathedral/index.html",
      "live_url": "https://bonoj.github.io/jit/assets/fossil-cathedral/",
      "description": "Structural/growth study with wind, structural-view toggle, regenerate and pause.",
      "renderer": "Canvas2D",
      "controls": [
        "regenerate",
        "structural-view",
        "wind",
        "pause"
      ],
      "external_dependencies": [],
      "source_sha": "a5a4b287a15c3f1f0653c462bbfb294795e83a1d",
      "source_sha_type": "tree",
      "runtime_verified": false
    },
    {
      "id": "fractal-garden",
      "name": "Chromatic Garden",
      "kind": "generative-art",
      "path": "jit/assets/fractal-garden/",
      "entrypoint": "jit/assets/fractal-garden/index.html",
      "source_url": "https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/fractal-garden/index.html",
      "live_url": "https://bonoj.github.io/jit/assets/fractal-garden/",
      "description": "Touch-reactive branching fractal garden with color palettes and bloom regeneration.",
      "renderer": "Canvas2D",
      "controls": [
        "touch",
        "palette",
        "new-bloom",
        "pause"
      ],
      "external_dependencies": [],
      "source_sha": "a474611a486c0dbbd22ef8a4b58b2120da1a8359",
      "source_sha_type": "tree",
      "runtime_verified": false
    },
    {
      "id": "leviathan",
      "name": "Leviathan II Planetbreaker",
      "kind": "interactive-simulation",
      "path": "jit/assets/leviathan/",
      "entrypoint": "jit/assets/leviathan/index.html",
      "source_url": "https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/leviathan/index.html",
      "live_url": "https://bonoj.github.io/jit/assets/leviathan/",
      "description": "Three.js planet and tentacles with RAVAGE action, deforming/damaging crust, reset.",
      "renderer": "Three.js/WebGL",
      "controls": [
        "ravage",
        "reset"
      ],
      "external_dependencies": [
        "https://esm.sh/three@0.180.0"
      ],
      "source_sha": "3c66189b476a25926209a578b4653a89b83b1f4a",
      "source_sha_type": "tree",
      "runtime_verified": false
    },
    {
      "id": "magnetarium",
      "name": "Pocket Magnetarium",
      "kind": "interactive-simulation",
      "path": "jit/assets/magnetarium.html",
      "entrypoint": "jit/assets/magnetarium.html",
      "source_url": "https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/magnetarium.html",
      "live_url": "https://bonoj.github.io/jit/assets/magnetarium.html",
      "description": "Touch-steered dipoles, affinities and chain behavior; particle count, gold and reset controls.",
      "renderer": "Canvas2D",
      "controls": [
        "steer",
        "count",
        "gold",
        "reset"
      ],
      "external_dependencies": [],
      "source_sha": "f5b39d7e820b0258abb34fd93b97023ef8644480",
      "source_sha_type": "blob",
      "runtime_verified": false
    },
    {
      "id": "redshift",
      "name": "Last Light Redshift Observatory",
      "kind": "interactive-toy",
      "path": "jit/assets/redshift.html",
      "entrypoint": "jit/assets/redshift.html",
      "source_url": "https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/redshift.html",
      "live_url": "https://bonoj.github.io/jit/assets/redshift.html",
      "description": "Cosmological redshift/time contemplation with adjustable slider and return control.",
      "renderer": "Canvas2D",
      "controls": [
        "range",
        "return"
      ],
      "external_dependencies": [],
      "source_sha": "9011d9cbb349be5f5a0db3495bbbc5766adbee80",
      "source_sha_type": "blob",
      "runtime_verified": false
    },
    {
      "id": "thaw",
      "name": "THAW",
      "kind": "interactive-toy",
      "path": "jit/assets/thaw/",
      "entrypoint": "jit/assets/thaw/index.html",
      "source_url": "https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/thaw/index.html",
      "live_url": "https://bonoj.github.io/jit/assets/thaw/",
      "description": "Touch-and-hold melting ice with solid fraction meter, droplets and ripples.",
      "renderer": "Canvas2D",
      "controls": [
        "touch-hold"
      ],
      "external_dependencies": [],
      "source_sha": "a4d22897cc063b46cd19079e79f502e6efb3e372",
      "source_sha_type": "tree",
      "runtime_verified": false
    },
    {
      "id": "bb-cake",
      "name": "BB Cake · Cascade",
      "kind": "interactive-toy",
      "path": "jit/assets/bb-cake/",
      "entrypoint": "jit/assets/bb-cake/index.html",
      "source_url": "https://github.com/bonoj/bonoj.github.io/blob/master/jit/assets/bb-cake/index.html",
      "live_url": "https://bonoj.github.io/jit/assets/bb-cake/",
      "description": "Two-tier BB cake; tap to scatter fragments which bounce and burst into smaller BBs.",
      "renderer": "Canvas2D",
      "controls": [
        "tap-blast",
        "drag-orbit",
        "reset"
      ],
      "external_dependencies": [],
      "source_sha": "788e3e9020ca5e3f1003c0d05abb1cfe2fb1896e",
      "source_sha_type": "blob",
      "runtime_verified": false
    }
  ]
}
```

\n### Autology / Iron — Eiffel Tower\n\n- Entry: [autology-iron/index.html](./autology-iron/)\n- Canvas2D projected 3D, procedural structural members, foundation connectivity, spherical impact fields, conserved BB inventories and gravitational release.\n- Controls: select beam, aerial strike, pause, rebuild, camera, impact radius, drag orbit, wheel zoom.\n- Limitations: no rigid-body detached assembly solver or engineering load redistribution; runtime not independently verified.\n\n
### Crimson / Glass — Splatter Laboratory

- Entry: [crimson-glass/index.html](./crimson-glass/)
- Live: https://bonoj.github.io/jit/assets/crimson-glass/
- Canvas2D projected 3D pane and floor, adhesive splats, rivulet trails, airborne droplets, and floor pooling.
- Controls: tap to aim and blast, drag orbit, wheel zoom, viscosity, blast spread, pause, clean glass, front view.
- Performance: intentionally unoptimized and expensive; defer optimization to a separate iteration. Runtime not independently browser-tested.


### Sphere · Noise Laboratory II

- Entry: [sphere-noise/index.html](./sphere-noise/)
- Live: https://bonoj.github.io/jit/assets/sphere-noise/
- Standalone WebGL 1 spherical mesh (100 × 160 cells), depth-buffered radial displacement driven by layered seamless 3D value noise.
- Controls: continents, mountains, fine detail, domain warp, sea level, spin; terrain, height, wire; orbit, zoom, seed and reset.
- Known limitations: radial rather than displacement-derived normals; no erosion or tectonics; wire overlay not depth-offset; browser runtime not independently verified. Baseline archived for optional future work.

### Fire · Experiment 01

- Entry: [fire-experiment/index.html](./fire-experiment/)
- Live: https://bonoj.github.io/jit/assets/fire-experiment/
- Standalone Canvas2D combustion toy: 76-cell one-dimensional log with fuel depletion, local heat conduction, ignition threshold, and procedurally rising flame/ember presentation.
- Controls: tap/drag to ignite, Ignite, wind direction, Reset.
- Limitations: simplified thermal model; flame particles are visual approximation, not solved gas dynamics. Browser runtime not independently verified.

### Spheres on Fire · Experiment 02

- Entry: [fire-experiment/spheres.html](./fire-experiment/spheres.html) — sibling of the original log experiment.
- Live URL: https://bonoj.github.io/jit/assets/fire-experiment/spheres.html
- Canvas2D projected sphere with 780 surface cells, nearest-neighbor heat propagation, fuel depletion, and independent flame particles.
- Six ignition patterns: wildfire, polar ignition, meteor strike, lava veins, ember rain, internal furnace.
- Controls: tap sphere to advance, drag to orbit, previous/next, Ignite to reset.
- Limitations: surface combustion, not a volumetric fluid solver; runtime not independently verified.

## Maintenance procedure

1. Enumerate the root with the GitHub Contents API and inspect any directories recursively.
2. Read each experiment's HTML entrypoint and identify title, controls, rendering stack, dependencies, and actual behavior.
3. Update both the table and JSON manifest; preserve stable IDs for existing experiments.
4. Reconcile counts and SHA values, distinguishing tree SHAs from blob SHAs.
5. If a live browser test is performed, record its outcome separately; never infer runtime success from GitHub presence.
6. Commit the README and read it back to verify the write.


### The Illustrated Quarry · Procedural Illustration 001

- Entry: [illustrated-quarry/](./illustrated-quarry/)
- Live URL: https://bonoj.github.io/jit/assets/illustrated-quarry/
- Canvas2D procedural illustration study: layered earth paths, cliff contours, fractured polygonal rocks, timber towers, and tower sites. Tap to grow/fracture stone, place towers, carve paths; regenerate for a new seed.
- Evaluation: rock material grammar is promising; other systems are preliminary and visually uninspired. Preserve this baseline for iteration.
- Source committed; live browser behavior not independently verified.


### Lithic II · The Outcrop (Study 002)

- Entry: [lithic-outcrop/](./lithic-outcrop/)
- Live URL: https://bonoj.github.io/jit/assets/lithic-outcrop/
- Canvas2D illustrated-stone composition: irregular silhouettes, facet shading, shared-direction strata, branching cracks, edge glints, layered outcrop, and talus. Controls: Grow, Erode, New formation, drag to pan.
- Evaluation: individual rocks have useful visual features, but the overall outcrop reads as overlapping stickers rather than a continuous geological mass. Strata are visually parallel but not structurally continuous. Preserve as a negative example and source of stone-rendering techniques.
- Source archived; live browser runtime not independently verified.


### Pelagic I · The Ocean
- Entry: [pelagic-shockwave/](./pelagic-shockwave/)
- Live URL: https://bonoj.github.io/jit/assets/pelagic-shockwave/
- WebGL ocean study with normal-derived lighting, additive ring impulses, rain toggle and reset. **Not** Caldera's original water treatment. Preserved as a distinct unsuccessful comparison.

### Pelagic II · Disturbance
- Entry: [pelagic-original-water/](./pelagic-original-water/)
- Live URL: https://bonoj.github.io/jit/assets/pelagic-original-water/
- WebGL study restoring Caldera's turquoise water colors, sine-wave crest highlights, tone mapping, and foam/noise treatment. Shockwave rings warp the original wave coordinates and add interference-driven crest brightness. User assessment: **shockwaves are terrible**. Preserve before further iteration.
- Both source artifacts committed; live browser behavior not independently verified.


### Matter Lab · Six Procedural Treatments
- Entry: [matter-lab/](./matter-lab/)
- Live URL: https://bonoj.github.io/jit/assets/matter-lab/
- Pixel-field material laboratory, six selectable treatments: Pigment Bloom, Reaction Skin (Gray–Scott reaction diffusion), Mineral Veins, Fluid Marbling, Corrosion Front, Fungal Network. Interactive splats, activity, detail, reseed and pause.
- Evaluation: user found some treatments interesting, others too much like ordinary painting. **Reaction Skin is especially interesting**; preserve for further investigation. This is the archived baseline, not a polished illustration.
- Source committed; live browser behavior not independently verified.


### Matter Lab 002 · Emergent Structures
- Entry: [matter-lab-002/](./matter-lab-002/)
- Live URL: https://bonoj.github.io/jit/assets/matter-lab-002/
- Six treatments: Stress Fracture, Territory Wars, Wave Interference, Crystal Accretion, Granular Collapse, Ant Trail Ecology. Touch interactions, energy, scale, reseed, pause. Cellular and particle models are exploratory approximations.
- Archived as a standalone implementation of the six studies from chat; source committed, live browser not independently verified.


### Matter Lab 003 · Geometry Without Drawing
- Entry: [matter-lab-003/](./matter-lab-003/)
- Live URL: https://bonoj.github.io/jit/assets/matter-lab-003/
- Six treatments: weighted power diagram, strange attractor, optical caustics, cellular life, hydraulic erosion, quasicrystal interference. Touch interventions, complexity, evolution, reseed, pause.
- Standalone archive of the chat studies; exploratory approximations. Source committed, live browser not independently verified.


### Matter Lab 004 · Instability & Organization
- Entry: [matter-lab-004/](./matter-lab-004/)
- Live URL: https://bonoj.github.io/jit/assets/matter-lab-004/
- Six treatments: Magnetic Domains (Ising-like lattice), Percolation (connected pore invasion), Dielectric Breakdown (branching discharge), Elastic Membrane (coupled wave lattice), Phase Separation (Cahn–Hilliard-style concentration field), Transport Network (reinforced agent paths).
- Touch interventions, intensity, resolution, reseed, pause. Exploratory approximations; standalone source committed, live browser not independently verified.


### Solar Lab 007 · A Star That Remembers
- Entry: [solar-lab-007/](./solar-lab-007/)
- Live URL: https://bonoj.github.io/jit/assets/solar-lab-007/
- One persistent coupled cellular approximation with six instrument views: Photosphere, Temperature, Convection, Magnetic Flux, Stress Map, Reconnection. Switching instruments does not reset the fields. Touch injects heat and perturbs flux; sliders control driving and magnetic coupling; simulation/render milliseconds and reconnection counts displayed.
- Exploratory computational model, not a physical MHD solver. Source committed; live browser behavior not independently verified.


## Consolidation · 2026-11-04

The four 2D Matter Labs and Solar Lab 007 are collected under [`matter-studies/`](./matter-studies/):
- [`matter-studies/matter-lab.html`](./matter-studies/matter-lab.html) — original Matter Lab
- [`matter-studies/matter-lab-002.html`](./matter-studies/matter-lab-002.html)
- [`matter-studies/matter-lab-003.html`](./matter-studies/matter-lab-003.html)
- [`matter-studies/matter-lab-004.html`](./matter-studies/matter-lab-004.html)
- [`matter-studies/solar-lab-007.html`](./matter-studies/solar-lab-007.html)

Original top-level folders retired after content was copied and verified through successful GitHub writes. Prior live URLs for those five labs will no longer resolve; use the consolidated links. Earlier README inventory references to old locations are historical and superseded by this section.

## Breakwater II · Open Water

- Entry: [`breakwater-002/`](./breakwater-002/)
- Live URL: https://bonoj.github.io/jit/assets/breakwater-002/
- WebGL2 GPU-displaced Gerstner ocean with five wave bands, procedural crest/shore foam, rocky outcrop, orbit/pinch camera and wave controls. **The island is visual only**: no physical collision, spray lifecycle or boundary-aware wave simulation. Browser runtime not independently verified.


## Rootwork · The Wall Gives Way (2026-11-04)

- Entry: [`rootwork/`](./rootwork/)
- Live: https://bonoj.github.io/jit/assets/rootwork/
- 2D branching roots, masonry stress, simplified support failure, falling stones, tap-to-direct, growth acceleration, rain, reset.
- Performance: capped root-segment history (9,000), frame-time readout; full support and nearest-brick searches remain O(bricks) and rendering remains proportional to retained root segments. No independently verified browser smoke test.


## Vitreous III · Spherical Pen (2026-11-04)

- Entry: [`vitreous-003/`](./vitreous-003/)
- Live: https://bonoj.github.io/jit/assets/vitreous-003/
- Three.js/WebGL quaternion-rotated pen, fixed camera and invisible radius-constrained sphere, persistent ribbon strokes, enclosed gravity-responsive approximated ink and droplets, auto tumble, erase, reset.
- Limitations: simplified reservoir (not fluid simulation); stroke mesh rebuilt for each new point, so long uninterrupted strokes can become expensive. Requires network access to esm.sh Three.js. Browser not independently verified.


### Vitreous III simplification (2026-11-04)

Removed translucent barrel, liquid reservoir, bead animation, viscosity control and ink-fill UI. The pen is opaque metal; quaternion rotation and spherical drawing remain. The earlier entry description above is historical. Browser not independently verified.


## Singularity Engine (2026-11-12)

- Entry: [`singularity-engine/`](./singularity-engine/)
- Live: https://bonoj.github.io/jit/assets/singularity-engine/
- Self-contained Canvas kinetic sculpture: tap impulses, gears, energy, resonance, particles, structural cascade and reassembly. Based on corrected in-chat version after a syntax error caused the original to render black. Browser runtime not independently verified.

## The Little God (2026-11-12)

- Entry: [`little-god/`](./little-god/)
- Live: https://bonoj.github.io/jit/assets/little-god/
- Self-contained Canvas climate toy with draggable sun, terrain, trees, rain clouds, villages, and cosmetic cistern/canal adaptations.
- **Preserved behavior:** land moisture continuously declines even without solar heating; replenishment cannot sustain the world, vegetation eventually dies, and cisterns do not change hydrology. This terminal imbalance was observed by the user and deliberately retained as the specimen's character.
- Source derived from the repaired in-chat version after the initial version rendered black. Deployed browser runtime not independently verified.

## Specimen 038 — Ferrofluid Laboratory (2026-11-13)

- Source: [`ferrofluid/index.html`](./ferrofluid/index.html)
- Live: https://bonoj.github.io/jit/assets/ferrofluid/
- Three.js WebGL orbitable dish with CPU-updated 117×117 grid, magnet X/Z/height and field-strength controls, 3-direction cosine lattice for spike peaks, exponential response smoothing and recomputed vertex normals.
- **Model limitation:** illustrative reduced surface-response field, not a ferrohydrodynamic solver or independently verified Rosensweig instability threshold. Browser deployment/runtime not independently smoke-tested.

### Specimen 038 — nonlinear pattern update

- Replaced hard-coded three-wave hexagonal lattice with a seeded, evolving 59×59 Swift–Hohenberg-type order-parameter field, using two discrete Laplacians, local magnetic-field-dependent growth, quadratic symmetry breaking, cubic saturation and finite time steps. Render mesh remains 117×117 and samples the field bilinearly.
- This is a **phenomenological pattern-formation model**, not a magnetostatic free-energy minimizer, volume-conserving fluid model, or validated ferrohydrodynamic simulation. Surface-height centering is approximate. Visual behavior and mobile performance still require browser testing.


## Specimen 039 — Little Universe (2026-11-13)

- Source: [`little-universe/index.html`](./little-universe/index.html)
- Live: https://bonoj.github.io/jit/assets/little-universe/
- Standalone Canvas 2D gravitational sandbox from the in-chat prototype: pairwise softened Newtonian attraction, drag-to-launch bodies, trails, collision mergers conserving mass and momentum, gravity and time-scale sliders, pause/reset/clear.
- Numerical integration is semi-implicit Euler with five substeps per frame; illustrative toy units, not an astronomical integrator. Browser runtime not independently verified.

## Specimen 042 — Nautilus · Elastic Tentacle (2026-11-14)

- Source: [`nautilus-elastic/index.html`](./nautilus-elastic/index.html)
- Live: https://bonoj.github.io/jit/assets/nautilus-elastic/
- Standalone Canvas projected-3D tapered tentacle, 2D angular backbone, anchored broad end, tip-first activation, damped spring joints, contact-proximity skin compression, fixed world camera, orbit/pinch, curl/softness and pause/reset.
- Reduced-order elastic visualization, not volumetric soft-body simulation or physically resolved self-contact. Browser runtime not independently verified.

## Specimen 044 — Ice / 03 · Frosted & Backlit (2026-11-14)

- Source: [`ice-frost-backlit/index.html`](./ice-frost-backlit/index.html)
- Live: https://bonoj.github.io/jit/assets/ice-frost-backlit/
- WebGL2 single-pass procedural frosted translucent ice with adjustable frost/backlight, toggleable 10 analytic bubble highlights, pointer orbit, two-finger pinch zoom and mouse wheel zoom.
- Event-driven rendering only, capped at 300,000 pixels per draw; no continuous animation or volumetric ray marching. Visual approximation, not physically based transmission. JS syntax checked; GPU/runtime and GitHub Pages deployment not independently verified.

## Specimen 050 — Fractal Highlands · Ridged Sphere (2026-11-15)

- Source: [`fractal-highlands-ridged-sphere/index.html`](./fractal-highlands-ridged-sphere/index.html)
- Live: https://bonoj.github.io/jit/assets/fractal-highlands-ridged-sphere/
- Indexed welded icosphere: 40,962 shared vertices, 81,920 triangles; continuous deterministic 3D ridged noise, adjustable octaves, roughness, relief, frequency, seed, wireframe, and orbit/zoom.
- Low relief produces asteroid-like forms. Source committed; live browser runtime not independently verified.

## Specimen 054 — Penguins Game Night (2026-11-15)

- Source: [`penguins-game-night/index.html`](./penguins-game-night/index.html)
- Live: https://bonoj.github.io/jit/assets/penguins-game-night/
- Standalone mobile-first Pittsburgh Penguins trivia game: 10 recent-era questions, arena photo hero, black-and-gold theme, three-period progress, four-choice interactions, goal/shot scorekeeping, correct-answer explanations, and replay.
- No external JavaScript dependencies; hero photography loads from Unsplash. Live-browser rendering not independently verified.

## Specimen 055 — Raindrop · Water as a Volume (2026-11-15)

- Source: [raindrop-world/index.html](./raindrop-world/index.html)
- Live: https://bonoj.github.io/jit/assets/raindrop-world/
- Standalone WebGL2 analytic water sphere: perspective orbit, Snell refraction at entry/exit, Fresnel reflection, absorption, and volumetric tracers in prescribed 3D flow.
- GPU budget: 160 tracers maximum and 420k pixel rendering cap. Spherical boundary and synthetic flow, not deformable fluid dynamics. Browser runtime not independently verified.

### Experiment 04 — Deformation-coupled droplet (2026-11-15)

- Updated the existing raindrop-world specimen in place. Added oscillating 3D ellipsoidal deformation with analytic ray/ellipsoid intersections, transformed surface normals, refractive exit paths, and tracers mapped into the changing volume.
- Added deformation amplitude and oscillation-rate controls; the synthetic 3D tracer velocity field responds to the same oscillation phase.
- **Limitations:** kinematic ellipsoid and reduced-order advection, not incompressible Navier–Stokes, pressure projection, free-surface fluid simulation, or fully energy-conserving ray tracing. Browser runtime not independently verified.

## Specimen 056 — Harry Potter · The N.E.W.T. Examination (2026-11-15)

- Source: [`harry-potter-newt/index.html`](./harry-potter-newt/index.html)
- Live: https://bonoj.github.io/jit/assets/harry-potter-newt/
- Two reconstructed 10-question book/film canon examinations. Topics and answer keys derived from historical conversation summary; exact original stems, distractors and explanations were not fully available, so these are reconstructed rather than verbatim.
- Mobile-first standalone HTML/CSS/JS; round switching, scorekeeping, no answer reveal until submission, post-exam explanation review, retake.
- Source committed; deployed browser behavior not independently verified.


## Specimen 057 — Cosmogenesis · E1 (2026-11-25)

- Source: [`cosmogenesis/index.html`](./cosmogenesis/index.html)
- Live URL: https://bonoj.github.io/jit/assets/cosmogenesis/
- Standalone Canvas2D perspective-projected 3D toy: central gravity with artificial drag, deposition into 12 reliquaries, nutrient-seeking mycelial graph, conserved scalar matter inventory, three material classes. Orbit camera, tap inspection, pause, speed, add matter, reset.
- Limitations: simplified growth, open crust scaffold, no individual provenance ledger or physical capture solver. Standalone adaptation of chat E1 with projection guard and pointer cancellation. Runtime not independently verified.


## Specimen 058 — Alpine · Procedural painting (2026-11-26)

- Source: [`alpine-painter/index.html`](./alpine-painter/index.html)
- Live URL: https://bonoj.github.io/jit/assets/alpine-painter/
- Standalone Canvas2D painting with seeded pigment dabs, mountains, meadow, stream, cottage and wildflowers. Repaint regenerates brushwork; fixed composition, no raster textures or dependencies.
- Preserved chat painting algorithm with standalone responsive wrapper. Browser runtime not independently verified.


## Specimen 059 — The Pale · A winter apparition (2026-11-26)

- Source: [`the-pale/index.html`](./the-pale/index.html)
- Live URL: https://bonoj.github.io/jit/assets/the-pale/
- Autonomous Canvas2D living painting: seeded winter forest, gust-driven tree sway, blowing snow, wandering figure with fading tracks, four articulated skeletal apparitions with cyclic approach and retreat, layered fog and foreground water.
- Preserved chat animation with responsive standalone wrapper and pause/resume. Prescribed motion, looping wanderer, no physical wind solver or external dependencies. Browser runtime not independently verified.


## Specimen 060 — INSTAGIB · Autonomous arena (2026-11-26)

- Source: [`instagib/index.html`](./instagib/index.html)
- Live URL: https://bonoj.github.io/jit/assets/instagib/
- Standalone WebGL 3D zero-input arena with autonomous camera, geometric targets, fragmentation, twelve fictional energy emitter configurations and automatic swaps every three frags.
- Chat algorithm preserved with full-height portrait wrapper and minimum resize dimension guard. JavaScript syntax checked; browser runtime not independently verified.


## Specimen 061 — Pigment Fields (2026-11-27)

- [Experiment index](./pigment-fields/) · [Experiment 01](./pigment-fields/experiment-01.html)
- WebGL2 ray-marched animated spheres, noise-disrupted edges, object-local pigment and smooth SDF union. Preserve separate numbered experiments. Standalone runtime not independently verified.


## Specimen 062 — Stratum · E01 (2026-12-28)

- Source: [`stratum/index.html`](./stratum/index.html)
- Live: https://bonoj.github.io/jit/assets/stratum/?v=1e35b6e
- Standalone Canvas2D projection of seeded 3D industrial assemblies, trusses, conduits, debris, rover and surveyor; age, burial, detail, restore, evolve, reseed and orbit controls. Added mobile pinch zoom and responsive wrapper to the chat toy.
- Probabilistic failure and prescribed burial, not structural mechanics or sediment transport; random sequence can change with age/detail. JavaScript syntax checked; deployed browser runtime not independently verified.

### Experiment 02 — Three.js realization

- [E02](./stratum/experiment-02.html?v=8c69c85) · [E01](./stratum/index.html)
- Preserves E01 face generation; batches triangulated faces and outline segments, depth-tested WebGL, cached directional shadow map, perspective/orthographic toggle, ink toggle, orbit and pinch. Three.js r160 CDN. E01 remains independently accessible. Syntax checked; browser/GPU and Pages not independently verified.

### Woodland common — companion scene (2026-12-28)

- [Woodland](./stratum/woodland.html?v=c56dfa7) · [Industrial E02](./stratum/experiment-02.html)
- Shared Three.js projection approach; eight inward-facing timber/plaster houses, radial paths, coursed masonry well, gardens and branching woodland. Seeded layout, not settlement or tree-growth simulation. Syntax checked; live visual acceptance pending.

### Amethyst Citadel — alpine companion (2026-12-28)

- [Citadel](./stratum/citadel.html?v=a6f2868)
- Snowy purple mountain, nine asymmetric towers, seventeen levitating habitats, crystal cores and links. Seeded age thresholds shorten towers, sever links, disable habitats and ground some platforms. Prescribed historical projection, not magitech physics. Syntax checked; live browser unverified.

### Tidemarrow — tidal companion (2026-12-28)

- [Tidemarrow](./stratum/tidemarrow.html?v=cd4c868)
- Leviathan skeleton supporting hanging dwellings, spine walkways and tidal reed gardens. Seeded rib failure, submerged houses, rising water and lost gardens. Prescribed aging, not coupled ecology or mechanics. Syntax checked; live runtime unverified.

### The Sunken Sun — crater companion (2026-12-28)

- [Sunken Sun](./stratum/sunken-sun.html?v=839aca0)
- Basalt crater, eleven rim towers and segmented solar petals focusing on a ceramic furnace, bridges and kiln terraces. Seeded aging collapses towers and petals. No optical or thermal solver. Syntax checked; live runtime unverified.

### Stratum field notes

[Atlas and field notes](./stratum/ATLAS.md) — shared proposition, scene-specific concepts and prospective systems. Each scene also contains expandable field notes.

## Cloudloom (062F)

[Scene](./stratum/cloudloom.html?v=d5c4b6e)

Cloud-harvesting towers suspend condensation sails above a dry ravine. Water is the reason for every connection. Failure tears sails and dries reservoirs.

Seeded deterioration; causal systems prospective. Syntax checked; live rendering unverified.

## Rootvault (062G)

[Scene](./stratum/rootvault.html?v=0b25d4f)

A subterranean archive inhabits exposed roots of a colossal tree. Ceramic tablets occupy galleries, and fungal colonies reclaim the structure. Memory has a material substrate.

Seeded deterioration; causal systems prospective. Syntax checked; live rendering unverified.

## Glasswake (062H)

[Scene](./stratum/glasswake.html?v=1b11fa9)

A desert railway follows the migrating shadow of a mobile sunshade. Settlements cluster around its track and glass reservoirs. Failure fragments the route and leaves archaeological strata.

Seeded deterioration; causal systems prospective. Syntax checked; live rendering unverified.

## Bellreef

[Scene](./stratum/bellreef.html?v=5d74541)

A drowned city communicates through immense bronze bells suspended above a reef. Each bell is a civic meeting place; the network is a language made of architecture. As towers sink, the city's vocabulary disappears.

Seeded aging; live rendering unverified.

## Inversion

[Scene](./stratum/inversion.html?v=85cfae9)

A mining civilization hangs beneath a natural stone arch. Ore moves upward while dwellings descend into the void. Gravity is the organizing constraint; when hoists fail, the city accumulates at the bottom.

Seeded aging; live rendering unverified.

## Seedfleet

[Scene](./stratum/seedfleet.html?v=116a413)

A nomadic agricultural civilization travels on the backs of enormous segmented seed pods. Each pod carries a garden, a household and a seed reserve. Settlement is a phase of a reproductive cycle; abandoned shells become soil for the next generation.

Seeded aging; live rendering unverified.
