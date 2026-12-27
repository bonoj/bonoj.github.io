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
