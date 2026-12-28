# Stratum — atmospheric and dynamic visual exploration program

## Purpose and boundary

Explore phenomena that alter the character of the world without requiring more elaborate architecture. Retain the minimalist ink-and-paper language and the resident geometry. These are visual experiments in Stratum before the explicitly deferred Arbitraria migration, not claims of physical or historical simulation. Eventually effects should be manifestations of shared world conditions, not independent decorations. Keep independent controls, pause, orbit and scale inspection; preserve prior specimens and record human acceptance separately from source validation.

## Track A — Light and atmosphere

- Nightfall: deep indigo terrain, amber windows, isolated pools of habitation.
- Lightning: momentary illumination of an entire civilization through dense fog.
- Eclipses: a moving shadow across the landscape, with an uncanny change in ambient light.
- Auroras: translucent, flowing curtains above the mountains.
- Dust storms: advancing walls of ochre pigment that gradually swallow structures.

## Track B — Matter in motion

- Waterfalls: broken white strokes, mist and turbulent pools.
- Ocean waves: moving ink contours, foam and coastal spray.
- Lava: luminous veins threading through dark terrain.
- Avalanches: cascading masses of snow and debris.
- Swarms: birds, insects or something less recognizable, moving collectively through the landscape.

## Track C — Unnatural phenomena

- Spatial distortion: architecture appearing displaced or refracted through an invisible disturbance.
- Gravity anomalies: dust, stones and debris slowly ascending.
- Luminous organisms: entire forests pulsing faintly at night.
- Reality fractures: narrow fissures through which a different sky or landscape is visible.
- Petrification fronts: a spreading boundary that drains color and arrests movement.

## First advancement — Nightfall

Nightfall provides an entirely different canvas for nearly everything already built: smoke illuminated from beneath, fire in distant settlements, lightning revealing silhouettes, fog around lanterns, and godrays transformed into moonbeams. Darkness makes the presence of inhabitants perceptible through light alone; a civilization can feel inhabited without rendering a single person.

Begin with a reversible day/night lighting and palette control, restrained architectural lights, and composability with existing atmospheric effects. Prefer coherent light sources associated with structures rather than arbitrary glowing points. Evaluate at world overview and local inspection distances, with moving camera and frozen weather. Preserve the original daylight baseline. This is proposed implementation guidance, not completed work.

## Existing atmospheric foundation and acceptance

[Weather laboratory](./weather-lab.html?v=f26774e). Human judged localized fog best and clouds, rain and blizzard adequate foundations to evolve; smoke and unnatural darkness great; fire needs work. Godray must pierce and eliminate darkness like the eye of a hurricane. Latest cleared-eye implementation f26774e displaces sprites outward and removes local optical density inside shaft; syntax passed, visual acceptance pending. Earlier shaft approximation 09e84cf retained in history. No physical combustion, weather simulation, deposition, damage or runoff yet. Hydrology remains suspended.

## Advancement and evidence

Start with nightfall; subsequent order flexible according to observed results and opportunities for composability. Maintain a runnable cache-busted witness, source commit, actual verification boundary, human observations and remaining limitations per advancement. Prefer meaningful combined experiments over isolated cosmetic tweaks. Do not initiate migration or canonical world changes. Link this plan from Atlas and Arbitraria founding record.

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
