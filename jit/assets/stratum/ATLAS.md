# Stratum — atlas and field notes

2026-12-28 · Specimen 062 and companions

## Shared proposition

Graphics are a legible projection of interesting systems. Barebones but elegant in its simplicity is sufficient to begin inhabiting a world with systems. The visual language should recede into the background. Industrial and woodland need not be separate technological universes: they can express the same machinery at different scales and stages of civilization. This is a convergence of Strand, Patina, Mythogenesis and Evermore.

The age slider should eventually become a historical scrubber rather than a deterioration parameter. Present scenes use seeded prescribed geometry and decay, not coupled physical, economic or historical simulation. The notes below preserve conversation language with light editorial consolidation; proposed causal extensions are not claims of implementation.

## Stratum — Industrial archaeology

[Scene](./index.html)

Interpret images as manifestations of systems, not compositions of objects. Hierarchical complexity, relational geometry, historical superposition and partial revelation. We don't want this particular ruin; we want a universe capable of producing ruins this interesting without anyone having to design them individually. E01 is a Canvas projection of seeded geometry, not a structural solver.

## Industrial — E02

[Scene](./experiment-02.html)

Same world. Better aperture into it. Monumental infrastructure, layered conduits, fallen trusses and partially buried machinery. Preserve the illustrative aesthetic while replacing the projection with depth-tested Three.js. Graphics are a legible projection of interesting systems, not the objective.

## Woodland Common

[Scene](./woodland.html)

The interesting question is no longer how to draw a village, but what causes a village to exist, flourish, change and disappear. Eight inward-facing households surround a common well. Hydrology replenishes groundwater; ecology governs competition and decomposition; material economy supports construction and maintenance; inhabitation creates paths, gardens and exchange; history leaves evidence of drought, abandonment, migration and reconstruction. Eventually the age slider becomes a historical scrubber rather than a deterioration parameter. These systems are prospective, not implemented.

## Amethyst Citadel

[Scene](./citadel.html)

Snowy purple mountain, asymmetric crystal towers and floating habitats. Magitech connects the settlement through crystalline levitation cores, suspended conduits and elevated bridges. At its height the network sustains aerial habitation; decline severs links and disables cores; ruin grounds habitats and leaves shattered spires. Amethyst, silver, lavender and glacial white. The causal opportunity is a dependency network in which energy, maintenance and habitation determine what remains aloft.

## The Tidemarrow

[Scene](./tidemarrow.html)

A civilization inhabits the skeleton of an immense, beached leviathan. Its vertebrae support a communal thoroughfare. Houses hang from its ribs. Bronze baskets cultivate tidal gardens in the surrounding shallows. Its open jaws form the entrance to the settlement. Biology has become architecture, and architecture is becoming geology. Three different systems inhabiting the same matter across time. Ivory, oxidized bronze, sea green and muted turquoise.

## The Sunken Sun

[Scene](./sunken-sun.html)

An entire civilization built around the cultivation of heat. Eleven observatories occupy the rim of a volcanic crater. Monumental mechanical petals extend inward, gathering sunlight into a communal ceramic furnace. Kilns and thermal conduits populate the slopes below. The entire city is an appliance. Its architecture is inseparable from its economy. As infrastructure deteriorates, petals descend into the crater, burying the furnace beneath the machinery that once sustained it. Basalt, burnished gold, terracotta, porcelain and pale green glass.

## Cloudloom (062F)

[Scene](./cloudloom.html?v=d5c4b6e)

Cloud-harvesting towers suspend condensation sails above a dry ravine. Water is the reason for every connection. Failure tears sails and dries reservoirs.

Seeded deterioration; causal systems prospective. Syntax checked; live rendering unverified.

## Rootvault (062G)

[Scene](./rootvault.html?v=0b25d4f)

A subterranean archive inhabits exposed roots of a colossal tree. Ceramic tablets occupy galleries, and fungal colonies reclaim the structure. Memory has a material substrate.

Seeded deterioration; causal systems prospective. Syntax checked; live rendering unverified.

