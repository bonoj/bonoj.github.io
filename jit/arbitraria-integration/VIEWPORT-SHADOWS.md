# L07 — Viewport-aware stable shadow coverage

Human handset acceptance of local improvement, with remaining zoom-out shimmer: fine-soft preferred; keep fine available. The current local map is a fixed 80m light-space square snapped near the camera's ground target; a distance-based blend moves back to the regional 739m map at 120–300m. This is exactly why the center looks better while pullback exposes coarse sampling.

Approximate geometric receiver footprint at the actual home orientation (430×592 viewport, plane y=14.5m, sun 09:30, clip to the 504m world). This is a sizing diagnostic, not an actual rendered qualification or proof of occluder bounds.

[
  {
    "cameraDistance": 30,
    "receiverLightSpaceSpan": [
      51.7,
      35.3
    ],
    "approxVisibleSamplesCoveredBy80m": 100,
    "candidateTierWidth": 80,
    "texel": 0.0390625
  },
  {
    "cameraDistance": 67.3,
    "receiverLightSpaceSpan": [
      114.1,
      78
    ],
    "approxVisibleSamplesCoveredBy80m": 87.2,
    "candidateTierWidth": 160,
    "texel": 0.078125
  },
  {
    "cameraDistance": 120,
    "receiverLightSpaceSpan": [
      191.1,
      130.8
    ],
    "approxVisibleSamplesCoveredBy80m": 60.3,
    "candidateTierWidth": 320,
    "texel": 0.15625
  },
  {
    "cameraDistance": 155,
    "receiverLightSpaceSpan": [
      241.6,
      164.9
    ],
    "approxVisibleSamplesCoveredBy80m": 42.3,
    "candidateTierWidth": 320,
    "texel": 0.15625
  },
  {
    "cameraDistance": 220,
    "receiverLightSpaceSpan": [
      335.5,
      228.4
    ],
    "approxVisibleSamplesCoveredBy80m": 23.5,
    "candidateTierWidth": 640,
    "texel": 0.3125
  },
  {
    "cameraDistance": 300,
    "receiverLightSpaceSpan": [
      447.7,
      306.8
    ],
    "approxVisibleSamplesCoveredBy80m": 13.6,
    "candidateTierWidth": 640,
    "texel": 0.3125
  },
  {
    "cameraDistance": 650,
    "receiverLightSpaceSpan": [
      503.1,
      412.5
    ],
    "approxVisibleSamplesCoveredBy80m": 6.1,
    "candidateTierWidth": 640,
    "texel": 0.3125
  }
]

Fit coverage from actual visible receiver bounds in light space (view frustum intersecting actual terrain/structures, conservative height margin), not camera distance or target radius alone. Use stable quantized coverage tiers with texel snapping/hysteresis, preserving near 80m refinement and finer viewport-wide coverage where visible; avoid continuously scaling projection and reintroducing shimmering. If one fitted map cannot maintain useful screen-space pitch across the whole frustum, use overlapping depth cascades or world/light-space tiles, not a single expanding low-resolution map. Preserve offscreen casters whose light-space rays hit visible receivers, one radiating sun, current fine and fine-soft filters, regional fallback, correct topology, terrain receiver-only, AO and volume semantics. Select coverage by projected footprint/error, not arbitrary 120–300m distance fade. Compare fixed sun camera pulls and slowly moving sun across 9–650m zoom/orbit/pan, actual receiver coverage, temporal edge reversals, no seams/dropout and cost; retain L06 as comparator. No private compute/canonical adoption. Ready for next authorized advancement.

Use actual terrain/structure intersection in implementation; persist exact differential proof before choosing runtime. Existing L05 and L06 remain immutable. The physical light-space depth must include offscreen trees/buildings casting into the viewport. Use world-anchored stable tier transitions, retaining true gradual solar rotation, not discrete sunlight steps. At wide view inspect projected shadow texel footprint in screen pixels; broad regional coverage may be adequate there but cannot be assumed from camera distance alone.

