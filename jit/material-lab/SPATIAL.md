# Spatial material architecture — M15c

Human rejected periodic corrosion on portal and requires arbitrary geometry at arbitrary scales. Preserve M15b as rejected comparison; M15 remains open.

## Contracts
- Geometry adapter supplies stable surface identity, metric coordinates, orientation, area, adjacency, boundary and occlusion queries. No assumptions of rectangular topology or a single UV chart.
- Substance/fabrication definitions are reusable; each physical surface owns independent persistent history.
- Continuous seeded material-local microstructure in physical units, independent of UV resolution. Handle directional fabrication via local frames.
- Finite nonperiodic mesoscopic state on surface charts or mesh patches, with explicit cross-chart adjacency and conservative transfers; no wrap across unrelated boundaries.
- Environmental forcing and gravity in world coordinates, transformed into surface frames. Geometry changes require explicit state transfer, not silent reset.
- Spatial discretization and rendering LOD selected by physical feature size, error and resource budget. Sparse/tiled storage may partition unique state, never repeat history. Arbitrary scale is a design contract, not unlimited resolution or memory.
- Retain reaction laws and PBR semantics; separate appearance sampling from simulation resolution.

## Advancement
M15c.1: metric finite plate vs periodic baseline; identical forcing, matched lighting, unique seeded corrosion, reset/replay.
M15c.2: curved and joined surfaces, chart seams and adjacency; test no artificial wrap, conservative transport, coordinate invariance.
M15c.3: scale sweep (bolt, beam, large hull patch), adaptive resolution and bounded cost; test physical feature size and convergence.
M15c.4: geometry-driven wetting/runoff, independent histories; return to portal only after controlled visual acceptance.
M15 remains staged until actual browser and human acceptance. No decorative images or unrelated scope.

## Visual correction: multiscale tiled appearance
Human comparison of M03/M04/M05 spheres against M15c.1 plates rejects stretched low-resolution appearance, even when corrosion history is unique. Preserve unique coarse state and explicit topology; do not stretch it into the final appearance. Restore high-resolution local fabrication and pitting response, using metric-scale stochastic texture synthesis (overlapping decorrelated patches or continuous seeded detail, with consistent sampling of correlated PBR channels). Local pit population, depth, oxide and roughness must respond to state, not merely overlay noise. Separate simulation cells from appearance texels. Use mip/footprint filtering and bounded resident detail. Compare against M04 pitting under matched lighting at near and far views, and test seam continuity and repetition. First validate on plates and curved specimen before generic mesh expansion. Existing microdetail prototype alone is insufficient; screenshot shows M15c.1, not proof of M15c.1b GPU acceptance.

## Integrated acceptance scene
Last Canopy is the primary visual proving ground, with iron, copper and exact Strand basalt, oak and ice sources. Free navigation and adjustable viewing distance required. Isolated witnesses remain regression fixtures. Original worlds unchanged.
