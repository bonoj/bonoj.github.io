# Present geography registry — DT005C

This is the cold-entry map from qualified historical geology to the existing native living world. It is a **registry, not a second world, physical owner or generator**. Authority: [PRESENT-GEOGRAPHY.json](PRESENT-GEOGRAPHY.json), [present-geography-registry-v1.mjs](present-geography-registry-v1.mjs), exact [DT005B integrated comparison](GEOGRAPHIC-AFFORDANCE-CONTRACT.md), [fresh vs warm admission](PRESENT-STATE-CONTRACT.md), [public boot receipt](evidence/DT005B-boot-repair.json), [DT005C new evidence](evidence/DT005C-present-geography-handoff.json). All current public runtime bytes remain at master `8d8f4234021f556facbae3b22aeea4d2cdb2641c`; registry and recovery code are public execution-branch engineering inputs for the next native owner, not a new website or deployment.

## Registry and entries

| Entry / role | Region and origin (m) | Exact present descriptor | Existing viewer |
|---|---|---|---|
| historical / registered-region | world:basin @ [0, 0] | `ae053cbfa177eae5…` | [open](https://bonoj.github.io/jit/arbitraria-integration/geographic-affordances.html?origin=historical&v=8d8f4234021f556facbae3b22aeea4d2cdb2641c) |
| historical-east / registered-region | world:east @ [504, 0] | `78f593976dd941c7…` | [open](https://bonoj.github.io/jit/arbitraria-integration/geographic-affordances.html?origin=historical-east&v=8d8f4234021f556facbae3b22aeea4d2cdb2641c) |
| historical-north / registered-region | world:north @ [0, 504] | `1126fe4f54a97aef…` | [open](https://bonoj.github.io/jit/arbitraria-integration/geographic-affordances.html?origin=historical-north&v=8d8f4234021f556facbae3b22aeea4d2cdb2641c) |
| historical-northeast / registered-region | world:northeast @ [504, 504] | `10a4344affa118e7…` | [open](https://bonoj.github.io/jit/arbitraria-integration/geographic-affordances.html?origin=historical-northeast&v=8d8f4234021f556facbae3b22aeea4d2cdb2641c) |
| authored-control / matched-authored-control | control:authored-basin @ [0, 0] | `797ef49b75f7c345…` | [open](https://bonoj.github.io/jit/arbitraria-integration/geographic-affordances.html?origin=authored-control&v=8d8f4234021f556facbae3b22aeea4d2cdb2641c) |
| warm woodland / preserved occupied world | separate preexisting warm state, day87 | original AGR06B release | [open](https://bonoj.github.io/jit/arbitraria-integration/settlement-soilwork.html?v=a10067142eb9e378a936e803d970353a23e122aa) |

Four 504 m registered tiles share one 1008 m bounded historical atlas and exact geometric seams. Each independently selects one fresh local environmental owner; an overlap or adjacent entry is not a jointly evolving second material account, and shared edges do not authorize water, animal, material or actor exchange. The supplied comparator has identical basin geometry and physically matched initial/forcing conditions, unknown ancestry, no historical material reference and a distinct descriptor/checkpoint. Known 56,000 m³ material stays with one original basin source; all present entries own zero extractable stock. Uninhabited proposals are not occupation. Native queries require explicit region, then local or global coordinate with scoped identity; do not infer a unique stock owner from a point on a common edge.

### Minimal cold-entry recovery (native)

From `jit/arbitraria-integration` of the execution branch, use the registry and exact transport packets (current module also supports a URL-based reader in a future browser host):

```js
import {readFile} from 'node:fs/promises';
import {loadGeographyRegistry, openRegisteredPresent, verifyRegisteredObservation}
  from './present-geography-registry-v1.mjs';
const read = async url => JSON.parse(await readFile(url, 'utf8'));
const registry = await loadGeographyRegistry({read});
const basin = await openRegisteredPresent(registry, 'world:basin', {readSource:read});
const sample = basin.queryWorld(76.125, 64);
await basin.advanceTo(4 * basin.calendar.dayTicks);
const spec = registry.entries.find(e => e.id === basin.descriptor.worldId);
await verifyRegisteredObservation(spec, basin.observation());
const checkpoint = basin.checkpoint();
// Same explicit entry, exact replay, no arbitrary snapshot rewrite:
const restored = await openRegisteredPresent(registry, spec.id,
  {entry:'restore-fresh', checkpoint, readSource:read});
```

The module resolves stable world ID, region ID or exact origin mode; registry validates descriptor/source/packet identities, physical geometry, role, supported capability and material ownership. The actual existing present owner handles progression, checkpoint replay and causal queries; the verifier checks frozen baseline days 0/4/12 only, not future legitimate BIO changes. Unknown region, wrong revision, active signed patch, cross-region warm/fresh checkpoint or forged/duplicate descriptor rejected. Warm has a distinct existing entry and cannot be loaded as fresh or clipped into new geography. Use it through its preserved interface.

## Recovered evidence chain

Original DT001 common genesis and DT002 body/kinematics native work are read-only canonical context previously documented in [DEEP-TIME.md](DEEP-TIME.md) §1 and [DT002A public evidence](evidence/DT002A-geological-provenance.json); checked original run metadata, no private code was copied. The following immutable public execution evidence files are pinned by full Git blob SHA in the registry.

| Gate | Receipt | Boundary |
|---|---|---|
| DT002A-geological-provenance-reconciliation | [e7489116626f…](evidence/DT002A-geological-provenance.json) | complete-native |
| DT002B-distinct-kinematic-deformation | [004c090eee80…](evidence/DT002B-distinct-tectonics.json) | complete |
| DT003A-natural-impact-and-crater-history | [c02e5371d55d…](evidence/DT003A-natural-crater-history.json) | complete |
| DT003B-sourced-volcanism | [5b180f14eaf7…](evidence/DT003B-finite-volcanic-source.json) | complete |
| DT004R0-source-qualified-feature-resolution | [5e9bcd00733e…](evidence/DT004R0-feature-source-and-sharpness-benchmarks.json) | complete-native |
| TS03A-conforming-conservative-meso | [04ca343cdf07…](evidence/TS03A-conforming-conservative-meso.json) | complete |
| TS04A-water-and-erosion-on-authoritative-meso | [25c52cbbb320…](evidence/TS04A-resolved-water-and-conserved-sediment.json) | complete |
| HYD01-water-grid-diagnosis | [53cc9ae3e6c0…](evidence/HYD01-water-grid-diagnosis.json) | complete |
| HYD02-runoff-and-settling | [fcc692eacaf7…](evidence/HYD02-runoff-and-settling.json) | complete-diagnostic |
| DT004B-material-stratigraphic-exposure | [72679c099bf4…](evidence/DT004B-material-stratigraphic-exposure.json) | complete |
| DT004C-connected-atlas-and-scale-interface | [a88c0a7f28b2…](evidence/DT004C-connected-atlas-and-scale-interface.json) | complete |
| DT004R1-situated-signed-solid | [c48bd533d745…](evidence/DT004R1-situated-signed-solid.json) | complete |
| DT004R2-cross-scale-feature-continuity-and-lod | [878c1ee8624c…](evidence/DT004R2-cross-scale-feature-continuity-and-lod.json) | complete |
| DT005A-geological-present-state-adapter | [a407e13ed1be…](evidence/DT005A-geological-present-state-adapter.json) | complete |
| DT005B-geography-to-affordance-comparison | [5964c73fdb35…](evidence/DT005B-geography-to-affordance-comparison.json) | complete |
| DT005B-boot-repair | [88269f22933a…](evidence/DT005B-boot-repair.json) | complete |

- DT004C is the shared native atlas; DT004R1 is a situated **declared geometry/control** signed occupancy patch, not actual natural geological excavation or a material stock. DT004R2 retains native height/geometry and bounded far display-only simplification, no physical LOD. No active multi-valued patch admitted by heightfield ecology.
- TS04A and HYD01/02 numerical diagnostics retain finite local water/source-erosion ledger; visual regular water grid rejected, no qualifying free surface or cross-region physical exchange. HYD03 remains independent; water depth tint isn't a lake surface.
- Only actual terrain/source, explicit provenance, finite local water/abstract guild pools and read-only potential parcel/candidate routes qualified. Geologic epoch (80013 historical years) independent of local causal day. No full planetary physics, calibrated mass/energy/displacement, rock strength/actual extraction, volumetric material/remap, global climate or cave navigation; unknown substrate remains unknown.
- [PEDOGENESIS.md](PEDOGENESIS.md) remains planned. Known source exposure is not soil chemistry. Genesis nutrient equivalent is uniform; same weather does not support arid/volcanic fertility inference. Current visual plant representatives are not individual plants, nor hard-coded forest cover. Next [BIOLOGY.md](BIOLOGY.md) uses slope/relief, disturbance, moisture and declared local forcing to qualify actual habitat growth without retconning these physical baselines.

## Qualification, use and parking

Native proof: registry digest `834f69ae8f5843f7d5b0ee941d0f37ac7f7cf7ca7045ec4aacc5c39816ec19c5`; five exact source admissions, 15 accepted native baseline checkpoints, five final checkpoint hashes reproduced, basin/north day4 restore to exact day12, four seams at 253 samples each; authored-vs-historical matched physical fields but distinct descriptor/ancestry, one source reference, seven negative controls; 16 public evidence blobs and all three independent lane cursors verified. Native observer samples the same actual terrain mesh, no physical/civic claim from camera or marker. Actual fresh and warm public runtime closure is checked independently before handoff; no unneeded redeploy. Registry is the bounded handoff for BIO01. Geology parked after qualification; HYD03, PA01, VM01 still independently ready.

Actual live scope: 159 exact observed/pinned resources, 158 matching both execution and published master, one exact historical AGR06B release metadata blob pinned master-only. Native/source replay tests and live closure run links in the evidence. Master unchanged.