## Implementation and actual viewport geometry

The new viewport-receiver module partitions exact current heightfield vertices into conservative 32m tile AABBs (with water depth and a bounded operational-person envelope), expands the affected tiles using actual physical receiver mesh bounds including instanced meshes, and clips every intersecting box against the camera frustum. Both box edges and frustum edges are clipped, so the receiver intersection includes corners even where neither original solid contributes an inside vertex. The cached clipped receiver samples are reused when only the sun changes; daily water/receiver membership changes and actual camera changes invalidate this metadata, not the world meshes. The native light-space bounds come from the clipped samples, not the ground target, center distance, or arbitrary authoring.

Stable square tiers 80/128/192/256/384/512/640m, 2048/3072/3072/4096/4096/4096/4096 maps; choose coverage from max projected span plus inner-edge safety, snap both axes to integer world-light-space texels. Adjacent tiers overlap continuously in normalized required width (smooth .84→.97 of the smaller tier), completing the handoff before the tier boundary. At the boundary the same next tier already has full weight. Reuse existing map carriers when tier identities match; two native shadow-only carriers are used only in overlap, with no second/third radiating light. The panorama beyond the largest tier still receives the original regional map, rather than dropping shadows. Offscreen casters remain admitted by light-space depth, not camera frustum.

Viewport-soft uses the deterministic L06 soft filter with a screen-derivative footprint guard (spacing remains 2.2 local texels at normal detail; grows only for wider projected receiver pixel footprints, capped at 4.5). Viewport-fine leaves the native PCFSoft kernel. The same overlap weights are used for the solar volume; actual AO/material/topology hooks remain. Regional, fine, and fine-soft modes are retained as exact L06 comparators. An A/B button overlays the scene rather than changing viewport dimensions. No camera input enters scientific state.

## Native and rendered coverage evidence

