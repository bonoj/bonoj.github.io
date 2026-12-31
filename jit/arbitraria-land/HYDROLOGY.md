# LND04 — conserved local surface water

The actual A007 dryer alternative 8bd31d91 is the sole world experiment. Compare the identical recorded depth field over original ground, the three-node LND03 balanced edit, and the route-datum variant. Neither terrain variant is a canonical installation. The previously rejected raised support proposal creates no earthwork or drainage; it is not asserted to exist in the world.

## Numerical contract

Adapt the earlier [Arbitraria surface flow](../arbitraria/hydrology.mjs) semantics (simultaneous head-driven cardinal flux, donor limiting and explicit outflow) from unit cells to the existing 4m source lattice, and retain the [Strand-local renderer](STRAND-LOCAL.md). No new renderer, water authoring, terrain generation, or static decorative liquid.

Each active source node has a 16m² control volume and head = actual ground + stored water depth. Each undirected internal face is visited once; downhill flux uses a Manning-like illustrative face relation, capped by pairwise head equilibrium and a simultaneous 25%-of-donor-storage limiter. Fixed 1-second numerical samples; storm is a declared pulse of 120mm over 120 model seconds, **not a calibrated rain event**. Dry is no input. Sealed has no flux over the control-volume domain edge; open admits outflow only down a positive head gradient to the original adjacent node's frozen head, as a declared accounting sink. The receiving exterior is not simulated; no upstream/infiltration/groundwater/sediment is fabricated. Export face ledger retained. No automatic paid drainage when suitability remains blocked.

Original study rectangle (28 × 32m) integrates the prior field to 30.70693410724477m³. Its boundary nodes have fractional bilinear integral weights *within that rectangle* but their full basis influences the neighbouring half-cell and beyond. The active nodal volumes therefore use full areas over the expanded 32 × 36m control domain, with a one-cell influence collar for the exact piecewise-bilinear geometry integral: initial full nodal volume + rain − outflow = final nodal volume, independently also exact change of the collar integral. Rectangle storage is reported separately; it is not silently equated to full-domain storage. All source samples outside the active indices remain immutable. Local receiving/export implications are explicit; no watershed claim.

## Rendering / authority

The native local-host seam verifies unchanged base terrain, accounted height/depth deltas, nonnegative depth and conservation, and retains world, ground and water geometry. Dirty source bounds plus Strand halo update native palette/wetness, normals and existing water clipping. Native threshold distinguishes shallow ground moisture from actual clipped water surfaces; no extra geometry marking up the scene. Only the existing water buffer can reassemble when clipped topology changes. Original view restores exact source buffers and original world profile. Geometry and storage are independent of visual controls. Site results use the actual native support proposal and sampled access/footprint depth; no fabricated bearing capacity, work or admission. No private execution or canonical changes.

Native and browser qualification compare recorded original, both terrain variants and boundary/forcing controls; browser regression uses actual frozen world, retained objects and exact original restoration. See repository evidence/chronicle for measurements and limits.

## Actual native result

1,452 native state observations across original/balanced/route × sealed/open × dry/storm, exact repeat on same engine. Maximum independent residual 2.913e-13m³. Initial nodal storage 39.994785m³; 138.24m³ storm input over 72 active nodes. Full-domain volume and original rectangle are distinct by design.

| Terrain | Boundary | Forcing | Stored m³ | Export m³ | Max depth cm | Footprint cm | Access cm | Admitted |
|---|---|---|---:|---:|---:|---:|---:|---|
| original | sealed | dry | 39.995 | 0.000 | 48.55 | 0.22 | 0.22 | no |
| original | sealed | storm | 178.235 | 0.000 | 96.59 | 4.10 | 3.67 | no |
| original | open | dry | 1.965 | 38.030 | 0.66 | 0.22 | 0.22 | no |
| original | open | storm | 25.008 | 153.227 | 4.25 | 2.87 | 2.83 | no |
| balanced | sealed | dry | 39.995 | 0.000 | 48.43 | 1.11 | 1.07 | no |
| balanced | sealed | storm | 178.235 | 0.000 | 97.47 | 7.47 | 7.22 | no |
| balanced | open | dry | 2.196 | 37.799 | 1.13 | 1.11 | 1.07 | no |
| balanced | open | storm | 25.823 | 152.412 | 7.59 | 7.47 | 7.21 | no |
| route | sealed | dry | 39.995 | 0.000 | 48.39 | 1.17 | 1.12 | no |
| route | sealed | storm | 178.235 | 0.000 | 96.93 | 7.81 | 7.54 | no |
| route | open | dry | 2.219 | 37.776 | 1.19 | 1.17 | 1.12 | no |
| route | open | storm | 25.894 | 152.340 | 7.92 | 7.80 | 7.53 | no |

Under open/storm, balanced cut/fill raises sampled footprint depth from 2.87cm to 7.47cm and approach from 2.83cm to 7.21cm. Route datum is worse still. Bare ground drainage reduces wetness under no rain but cannot resolve geometry/unknown substrate. No variant qualifies; paid drainage is deferred rather than prescribing an artificial outlet into an unmodeled receiving landscape. The sealed border intentionally accumulates water at low ground; it is a bounded comparative control, not an authored lake or catchment prediction.
