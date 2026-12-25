# POM

Surface rendering laboratory. [Play](https://bonoj.github.io/jit/pom/).

Cold boot: read CONJOINER.json, verify manifest and all member identities, read entry documents, README, latest CHRONICLE and source. Scope changes to POM and its index; preserve root and other JITs.

## P001 — Lithic
Chat prototype adapted to standalone fullscreen HTML and native ESM. Procedural irregular stone, 20–48 layer POM, approximate self-shadow, drag, relief and moving light. Flat cube silhouette remains a limitation. Three.js pinned to 0.170.0 CDN. Public runtime not yet verified.

## P002 — SILPOM
[Specimen](silpom.html). Ray intersection with the intersection of six inward height fields, using adaptive stepping, binary refinement, discard on miss, finite-difference normals and relief shadow rays. Same texture generator and controls as P001. This is a silhouette-aware volumetric approximation, not a claim of reproducing a specific published SILPOM algorithm. Fixed iteration budget may miss thin features; no fragment depth write. P001 preserved at lithic.html with original runtime unchanged.

## P003 — Screen-space displacement
[Specimen](ssdm.html). Three G-buffer passes store view-space normals, positions, and color/height. A bounded 9×9 inverse gather reprojects displaced samples and selects nearest depth. Same procedural stone generator; smaller relief range for finite search radius. Screen-space visibility only: missing hidden surfaces, holes, aliasing, and finite search radius are expected limitations. Half-float render targets require compatible WebGL2 hardware. No runtime witness yet.

## P004 — The Mist Ruin
[Specimen](ruin.html). Hybrid ruin: POM wall infill, irregular geometric quoins and arch voussoirs, rubble, isolated SILPOM fallen block, terrain and distant trees. Adjustable exponential haze and distance-dependent POM sampling; orbit drag, wheel or Near/Far. SILPOM remains expensive and is restricted to one block. No runtime witness yet.

## Frontier
Compare P001/P002 at grazing angles, edges, shadows and performance; browser witness pending.