[Native and actual world qualification](https://github.com/bonoj/bonoj.github.io/actions/runs/52970632092): exact visible native terrain sample points all included in the clipped receiver bounds; tier-weight continuity; cached query across sun changes. Actual L05/L06-derived living region uses 272 receiver tiles and 3642 physical geometry bounds; opening coverage 1.000 versus L06 0.409. Legacy fine-soft comparator pixel-exact at the same actual T, camera and sun. A fixed sun/camera return after pan/zoom yields zero-pixel difference. Actor/caster/world source remain untouched. Pullback receiver coverage (conservative clipped vertices, not literal per-screen-pixel area):

| Camera distance | Light-space span (m) | L06 mean weight | Viewport mean weight | Qualified tier(s) |
|---:|---:|---:|---:|---|
| 9 | 53.9 × 24.2 | 0.937 | 1.000 | 80m/2048 |
| 16 | 67.2 × 30.2 | 0.934 | 1.000 | 128m/3072 |
| 30 | 93.9 × 42.1 | 0.579 | 1.000 | 192m/3072 + 128m/3072 |
| 67 | 159.0 × 73.8 | 0.412 | 1.000 | 256m/4096 |
| 100 | 212.6 × 98.9 | 0.263 | 1.000 | 384m/4096 |
| 120 | 243.6 × 112.9 | 0.161 | 1.000 | 384m/4096 |
| 155 | 297.9 × 137.4 | 0.089 | 1.000 | 512m/4096 + 384m/4096 |
| 180 | 336.6 × 154.9 | 0.040 | 1.000 | 512m/4096 |
| 220 | 398.6 × 182.8 | 0.008 | 1.000 | 512m/4096 + 640m/4096 |
| 260 | 460.7 × 210.8 | 0.000 | 1.000 | 640m/4096 |
| 300 | 494.6 × 238.8 | 0.000 | 1.000 | 640m/4096 |
| 400 | 513.0 × 298.9 | 0.000 | 1.000 | 640m/4096 |
| 650 | 443.4 × 276.7 | 0.000 | 1.000 | 640m/4096 |

The two near-boundary transitions seen in the initial sweep (155 and 220m) now finish at .97 rather than 1.0 of the smaller tier, so a nearly zero-weight extra map is not needlessly maintained at those common pullback views. Native continuity is rechecked in the subsequent edge sweep. This is a coverage/presentation change only; no private compute, writes or canonical adoption.

## Pullback temporal edge measurement

[Actual matched rendered sweep](https://github.com/bonoj/bonoj.github.io/actions/runs/52971287243): comparison is old L06 fine-soft vs viewport-soft. Shadow-off images at each angle isolate real occlusion from sun color/intensity changes. The same fixed native checkpoint, camera and solar angles were used. Slow sweep 0.12 solar minute per sample; accelerated 2.4 solar minutes/sample. The original L06 mode remains pixel-identical.

| Test | Old → viewport reversals | Old → viewport reversal rate | Old → viewport changes >8 | Shadow body area retained |
|---|---:|---:|---:|---:|
| 155-slow | 20953 → 17700 | 0.4858 → 0.4643 | 0.000176 → 0.000191 | 98.03% |
| 155-fast | 4765 → 4359 | 0.1167 → 0.1175 | 0.002624 → 0.000613 | 98.60% |
| 220-slow | 20689 → 16839 | 0.4484 → 0.4363 | 0.000135 → 0.000126 | 96.09% |
| 220-fast | 4514 → 3942 | 0.1143 → 0.1198 | 0.000808 → 0.000343 | 96.89% |

Slow-sun raw reversals are down 15.5% and 18.6% at 155/220, normalized reversal rates only modestly lower. Fast large pixel changes are down 76.7% and 57.5%, although normalized fast reversal rates and some second-difference metrics slightly worsen. Thus coverage/falloff is corrected geometrically; additional temporal shimmer is reduced on some metrics but not eliminated. No claim that this supersedes the dramatic L06 close-up stability gain. Actual viewed receivers now get full refined weight, including at 155 and 220 where the old weight was nearly gone. Larger fitted tiers selected 512m/4096 (12.5cm) at 155 and 640m/4096 (15.625cm) at 220, not 3.9cm everywhere. Fine detail close-up remains in the original fine/fine-soft modes. The larger maps process about 711k–721k triangles instead of L06's ~124k local map at these zooms; direct-only software submit medians slow 53.1→57.1ms and 51.2→62.9ms, not a real device FPS estimate. The user can switch back at any time. If handset shimmer remains visually noticeable, the next meaningful comparison is two overlapping viewport tiles or near/far depth splits with smaller world-texel pitch, not arbitrary extra blur or stepped sun.

## Continuous actual world qualification

[Full rendered world](https://github.com/bonoj/bonoj.github.io/actions/runs/52971385345) exact native/browser state through opening, day88 and day96. Actual moving camera pullback at distance 182.93 showed 100.0% refined weight on 818 clipped receiver vertices vs 3.4% in L06. Adjacent 384m and 512m tier maps blended smoothly with the original regional fallback. Max root speed 1.199884m/activity-second, foot penetration 0, 72/72 paid warehouse components, no terrain rebuild or reference vegetation changes; exact final SHA 3f20c5326464132df500a78d94176762af52331825ae36677712efc853c61448.

## Actual temporal comparison and world proof

[Pullback differential sweep](https://github.com/bonoj/bonoj.github.io/actions/runs/52971287243) at matched old fine-soft and viewport-soft camera/sun/native time. See persisted edge evidence for exact masks and body/contrast metrics. [Full living world](https://github.com/bonoj/bonoj.github.io/actions/runs/52971385345) through day96 exact browser/native SHA 3f20c5326464132df500a78d94176762af52331825ae36677712efc853c61448, 72 paid parts. Actual camera pullback while running verified coverage and unchanged world. Physical handset comparison awaits.