## Glasswake (062H)

[Scene](./glasswake.html?v=1b11fa9)

A desert railway follows the migrating shadow of a mobile sunshade. Settlements cluster around its track and glass reservoirs. Failure fragments the route and leaves archaeological strata.

Seeded deterioration; causal systems prospective. Syntax checked; live rendering unverified.

## Bellreef

[Scene](./bellreef.html?v=5d74541)

A drowned city communicates through immense bronze bells suspended above a reef. Each bell is a civic meeting place; the network is a language made of architecture. As towers sink, the city's vocabulary disappears.

Seeded aging; live rendering unverified.

## Inversion

[Scene](./inversion.html?v=85cfae9)

A mining civilization hangs beneath a natural stone arch. Ore moves upward while dwellings descend into the void. Gravity is the organizing constraint; when hoists fail, the city accumulates at the bottom.

Seeded aging; live rendering unverified.

## Seedfleet

[Scene](./seedfleet.html?v=116a413)

A nomadic agricultural civilization travels on the backs of enormous segmented seed pods. Each pod carries a garden, a household and a seed reserve. Settlement is a phase of a reproductive cycle; abandoned shells become soil for the next generation.

Seeded aging; live rendering unverified.

## Shared rendering advancement

[Illustrative rendering exploration](./ILLUSTRATIVE-RENDERING.md) — six composable tracks, baseline fixtures, reference recovery, visual and mobile acceptance, integration across all worlds.

[Executable rendering laboratory](./render-lab.html?v=f591577) — initial five profiles, eleven worlds, moving light and capture.

## Atlas World — 2026-12-28

[Shared world](./world.html?v=4e4ae36) · source 4e4ae36170febdb435e21a802fec3db278779b72. Eleven existing builders placed into a provisional common geography, fifteen authored corridors, shared age control, region focus and original ink. Mountain north: Rootvault, Citadel, Cloudloom; interior: Wellwood, Stratum, Seedfleet, Inversion, Glasswake, Sunken Sun; southern coast: Tidemarrow and Bellreef. Geography and corridors are hypotheses, not generated history or simulated transport. Region focus changes detail budget; terrain seams and browser performance unverified. Next: inspect actual world, reconcile terrain boundaries, establish shared hydrology, resources, movement and historical dependencies. Preserve independent region pages.

## Continuous World — 2026-12-28

[World 02](./world-02.html?v=51ee086), source 51ee08601006ff6a5f043e98524e37e43b024cd3. One 124×124-cell indexed terrain with smooth blended regional elevation functions, no private terrain prefixes, one southern sea plane. Eleven region batches compile six ages (0/20/40/60/80/100) once at startup, deduplicate identical faces within each region, retain position/color/normal/edge attributes, swap precomputed index attributes on stage changes. No generator invocation on orbit or age change. Initial preparation yields between regions; CPU and memory costs remain, first-use index GPU upload possible. All 66 region-stage builds executed, finite positions; syntax passed. No browser or mobile timing evidence. Existing builders still contain age-conditioned RNG and no persistent entity IDs; this is a transitional cached historical projection, not in-place causal evolution. Fixed industrial burial, common lighting, no dynamic terrain, roads omitted in this reconstruction pending grounding, shared sea level needs visual reconciliation. Next: visual acceptance, profile startup/memory/age switch, stable component identities and local mutations, restore grounded routes and common hydrology. Original world preserved.

## World 03 — layered terrain

[World 03](./world-03.html?v=94017c3), commit 94017c3068d47314667b0e33b8c6d10d844f767a. Replaces global periodic height and color modulation with seeded interpolated 2D value-noise fields, three octaves, domain warp, ridged elevation, moisture and irregular coastal bias. Smooth radial regional blends retain local builder elevation compatibility; original local analytic hills still present, not a fully unified placement system. Shared sea plane covers terrain extent at -3. All 15,625 terrain samples finite, range -21.34 to 18.92. Syntax passed; visual/mobile acceptance outstanding. No hydrological solver, erosion or Strand code recovery in this turn. Resident stage geometry unchanged. Next inspect seams, coast and terrain/architecture grounding, then derive drainage and biome state from shared maps.

