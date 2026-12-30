# Arbitraria visual machinery · portable v1.0.0

A versioned native ES module snapshot of the public rendering laboratory, not a second Arbitraria simulation and not a private closure. The `index.mjs` entry point exports independently usable modules. The independent [courtyard witness](./index.html) uses only this directory and pinned Three.js; it reads no Arbitraria data or renderer.

## Quick entry

Use the same Three r160 module in the host and the package:

```html
<script type="importmap">
{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}}
</script>
```

```js
import * as T from 'three';
import {
  INK_BASELINE, createInkStyle, polygonInk,
  createSolarShadows, solarFrame,
  WORLD_PROFILE
} from './index.mjs';

const ink = createInkStyle(T);
const lineMaterial = ink.create();
const lines = polygonInk(T, polygonFaces, lineMaterial);
scene.add(lines);
ink.setStyle({ surfaceOpacity: .5 });   // presentation only
ink.setNight(0.3);                       // global line tint
ink.setVisible(scene, true);             // recognized line names
```

Do not edit scientific geometry to achieve a certain visual treatment. The package exposes appearance and rendering contracts, not a world schema. `witness.mjs` is a complete minimal independent consumer of the package, including closed/open topology, spatial foliage, general AO, volume and independent moving lights. The ordinary laboratory remains the mutable experimental frontier; this v1 is a stable source snapshot. Future changes can be trialled by modifying an individual module in a new consumer or version, without reconstructing the rest.

## Boundaries and inputs

| Module | Contract and knobs |
|---|---|
| `visual-ink.mjs` | Native LineBasicMaterial style and actual polygon edges; default warm day, blue-black night, surface opacity .4 and stock .65, supplied vertex arrays and face ink flag. `setStyle` updates color/opacity without geometry change; visibility names explicit. Host owns polygon extraction, depth and occlusion. It never casts a shadow by itself. |
| `visual-materials.mjs` | `installVisualFinish(material, {value:0..2})`; actual metric coordinates, visualClass (foundation/beam/wall/roof/metal hypotheses), visualAxis, visualSalt attributes. `visualFaces` optionally adapts a host component API with `worldFaces`. Material callback layers compose in installation order. |
| `visual-terrain.mjs` | `installTerrainFinish(material, mode, relief)` needs terrainPalette (linear color RGB), terrainEnv (cover, slope, wetness), real position/normal. Use relief.value=0 under L01d dynamic solar; receiver-only terrain is intentional until real high relief/topology. |
| `visual-vegetation.mjs` | `installVegetationFinish` needs plantFrame=(root x,y,z, signed height) centimetres, positive crown / negative woody, plantAxis normalized signed axis or context. `plantSurface` is donor-specific convenience (ink flag on known Stratum ring/crown); not general topology inference. |
| `visual-shadow-topology.mjs` | `createShadowTopology` / `makeTopologyVariant`: classify each face/triangle from real primitive semantics (-1 inward closed, +1 outward closed, 0 open/unknown). Original geometry unchanged; closed corrected winding and native BackSide shadow material, open default DoubleSide. `componentTopology` only recognizes prism determinant and donor beam, not arbitrary mesh watertightness. |
| `visual-lighting.mjs` | `solarFrame(minute)` illustrative deterministic sun; native PCFSoft shadow map `register()` / `prepare()` / `finish()`. Actual physical opaque admission. Set `userData.projectionRole` on mesh/ancestor for heightfield-receiver, surface-state, diagnostic; no arbitrary false casters. World bounds determine fixed map coverage. |
| `visual-spatial.mjs` | Root-anchored geometry tile partition, conservative per-tile bounds; indexed exact oriented permutation and shared vertex attrs. Needs plantFrame root coordinate. No decimation/LOD. If source geometry/material changes (e.g. topology), call sync/setEnabled. Register tile members before rendering shadow passes. |
| `visual-emitters.mjs` | Route arc-length sampling and native point-light **illustrative fixture**; host supplies real admitted route points and history tick. Carriers are convenient QA specimens, not population or energy simulation. Independent local shadows, primary/both/off. Adjust light color/range in fixture config or build host-native lights. |
| `visual-ambient.mjs` | Pinned native GTAOPass with WebGL2 half-float support; `bindMaterial` after other material hooks, before topology clones; activate asynchronously; prepare with geometry/camera/history/fixture receipt, indirect-only attenuation. No global multiply. Invalidate on projection representation changes; `depthSource()` shared with volume. |
| `visual-volume.mjs` | Camera-to-geometry depth and actual native directional shadow map; shadow/unoccluded/off; prepare after solar and ambient, render after main scene. Bounded illustrative air slab, local mist; no native nighttime solar beam, fallback for unsupported previews. |
| `visual-atmosphere.mjs` | Camera-relative actual altitude-derived exp2 haze using host elevation callback, preserves scene background. `aerialProfile` independent. |
| `visual-contact.mjs` | Optional legacy V06 footprint AO proxy from actual paid foundation footprints and elevation; not cast shadows. General AO and V06 are mutually exclusive in the lab; host manages policy. |
| `visual-profile.mjs` | Pure `WORLD_PROFILE` option values and comparisons. Host owns controls, reversible snapshot, time/camera/weather/history and fixture state. |

## Integration order

1. Install finish and terrain/plant attributes, ink independently, bind ambient hooks last on physical materials.
2. Construct topology, and initial spatial members from source geometry. Register actual world (including tile members) with solar, then portable caster instrumentation. Apply topology and sync the spatial layout. No geometry/lighting ownership in ink.
3. Update clock/palette (host policy), update camera, prepare portable fixture then native sun; when local casting is active, preserve renderer.shadowMap.enabled. Prepare ambient geometry/normal pass, prepare volume with actual camera depth or shared AO depth.
4. Render aerial/main scene, record solar/portable receipts, render the volume overlay. Keep camera/history transitions and invalidations explicit. See `witness.mjs`.
5. On unsupported GPU capability or weather, honor returned fallback reasons and retain the base render. Do not turn off the receiver-only terrain gate or apply a global BackSide setting to open geometry.

## Provenance and performance

`manifest.json` pins every shipped module, independent witness, and this contract to Git blob identities, including the Three revision. The source lineage is the public V07 verified render release, plus V08 extraction of the same native ink logic. The existing public V06 manual comparator and all L01e/L03b/L04 gates are retained. No additional external package is added. No licensing permission is inferred beyond existing project terms; Three is MIT-licensed. The public independent witness is explicitly not a simulation state artifact.

- L01e actual native topology correction: human confirmed on Android; isolated convex crown 3,618 false dark pixels → 1 at 09:30; open sheets cast from both sides.
- L04 matched static vegetation partition: ~3.29M → 237k submitted triangles per independent local map; software CPU tradeoff in dual/combined, no handset FPS promise.
- V07 world profile exact restore of manual/custom rendering states; six real inspected contexts; cold local light activation single 8.43s software observation remains a separate latency question.

The package is provided for deliberate host adoption, not automatic promotion into private Arbitraria. Preserve donor/data provenance, canonical geometry and history, individual controls and comparison receipts. GEO-LIGHT-01 terrain occlusion remains deferred.
