# Patina portable authoring contract v0

Extracted from E28 (runtime e8e6f05f1431329b504ae533f2aee61b6c7800b5). The compiler is an ES module with no DOM, Three.js, network, or inference dependency. It accepts a JSON specimen and emits an engine-independent scene description.

Input: title and provenance (nonempty strings); nodes (nonempty array of unique string id, role from exported vocabulary, kind reservoir or process, finite capacity 0–5); edges (array of [source id, target id]). Capacities are qualitative aesthetic weights, not physical quantities. Preserve source rights and distinguish authored interpretation from measurement. Node order is significant for deterministic placement. The compiler does not infer semantics from arbitrary raw input.

Output: schema patina.scene.v0, title, provenance, kind, regions (id, kind, member ids, center, radius), links (region pairs), nodes (input attributes plus x/y/z, angle, group, regionKind, motif shape/color), directed edges and condensation depth. Coordinates are illustrative units. No geometry clearance or physical correctness claim. This extraction preserves the E28 specimen compiler, not the historical fleet's temporal, material, or simulation machinery. The latter remains intact in the terrarium.

Usage:
```js
import {compileArtifact} from './compiler.mjs';
const scene = compileArtifact(spec);
```

[Specimen](specimen.json) — fictional Library of Tides knowledge circulation graph. [Compiled scene](scene.json) — exact output. [Viewer](index.html) — independent consumer. Five pure checks: deterministic output, identity coverage, three-member recurrent region, edge count, invalid-edge rejection. Browser appearance not yet verified.