## World 04 — drainage

[World 04](./world-04.html?v=c89a533), commit c89a53335854901ae998178bcbf1fcb4e875220f. Priority-flood routing on shared 125×125 terrain vertices, eight-neighbor parent tree, moisture-weighted runoff accumulated in reverse visitation order, depression spill elevations, clipped lake triangles, flow-width river strips and riparian tint. All 15,625 vertices visited; runoff 7704.16266632705, outlet 7704.1626663270445, residual 5.46e-12; 502 land cells above river threshold, 1071 depression cells. Boundary and all below-sea vertices treated as outlets, not verified ocean connectivity. Static potential drainage, not time-dependent water volume, erosion or channel hydraulics. River strips may intersect terrain or structures, lake clipping approximate at mixed spill boundaries; actual pixels and mobile timing unverified. Terrain/water generated once; age index switching unchanged. Next inspect visuals, reconcile shoreline and basin connectivity, ground river channels, then connect water availability to settlement and vegetation.

## Direction — Arbitraria (migration deferred)

Human approved future migration of Stratum machinery to a new repository, Arbitraria, but explicitly not yet. Land-first causal order: geology, hydrology, climate, ecology, inhabitation, civilization, history. Existing regions are architectural possibilities, not predetermined destinations. Preserve all specimens and rejected experiments. World 04 drainage projection rejected (blue tape rivers, excessive lakes); suspend drainage execution, river/lake rendering and riparian tint while retaining source and common sea. Continue visual experiments here in Stratum before migration. No new repository or migration authorized now. Syntax checked; browser verification pending.

[Arbitraria founding record](./ARBITRARIA.md) — detailed causal argument, architectural library, rejected experiments, performance and terrain lessons, migration boundary and recovery frontier. Read before any future migration.

## Atmospheric visual laboratory

[Weather Lab](./weather-lab.html?v=2bee37f), source 2bee37f7a1672df653d61561a25ca23666c110cd. Six selectable modes, seeded drifting canvas-textured cloud sprites, resident rain line and snow point buffers, localized world-space ray-integrated fog on architecture and ink, sky/light response, independent pauseable weather clock. Mixed mode places rain/snow/fog in different regions; single modes center precipitation/fog on selected region. Not climate simulation, no deposition or runoff, no cloud shadows; sprites and particle rendering are provisional. Hydrology suspended and historical stages unchanged. JavaScript syntax passed; shader compilation, actual pixels and mobile performance not verified. Next judge cloud silhouette, fog depth, precipitation density and scale coherence on device.

### Atmospheric extension — fire, smoke, darkness

Human accepted clouds, rain, snow and fog as adequate foundations, especially localized fog. [Extended laboratory](./weather-lab.html?v=1d8c77d), commit 1d8c77d0fd4769ef96ff31956fd67526877ced72. Adds selected-region fire with animated triangular flames and flickering point light, drifting smoke sprites, and unnatural darkness combining low dark sprites with localized optical attenuation on architecture and ink. Independent weather clock; no combustion, damage, spread, fuel or canonical magical mechanism. Syntax passed; actual shader and mobile rendering pending human witness.

### Light shafts

Human accepted smoke and darkness, fire needs work. [Godray and piercing modes](./weather-lab.html?v=09e84cf), commit 09e84cf363fdf1b29093d622551eb2b70b462228. Additive tapered shaft meshes with edge/end fades; primary shaft reduces local fog optical depth along its axis and tints surfaces within its footprint. Darkness sprites themselves are not volumetrically relit; secondary shafts are visual only. No actual occluder-derived scattering or shadow maps. JS syntax verified, GLSL/browser and human acceptance pending.

[Atmospheric and dynamic phenomena program](./PHENOMENA.md) — all fifteen proposed visual investigations, existing atmospheric acceptance and nightfall-first continuation. Migration deferred.

