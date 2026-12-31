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
