# Stratum — illustrative rendering exploration

2026-12-28 · Proposed advancement program

## Purpose

Elevate simple geometry without authoring more geometry or replacing world systems with visual effects. Inked edges already make structure legible. Add information about orientation, contact, material, illumination and distance. Preserve every existing scene and its field notes. The renderer is an interchangeable observation instrument, not world authority.

## Baseline and experimental contract

Recover E01 and E02 and inspect the actual shared code in each companion before extraction. Record current camera, seed, age, detail, projection, palette, geometry counts and render settings. Capture identical views at age 0, 50 and 100, including close contact, distant silhouette, dense overlap and exposed terrain. Use Industrial, Woodland, Citadel, Tidemarrow, Sunken Sun, Cloudloom, Rootvault, Glasswake, Bellreef, Inversion and Seedfleet as the regression corpus. Select three contrasting scenes for rapid iteration; run the full corpus at integration gates. Preserve original links and create a separate lab aperture with baseline toggle, refresh/build identity, independent layer switches, presets, camera lock, light orbit and screenshot capture. No geometry changes to improve a rendering comparison. Keep world RNG and rendering RNG separate. Use actual executing source fingerprint, not merely latest commit.

## Exploration tracks

| Track | Candidates | Evidence and failure criteria |
|---|---|---|
| Ink | Current all-face edges; adjacency-derived boundary/crease edges; view-dependent silhouettes; depth/normal screen-space outlines; variable width and distance attenuation | Compare triangulation clutter, hidden edges, coplanar seams, silhouette continuity, thin branches and subpixel flicker. Preserve semantic edges where useful. |
| Tone | Lambert baseline; two to five soft lighting bands; warm/cool shadow ramps; hemispheric fill; restrained rim light | Moving sun, shaded faces remain readable, no band flicker or crushed palette. Preserve material distinctions. |
| Contact | Baked vertex proximity; local geometry contact approximation; SSAO; GTAO or equivalent if supported by pinned Three version | Foundations, joints, nested structures, narrow gaps. Avoid halos, distant darkening, self-occlusion artifacts and excessive pass cost. |
| Engraving | Surface-anchored parallel hatching; crosshatching by tone; tangent-aligned marks; triplanar projection; tonal art maps; stippling with stable seeded distribution | Rotate camera and light separately. Marks remain attached to surfaces; density transitions avoid popping, moire and swimming. Distinguish contact stipple from general shading. |
| Pigment | Low-amplitude world/object-space granulation; multiscale paper grain; color wash; curvature-conditioned wear; cavity dirt | Avoid generic noise, repeating blotches, arbitrary material wear and screen-space grain masquerading as material. Paper grain may intentionally be screen-space, clearly distinguished from pigment. |
| Atmosphere | Depth-dependent ink opacity/width, chroma and contrast attenuation; colored fog; foreground/background hierarchy | Distant mountains and fine architecture remain readable; no hard fog boundaries or inconsistent edge/face depth. |

### Reference recovery

The [reference recovery register](./RENDERING-REFERENCES.md) is a required input to advancement, with exact source leads, recovery receipts and reuse classifications. Advance source recovery alongside executable comparisons.

Investigate the previously discussed Graphite Sketch Shader, Blender-to-Three.js Sketch Shaders, real-time hatching / tonal art maps, illustrative ambient occlusion and procedural engraving/pigment approaches. Treat prior links as leads, not verified dependencies. Recover actual source, license, version, shader inputs, performance assumptions and example outputs before adoption. Prefer exact reuse when compatible, adaptation with attribution otherwise, or independently implemented principles when source is unsuitable. Do not introduce paid APIs or a mandatory offline pipeline. Check pinned Three.js r160 compatibility; do not silently upgrade the renderer.

## Implementation architecture