### Nightfall and lightning — first witness

[Interactive witness](./weather-lab.html?v=8d5d404), commit 8d5d404fd809e088addc43ba4e24aa75191f3dce. Continuous night slider independent of weather, indigo ambient palette, moon-colored directional light, amber facade markers sampled deterministically from near-vertical stage geometry with cached stage indices, intermittent global lightning illumination. No semantic windows, occupancy, local lantern illumination or lightning bolt geometry yet; facade markers may occur on nonhabitable structures. Skip precipitation updates in nonprecipitating modes. JS syntax passed; actual rendering and mobile performance pending. Next visual acceptance, then eclipse/aurora/dust and matter-motion tracks; retain composability.

### Eclipse, aurora and dust front

[Witness](./weather-lab.html?v=5f66c09) commit 5f66c09b6afed372818db8040ebc29c0adf5ed2d. Independent eclipse and aurora toggles; moving world-space eclipse shadow plus focus-dependent ambient attenuation; three animated additive folded auroral curtains; moving dust front with sprite wall and integrated optical attenuation. Night-aware fog coloration. All pause with weather clock. Stylized approximations, no celestial orbital geometry, charged particle physics or dust transport/deposition. JS syntax checked, browser/GLSL and human acceptance pending. Next: waterfalls, ocean waves, lava.

### Moving matter — first witnesses

[Witness](./weather-lab.html?v=0dc9d14) commit 0dc9d14365058b8209a5b9a715f094d1f3142687. Waterfall mode searches nearby terrain for greatest sampled downhill relief, animates white surface strokes and terminal spray. Coastal waves use southern sea/land crossings and moving foam strokes clipped against terrain. Lava uses downhill path, incandescent/crust shader and local light. Cached paths per focus; resident buffers; night and celestial controls remain independent. Waterfall is a surface cascade rather than free-falling water; no flow conservation, ocean displacement, thermal transport or solidification. Hydrology remains suspended. JS syntax verified, runtime/visual acceptance pending. Next: avalanches and swarms.

### Avalanche and swarm

[Witness](./weather-lab.html?v=c06fd0f) commit c06fd0f4cdceb66c6a124b8e860073e61c2e3b01. Avalanche uses 240 instanced tumbling fragments on cached terrain descent with widening lateral spread, accelerating path parameter and powder sprites. Swarm uses 96 persistent agents with simultaneous local separation, alignment and cohesion forces, moving attractor and terrain clearance; batched flapping silhouettes. Avalanche is prescribed motion, not granular mechanics; swarm has no collision with architecture or ecological behavior. Both pause with weather. JS syntax verified, browser and human acceptance pending. Next: spatial distortion, gravity anomalies, luminous organisms, reality fractures, petrification.

### Unnatural phenomena — first pass complete

[Witness](./weather-lab.html?v=e1ac8b4) commit e1ac8b4e49b6e44bb9f9b7875d452df8313f2ba7. Local vertex distortion shared by terrain, architecture and ink; 90 ascending orbiting debris instances; 120 pulsing terrain-grounded luminous points with local light; jagged animated fissure displaying a procedural alien horizon; expanding desaturation front with pale rim. All fifteen program concepts now have first-pass witnesses. These are optical/kinematic specimens, not physical gravity, biological agents, actual portals or persistent material conversion. Petrification loops and does not arrest world history. JS syntax checked; GLSL/browser/human acceptance outstanding. Next frontier: visual audit and refinement, especially fire, waterfall and cross-effect interaction; no migration.

### Human visual acceptance — 2026-12-28

Unnatural phenomena batch e1ac8b4: “That batch was full of winners. Especially petrification front. Seriously awesome, especially coming right out of the well in wellwood :).” Preserve Wellwood + petrification as a reference specimen. The apparent source in the well gives a mundane structure narrative significance through spatial coincidence; no causal source or mythology is yet simulated. Future inquiry: persistent transformation, propagation through entities and materials, discoverable origin, aftermath and counterforces. These are proposed directions, not authorized canonical events.