Extract common geometry-to-render adapter only after comparing companion differences. Keep faces, material tags, semantic IDs, age and seed unchanged. Define a render profile with versioned parameters and explicit coordinate spaces (object/world/view/screen). Retain flat-color baseline and original ink mode. Prototype cheap geometry/material effects before optional full-screen passes. Use depth/normal buffers only when justified; share them between compatible effects. Cache static geometry and shadow work; invalidate on actual world/light/camera changes. Dispose replaced buffers, textures and render targets. Support perspective and orthographic cameras, touch orbit/pinch and resize. Use stable per-surface coordinates and seeded noise; no frame-dependent random marks. Provide graceful fallback for unsupported WebGL features.

## Advancement program

1. **Recovery and baseline:** inspect sources, recover reference implementations and licenses, establish repeatable fixtures, capture baseline and profile mobile/desktop cost. Persist evidence and a runnable comparison lab.
2. **Ink and tone:** compare edge extraction and silhouette strategies, lighting bands and shadow palettes. Deliver working toggles and paired captures, not isolated shader snippets.
3. **Contact and engraving:** compare cheap contact approximation with screen-space alternative; implement anchored hatch and stipple families. Exercise moving light and camera, including grazing angles and distance transitions.
4. **Pigment and atmosphere:** compare surface granulation, paper grain, edge wear and depth attenuation. Explicitly separate optical style from actual material-history state.
5. **Composition:** explore architectural watercolor (ink + wash + contact + atmospheric fade), copperplate (ink + hatch + stipple), illustrated science fiction (selective ink + colored tone + edge accents), graphite archaeology (soft ink + tonal marks + contact). These are starting profiles, not predetermined winners. Compare layer interactions and remove redundant effects.
6. **Integration:** test all worlds at three ages, both projections, mobile portrait and landscape, moving light and camera. Promote only independently accepted layers into shared renderer; preserve per-scene baseline and reversible profiles. Document reusable interface and provenance.

Tracks may advance together when dependencies allow; each continuation should deliver a substantial executable comparison across available tracks, not one administrative step. Stop for genuine blockers or human aesthetic judgment, not arbitrary quotas. Persist the frontier, evidence and next actionable work each turn.

## Acceptance and measurement

- Geometry/state invariance: compare seed, age, face/vertex counts and geometry digest across profiles; renderer must not mutate history.
- Visual: inspect actual paired pixels, close/far, moving camera/light, all ages. Human taste is independent of technical success. No claim of visual improvement from syntax or CI alone.
- Temporal: record orbit and light sweeps; inspect crawling marks, shimmer, discontinuities, depth halos and resize behavior.
- Performance: measure baseline and incremental CPU/GPU frame cost, draw calls, render-target memory, rebuild time and sustained interaction on representative mobile hardware. Initial target 30 fps while orbiting (33 ms frame budget), 60 where feasible; provisional until measured. No idle continuous rendering requirement. Degrade optional passes or resolution before sacrificing controls.
- Robustness: verify missing CDN/unsupported extension handling, repeated age rebuilds, profile switches, disposal and no stale build links.
- Evidence: timestamp, source/build identity, scene/seed/age/camera/light/profile, screenshots or short capture, measured cost, verdict, limitations, rejected alternatives and next step.

## Frontier

Planning only. No rendering changes or visual acceptance yet. First executable advancement: source and reference recovery plus baseline lab and initial ink/tone comparisons, with actual capture evidence where available.

## Advancement 01 — executable comparison

2026-12-28. [Lab](./render-lab.html?v=f591577), source commit f5915773c6ed8fbeca3a877aa881cbe0233a873e. All eleven scene builders embedded as static snapshots, original pages unchanged. Baseline, EdgesGeometry crease 25 degrees, MeshToonMaterial four-band gradient, world-position sine hatch modulated by lighting, low-amplitude spatial pigment and fog. Profile switches do not rebuild geometry. Light step and screenshot control; CPU submission metric not GPU timing. Ten companion builders executed at ages 0/50/100 with finite vertices in all 30 cases; syntax passed. No browser pixels, shader compilation or mobile timings verified. Baseline uses common industrial lighting/camera rather than exact companion palette; snapshot drift possible. Reference recovery remains outstanding; no external code beyond existing Three.js adopted. Next: recover sources, browser shader verification, per-world baseline settings, independent layer toggles, contact and stipple experiments, evidence captures. Do not promote yet.
