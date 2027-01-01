# Arbitraria — feature-preserving multiscale geological terrain

**Decision:** 2026-12-31 Eastern / 2027-01-01T03:43:44.627Z UTC. The human reviewed the DT003A natural-crater region on a phone and wondered how we would reconcile geological landscape evolution with genuine sharp peaks. Both views show a meaningful high ridge and basin, but also a regular serrated silhouette along a narrow rim and broadly softened slopes. The visible regularity is consistent with coarse sampling, not proof of a particular mesh bug. Some small blue fragments are also visible; their relationship to actual water depth or clipping has not been measured. Do not smooth away legitimate relief to conceal sampling artifacts.

This is a detailed subprogram of [DEEP-TIME.md](DEEP-TIME.md), indexed from [ROADMAP.md](ROADMAP.md). It governs the three terrain scales, especially the DT004 representation gates before DT005 living-world handoff. It now governs DT004A/TS03 conservative meso refinement following the qualified DT004R0 source preflight; it does not authorize a visual-polish detour, or replace the existing integrated runtime. No code or deployment is changed by selecting this plan.

## 1. Starting evidence and non-negotiable distinctions

- [DT002A](evidence/DT002A-geological-provenance.json) made stable body, region, boundary, plate and dated geological feature identity real. Authored unknown ancestry and historical generated priors share the owner.
- [DT002B](evidence/DT002B-distinct-tectonics.json) distinguishes uplift/fold, rift/subsidence and tangential remapping. Same 127×127 source grid, 4 m spacing, 504 m square. Qualified 16,129 render vertices, native/browser height hashes exact. Its regional kinematic heightfield is not a predictive mantle or rock-volume simulation.
- [DT003A](evidence/DT003A-natural-crater-history.json) adds dated conservation-qualified crater geometry: 26 m and 52 m radius proxy features, exact signed interior-node volume: 6,369.301184 and 53,801.741056 m³ moved respectively; later geological reshaping preserves prior event provenance. The narrow rim is resolved on the same 4 m lattice. A micrometre quantization of sampled elevation is numerical reproducibility, **not** micrometre spatial resolution.
- [DT003B](evidence/DT003B-finite-volcanic-source.json) qualifies finite declared geological source and actual deposited material provenance (56,000 m³ in two committed deposits; source/thermal depletion exact), same prior crater preserved. Deposits are discrete signed-volume layers with explicit known material class, unknown real chemistry and no extraction entitlement; this is another source type TS01 must distinguish from an analytic field.
- [AGR06B](evidence/AGR06B-conserved-local-soil-work.json) already demonstrated conserved sparse local soil work on a refined lattice with Strand dirty chunks and in-place updates. Its crop-specific 124-cell/16-subdivision lattice and warm-region assumptions are a qualified precedent, not a universal grid specification.
- Exact current public implementation leads:
  - [geological owner](capsule/environment/geology-site.mjs), [provenance](capsule/environment/geological-provenance.mjs), [tectonic responses](capsule/environment/tectonic-response-v2.mjs), [conserved crater](capsule/environment/natural-crater-v1.mjs), [Beyond geological primitives](capsule/qualification/beyond/geological-history.mjs).
  - [regional input](geological-region-input.mjs), [native landscape](capsule/environment/landscape-site.mjs), [water](capsule/environment/hydrology.mjs), [current integrated visual host](temporal-host-v21.mjs), [volcanic source/ledger](capsule/environment/volcanic-source-v1.mjs).
  - [Strand local surface v2](../arbitraria-land/strand-local-surface-v2.mjs), [dirty-chunk selection](../arbitraria-land/strand-dirty.mjs), [physical tilth](physical-tilth-v2.mjs), [local soil work](soil-work-v1.mjs).
- Recover the exact existing Abyss/Strand signed-field/volume implementation and its native tests before adapting it. The public local surface transport is a heightfield projection of a locality contract, not evidence by itself of a qualified volumetric geological owner. Use authorized public source only; do not republish accessible private source by assumption.

### Separate four things

1. **Geological cause:** a persisted event, material context, support envelope and source lineage decide the actual landform and its temporal evolution.
2. **Field representation:** how the physical present is stored, queried and refined. A resolved crest, scarp or cave is a state/capability, not a shading mode.
3. **Projection:** triangles, normals, material appearance and camera-driven LOD represent that authority. Smoothing normals cannot invent a cliff; higher mesh density cannot recover features missing from the source.
4. **Numerical error:** spacing, interpolation, quantization, triangulation and unresolved support introduce measurable uncertainty. A one-micrometre quantized elevation at a four-metre interval can still miss a narrow ridge entirely.

Terrain may legitimately be sharp, abrupt, steep, rounded, rough, or smooth. Do not require a universal slope limit, global blur, subdivision everywhere, arbitrary turbulence, tessellation for its own sake, a single physically impossible height per position for caves, or a second "pretty" world that disagrees with the simulation.

## 2. One geological authority across three scales

The three levels are **views and resolutions of one physical history**, not three independent terrain generators.

| Level | Owns or resolves | Must not own |
|---|---|---|
| Macro — body/atlas | Reference frames, broad geological prior, regional features and their epoch/source/material lineage; long-range fields and feature envelopes | Every metre of ground geometry, a second regional chronology, a dense planet-wide mesh |
| Meso — region | Resolved height/relief and actual surface geometry, conservative refinement, local drainage and material/exposure/support query input | Decorative displacement inconsistent with geology or independent terrain state per camera |
| Micro — situated patch | Actual signed local solids/voids, fine rock faces and edits, support/contact/occupancy where qualified | Unlimited volume around every region, invented bedrock below unknown surface, double-counted soil/rock or authored prop cliffs |

Epochs and events remain native geological time independent from civic days or presentation frames. Terrain revision is not elapsed time. Ownership remains geological/native; hydrology owns water; material stock owners consume explicit geological provenance and qualifications; construction and local actions commit authorized changes through one physical mutation interface. The renderer owns no geological event, material credit, or collision state.

### Common versioned descriptor (provisional contract, not current API)

- Stable body and region/tile ID, parent/adjacent IDs, coordinates and local frame transform, extent, elevation datum and units, supported field resolution(s), origin/ancestry and unknown fields.
- Geological revision/epoch and input manifest or checkpoint hash; ordered event identities, model versions, source entity and geometric support; explicit valid domain and uncertainty.
- Feature record: spatial support, feature class, causal source, material/exposure where known, relief/height or occupancy semantics, displacement or modeled cut/deposit/volume ledger where supported, sharpness semantics and lifecycle. Stable unique feature IDs cross region boundaries; "sharp" does not mean an artificial peak pasted on top.
- Query result: height or signed surface/occupancy capability, material/exposure provenance, supported precision/sample spacing, geological revision, feature reference, uncertainty/unsupported result. A 2.5D query returns one authoritative surface where it is well-defined; caves/overhangs require a richer query rather than ambiguous elevation.
- Local subdivision/patch revision, authoritative boundary samples or constraint IDs, parent compatibility, volume accounting convention, and dirty support with collar/ghost cells. Derived caches carry exact source and algorithm fingerprint; invalidation is spatial and versioned.

Authoring and historical generation remain equivalent initial inputs. A supplied terrain without subgrid feature data has unknown fine shape. Preserve that fact; use a conservative reconstruction, not fabricated fine geology. Newly generated events can supply their actual subgrid support and parameters, and subsequent adopted refinement may operate on those known data. When the old event was a discrete lattice operation, **do not reinterpret it at another resolution and silently change its outcome**. Reconcile the refined representation against old sample constraints and volume ledger or explicitly qualify a new revision/model with a controlled migration.

## 3. Macro — persistent body, structural history and connected atlas

### TS01 — Geological feature intent, evaluability and time (native complete)

**Purpose:** ensure high-relief structure comes from geological causes rather than postprocessing. Implement a minimal versioned feature/field query contract and a way for later refinements to know which parts of the history deserve resolution.

- Recover actual DT002–003 source event and geometric operators, body facts, frames, event histories and immutable state. Determine which events have evaluable continuous shape/support and which are intrinsically discrete samples/field remaps. Existing captured geometry remains the authority for the latter; no imaginary analytic inverse.
- Persist feature metadata/constraints beside actual geology: orientation of ridge/boundary, rim/basin support, scarp/crease traces or material contact where actually represented, age and later modification. A smooth terrain feature can become sharp from a later actual event; a sharp feature can erode. The source records which behavior is represented, not an arbitrary global style switch.
- For new events, separate model parameters from evaluation spacing. Evaluate at a coordinate and declared resolution against the prior geological state; use deterministic versioned parameters and reference frame, not per-tile random re-seeding. Support and boundary conditions are explicit.
- Preserve chronological causality through later cross-cutting, erosion, sediment deposition and uplift. Do not merely sum incompatible displacement fields: use ordered operators or qualified compiled checkpoints. A feature may be buried or altered; record historical identity even when its original shape is no longer visible.
- Build coarse spatial indices over feature envelopes, revision-scoped sampling and queries, and finite dirty bounds. Prefer lazy per-region compilation to repeated replay of every planetary event for every rendered vertex.

**Tests:** use matched DT002B ridge, rift, cross-cut/flat stationary and DT003A small/large crater histories. Recover exact existing coarse heights, event identities and signed volume ledger. Sample at known crests/rims and off-support; repeat exact query, stale/malformed input denial, explicit unknown authored subgrid. A wider region sampling same feature must identify same source event. Negative controls include legacy discrete event with unsupported fine evaluation. Qualify native; no visual claim until projection compared.

**Gate:** feature/field capability and actual provenance distinguish a legitimate narrow/high-relief feature from a discretization artifact. Old source is unchanged; unsupported fine geometry is explicit.

**Actual TS01 evidence:** [source-query and benchmark proof](evidence/DT004R0-feature-source-and-sharpness-benchmarks.json) · [predeclared benchmark/tolerances](terrain-benchmark-contract-v1.json) · [recovered exact donor source](terrain-source-donors-v1.json). Actual native source read-only survey now explicitly distinguishes verified historical analytic prior and analytic fold/rift component, discrete inverse shear remap, exact discrete crater/volcanic ledgers and unknown authored fine shape. All previous actual grid and canonical hashes preserved. A known off-grid crease has 5m lost crest and 1.25m shift at 4m; 1m still loses 1m, 0.25m reference resolves it, while broad actual fold's section max error only .212m. Actual small/large crater rim samples disagree between native bilinear and projected triangular geometry by up to 1.627m / 1.498m respectively. These are interpolation differences, not a known fine oracle or proof all observed serration is numerical. Historical crater and volcanic cut/deposit ledgers do not authorize rerunning allocation at another spacing. TS03 must address actual physical surface consistency and local known-feature accuracy, with conservative ledger-preserving refinement. Recovered public Abyss/Strand positive-solid occupancy and local marching tetrahedra donor; its node counts are not calibrated volume, and no micro topology or sharp-corner capability newly claimed. Native-only preflight, no visible geometry change.

### TS02 — Body/atlas and boundary identity

**Purpose:** connect regions without making a uniform planetary grid or stitching random individual terrains.

- Define practical body/atlas frame and region transforms using stable origin/datum; first bounded connected set of regions at declared units/extent; spherical global projection only if qualified. Canonical global coordinates sample same macro features across neighboring tiles. One feature spanning two regions is one entity with shared support, not two copies.
- Define adjacency, shared edge sampling ownership, orientation and canonical ordering. Region dimensions may vary, but a common world transform and explicit boundary sample/constraint identity determine height and material continuity. If local tiles are revised independently, reconcile against authoritative higher-level epoch/feature revision.
- Design macro→meso region compilation from body priors, event support and queries; allocate only requested local windows plus required collar. Preserve prior warm woodland as an authored/history-specific region; do not replace it with geological world just to demonstrate a seamless atlas. Do not fabricate distant settlements or unqualified connected water.
- Carry macro material provenance and uncertain rock/volatile properties as data, not arbitrary colors or mass estimates. Local material/volume accounting has one owner with region attribution and shared-boundary convention. Crossing events dirty affected windows without double credits.

**Tests:** two adjacent actual region windows and one overlap; a shared geological feature crosses seam, identical coordinates and geological revision return matching geometry/material/feature ID. Different tessellation/native query spacing must give matching shared edge constraints. Advance local and cross-border event; only intersecting region/chunk support becomes dirty. Confirm no double material inventory and stale/missing neighbor behavior; explicit unsupported cross-flow until actual water owner supports it.

**Gate:** connected macro/region contract with explicit source and bounds. No planet-wide grid or requirement that every generated region be inhabited.

## 4. Meso — feature-preserving physical regional terrain

### TS03 — Conservatively refine actual regional terrain (next)

**Purpose:** stop a 4m regular lattice from defining the smallest possible crater rim, and retain a ridge peak or scarp when the geological source calls for it.

- Identify where refinement is necessary using source feature support/crease constraints, field approximation error, relief gradient/curvature, signed changes, and water/land relevance. A mathematically sharp crest is not defined by a noisy slope threshold alone; the source must actually carry the sharp feature or adequately resolved samples. Distinguish abrupt legal changes from accidental checkerboards, sawtooth rims or triangle alignment.
- Evaluate options on actual data: adaptive quadtree/tiled heightfield with shared edge samples; feature-aligned constrained triangulation; adaptive reconstruction of sampled fields. Prefer the smallest compatible extension of Strand local dirty-chunk and the existing heightfield/renderer. An exact high-resolution sample oracle from a known continuous feature or validated refined history is the reference, not a denoised low-resolution mesh. No blanket uniform high-poly mesh.
- Establish local resolution from declared physical error budget, not camera position. Refinement creates extra state/representation resolution only when explicitly admitted; rendering may request less, never silently invent more. Store fine patches or reproducible source strategy with known ground truth. Preserve coarse boundary and anchor samples where possible, and explicit constraints at crests, fault scarps and contacts. Refine the narrow rim with feature support, not identical spikes at each old grid vertex.
- Use conservative refinement/projection: for modeled redistribution, preserve total signed integral and cut/fill terms across supported subdivisions. Use analytically integrated or discrete basis-weighted volume with explicit units; enforce exact integer ledger where existing compatible lattice permits, otherwise bound numerical integration error and report it. A new fine representation may require a separately approved redistribution or model revision; it must not retrospectively materialize missing cut/fill. Existing discrete crater ledger remains exact at its original geometry and new resolution must reconcile it.
- Coarse-to-fine seams: shared parent edge identity, stitching or constrained transitions, adequate dirty collar and no T-junction gaps or cracks. Keep actual crest/contact constraints through remeshing/LOD; address surface topology separately from visual normals. Ensure adjacent region chunks agree when different resolutions meet.
- Deliberate comparison of interpolation schemes: bilinear/linear for actual row samples, monotone/shape-preserving approximations where support allows, explicit hard edges for known discontinuities; avoid unconstrained cubic overshoot. Never present an overshoot as geological uplift. Do not use indiscriminate Laplacian smoothing; physically justified erosion is a different operator.
- Preserve the measured high-relief envelope and validate actual 3D geometry, not only source heights or render color. Keep texture and tone work parked until shape is earned.

**Matched qualification matrix:**
- Small and large existing crater with original input held fixed; show coarse source, qualified finer representation, and a known reference where evaluable. Compare radial sections at several azimuths, rim crest height and width, depression depth, support collar unchanged; distinguish resolution-induced serration from legitimate material/rim variation.
- Known narrow analytic ridge with explicitly sharp crease, a smooth hill, a legal sharp fault/scarp, a flat control, and a prior sampled-only authored surface. Reference is explicit; no inference beyond supported samples. Fine resolution should recover genuine high peaks while not creating spurious peaks on smooth/flat terrain.
- Same physical terrain projected using more than one tessellation and camera distance: actual peak height/location and sharpness stable within declared errors, same native land/height/collision query, no invented geometry. Boundary positions identical across independent adjacent tiles.
- Measure maximum/RMS height error against reference, crest/rim position and height error, cross-section slope and permitted dihedral change, sample spacing vs feature width, volume/resolution residual, displaced surface locality, vertex/triangle counts and actual update time. Choose quantitative tolerances **before evaluation** based on modeled feature width and required world contact; do not cite false exactness where only approximate sources exist.
- Demonstrate matched actual geometry in integrated region view (native + browser) and verify in-place local updates or specifically necessary bounded patch replacement. Inspect low and high views for regular sawtooth silhouette, phantom crosshatches, rounded sharp features, shading artifacts, and projected water slivers; diagnose source versus rendering before any patch. Human visual acceptance separate from measured native/browser proof.

**Gate:** refined meso terrain has less sampling-induced silhouette error without reducing true crest height/sharpness, altering old anchor/volume authority, creating spurious peaks or introducing seams. No camera-dependent changes to actual ground. Report the precise limits of the chosen representation and retain the original warm baseline.

### TS04 — Terrain, water, erosion, material and land all query the same surface

**Purpose:** do not smooth the land for display while the world still routes water, roots and settlements across the old shape.

- Coupled erosion and deposition must use the actual geological query, hydraulic bed offset only in the water owner (not erodible geology), legitimate water sources/sinks and conserved sediment or explicitly modeled external terms. Erosion can round peaks because actual material moved, not because a graphics filter changed normal vectors. Resistant ridges, exposed material and differential weathering may preserve a scarp when qualified.
- At scale transitions, explicit finite area/volume and flux mapping; if subgrid hydraulic paths not supported, represent coarse water with declared uncertainty until refined hydrology is qualified. No quiet water duplication/loss at patch seams. Source water depth must produce actual water geometry; verify the little triangular wet fragments noted in the DT003A view against the native wet cells and clip topology, without assuming either genuine water or a renderer bug.
- Use same authoritative query for slope/grade, terrain contact, crop roots, accessibility, road/support planning and resource exposure. LOD never owns gameplay collision/terrain sampling. At a known local patch query the actual resolved elevation/occupancy, not a smoothing proxy selected for the view.
- For deep-time changes after geology but before habitation, update dirty region/chunks and affected water/soil/exposure constraints. For occupied land, operations require native site/work/material admission; no spontaneous terrain reset under actors/buildings.
- Record capability/precision limitations: at an unsupported steep feature, land planning may legitimately deny support or route access. No unsupported ore, water depth, or stability estimates from a pretty mesh.

**Tests:** matched erosion on/off, wet/dry and resistant/easily weathered controls from same initial geology; genuine ridges persist when physically unchanged; actual cut/deposit/water conserved. Test a narrow pass or isolated basin on both resolutions, explicit hydraulic boundary/plateau cases, water topology and actual accessible path. Compare authoritative render height to native surface/contact samples. Test stale/invalid local edit and warmed grove/field only where relevant. Existing visible water and terrain projection survive unchanged outside dirty collars.

**Gate:** terrain accuracy is useful to actual world systems; water, physical contact, material inventory and erosion can discriminate different geological landscapes without competing elevation models.

## 5. Micro — local rock volume, Abyss/Strand and situated terrain

### TS05 — Bounded signed-field patch contract

**Purpose:** heightfields are efficient where they describe one surface, but cannot describe overhangs, arches, cavities, undercut riverbanks, mines, stacked surfaces or actual holes. Do not force 2.5D into unsupported geometry.

- Recover actual Abyss/Strand signed-field implementation, chunk origin/grid conventions, dirty bounds, local operations, previous shape/occupancy tests, and ownership. Identify reusable pieces rather than reauthoring a voxel engine. Select a bounded narrow-band signed field or equivalent volumetric representation only where a geological feature or local physical action justifies it.
- Define sign convention (e.g. negative modeled solid, positive void), sample origin, spacing, surface iso-value, bounds, feature/material identity and uncertainty. A sign field is not automatically an exact signed-distance function; only use gradients/distances as such if qualified. No implicit dense planet volume or universal underground fill. Unknown substrate below the qualified boundary remains unknown, not a free solid resource.
- Connect patch to native regional surface and consistent datum: same heightfield samples along a collar where the surface is single-valued, matching material/occupancy authority, explicit transition and patch replacement policy. Do not render a heightfield and an independent SDF solid over the same surface, and do not count both as two materials. One authoritative patch owner at each represented physical location, with parent binding and unique source identity. Define how a coarse heightfield query reports multi-valued/unsupported occupancy.
- Store sparse blocks/chunks with persistent seed/source revision and local update receipt. Shared chunk edge/ghost samples and ownership rules are deterministic; off-support unchanged. Missing block is unknown or an explicitly qualified filled/empty background, not a convenient assumed rock reserve.
- Distinguish geological operations from situated edits (actual natural collapse, erosion, extraction, digging/site preparation). Physical edits use native authorization, material, water and support constraints. A visualization-only cutaway must be explicitly presentation, never change geological stock.

**Native fixture gates:** real bounded patch containing smooth slope, known sharp crest/scarp and a feature that cannot be represented in heightfield (e.g. undercut with solid above void); query occupancy and surface intersections from known geometry, shared collar agreement, same source revision, repeat and stale/invalid. Test one local signed edit with dirty support/collar, unaffected neighboring chunks, exact restoration/replay. If donor cannot support actual overhang/volume, record failed capability and keep heightfield; don't claim it from a rendered triangle.

### TS06 — Feature-aware surface extraction and material-volume accounting

**Purpose:** the micro mesh must expose sharp rock rather than round corners or turn everything into jagged voxels, and its volume/material ledger must be defensible.

- Evaluate existing extraction method (surface nets, marching-cubes variants, dual contouring/Hermite or constrained hybrid where actually available). Do not adopt a fashionable algorithm blindly. Evaluate sharp corner/edge preservation and ambiguous cases with controlled known signed fields. If dual contouring is justified, use actual crossing/normal constraints, finite local solve, placement within cell bounds, degeneracy fallback and deterministic ordering; topology/manifold validity must be tested, not assumed.
- No global blur or normals averaging across geological hard edges. Sharp material/normal discontinuity retains its own normals/seam where geometry warrants; smooth surfaces receive smoothly interpolating normals. Keep actual topology and material source stable. High material density should not masquerade as additional rock volume.
- Patch volume accounting: distinguish discrete occupied cell/subcell volume, integrated reconstructed surface volume and uncertainty. When moving material use native model ledger, exact finite integer conservation where a qualified discrete occupancy scheme permits, otherwise explicit measured residual/error bounds and source/sink terms. Do not assert mesh triangle enclosed volume equals true physical mass, or count preexisting parent surface inventory twice. Geological event models with no volume conservation remain labeled proxies.
- A connected cavity is genuinely void and may alter water/access/support only when corresponding consumer supports it. A silhouette hole alone proves nothing about navigability, physics or light. Expected underground water/material/contact may be unsupported at first; no imaginary route through rock or auto-filled lake.
- Version source, geometry and derived caches; partial dirty signed chunks and necessary collar only. If a topology change needs local patch replacement, measure that bounded replacement; no global mesh regeneration. Geometry accepted by native occupancy/sample tests is projected through existing integrated host, never a standalone fake cave view.

**Tests:** known smooth sphere-like rounded field, sharp corner/edge and overhang/arch opening with a measurable void; appropriate native occupancy, manifold/orientation checks, no spurious self-intersection or seams between adjacent chunks, exact same sign revision. Compare crease location, volume/reference error, feature normal behavior, valid geometry/winding, bounds, throughput and local update size. Negative tests for unknown material and invalid patch crossing. Match parent/child collar, volume attribution and local existing land query. Useful snapshots retained only when they demonstrate actual difference. No terrain-shadow work in this phase.

**Gate:** bounded reusable volume patch preserves legitimate sharp features and supports validated occupancy/geometry, with an explicit interface to regional heightfield and material ledger. No whole-planet volume or claim of arbitrary underground civilization. Full mining/cave ecology/full volumetric hydrology remain gated on actual consumers.

## 6. LOD, authority and cross-scale admission

### TS07 — Shared projection, continuity and scalable presentation

- Separate **simulation resolution** (authorized physical field) from **presentation LOD** (what geometry is submitted for a view). Camera zoom may choose tessellation of the same existing state, never choose a different geological history, collision surface, water source, or stock. Coarse far representation may approximate relief by declared geometric error; it must preserve significant silhouettes and feature anchors, not silently lower a mountain that later grows under camera.
- Use stable region/chunk identities, deterministic shared boundary samples, feature-constrained simplification and explicit transition geometry/overlap convention. Avoid seams and popping on zoom, orbit, or switching tile resolution. Hysteresis/gradual transition where appropriate should not smear physical ridges or alter native queries.
- Keep near sharp rock and low-detail far peaks consistent across projection. Distinguish inherent geometric resolution limits, authored feature shape, shading normals, and materials; don't introduce noise just to hide triangulation. Baseline ink and material system remain selectable; later PBR/tone mapping/volumetrics plan stays parked.
- Use real world/region surface and current renderer. A camera-distance change must not trigger new geological events, regenerate full mesh or cause a stale terrain query. If a new tile/patch is loaded, recover exact source revision and admit/qualify boundary before presentation.
- Prioritize correct geometry and data flow over preoptimization. Sample performance and memory with fixed reference views, region extent/feature complexity and explicit update locality; distinguish software-browser measurements from actual handset. Optimize only actual bottlenecks. No return to shadow experimentation: default shadows off, choices retained.

**Tests:** fixed actual scene, near/far/top/rim silhouette views, orbit and repeated zoom across LOD boundaries, two region neighbors + local signed patch if qualified. Compare feature/world query invariants, same native state and material ledger, no cracks/regular sawtooth/popping, no fake geometry, update/draw/upload measurements and native/browser parity. Render evidence internally inspected, screenshots surfaced only when meaningful. Real handset acceptance separate from runner proof.

### TS08 — Cross-scale qualification and living-world handoff

The following must hold before DT005A accepts generated geography as an ordinary living world:
1. Stable macro feature/region identity, exact declared epoch/revision and boundary contract. Authored unknown ancestry valid.
2. Actual meso geometry resolves material/terrain features to declared precision where source supports it. Qualify a mountain crest and crater rim specifically: resolution-induced aliasing reduced without global smoothing, true high peaks and scarps retained, no unsupported claims when source lacks fine facts.
3. Volume/transfer history remains exact or explicitly modeled numerical bounds across refined nodes and patch handoffs. No duplicate source or inventory, no changing canonical height ledger on camera move. Earlier DT003A exact signed cut/fill unchanged.
4. Native surface/water/access/soil/material/support queries agree on the authority they actually consume, not separate visual projections. Fine occupancy support tested where admitted, with explicit fallback/denial otherwise.
5. Minimal bounded signed-solid/locality and collar proof for micro where appropriate (TS05/06). If genuinely unsupported and not required for the currently chosen inhabited region, record its capability as unavailable and park only volumetric-dependent actions. Do not block forests/game and ordinary settlement indefinitely on fully general caves, globe-wide voxel representation or calibrated rock physics. Do not falsely label a heightfield as a volume.
6. Existing warm woodland remains correct and no previous world history is overwritten. Fresh region enters through actual native adapter, not an authored view.
7. Exact deterministic native replay and affected browser/live receipts, stable chunk invalidation, actual feature geometry, explicit known limitations and source hashes. Human visual acceptance and private canonical adoption are separate.

## 7. Order, gates and continuity

This is a **dependency order**, not eight parallel lab projects. Keep visible work inside the existing integrated region runtime. Each arrow still advances one substantive frontier and must leave trustworthy source/evidence/next-step state. A legitimate negative qualification informs the next decision; no manufactured success.

| Placement in deep-time | Planned increment(s) | Exit |
|---|---|---|
| DT003B (complete) | Finite sourced volcanism, geological event history; reuse current representation. | Native material/source and geometry proof; no global smoothing. |
| DT004A preflight / DT004R0 (native complete) | TS01: actual source model, feature query and sharpness/uncertainty contract; select a native known sharp and smooth reference, actual crater/ridge comparison. | Source semantics and benchmark locked; old evidence exact. |
| DT004A implementation | TS03 minimal meso refinement as needed for actual surface and narrow-feature proof, TS04 matched water/erosion on actual terrain (stage as independent qualified increments). | Shape and meaningful drainage/erosion, conservative refinement ledger. |
| DT004B | Material/strata/exposure and support; TS04 consumers; no inference of physical strength or composition. | Actual resource/support distinction and declared queries. |
| DT004C | TS02 bounded atlas + TS03 shared resolution seams. | Two connected region windows and common feature/boundary/volume identity. |
| DT004R1 | TS05 signed-field donor recovery and bounded patch/collar/occupancy proof; TS06 feature-preserving contour and actual local volume/ledger qualification where supported. | Minimal tested micro capability or explicit bounded deferral if no required volume action is supportable yet. |
| DT004R2 | TS07 shared projection/LOD and TS08 integrated quality gate; finish any unresolved specific aliasing, not shadow/visual polish. | Native/browser/live crest and crater tests, actual geographic interface ready. |
| DT005A–C | Admit genuinely qualified geology/terrain to same living-world owners; explicit unknown/unsupported capability remains; compare landscape consequences, then transition to BIO01. | Native authored/historical and inhabited-world integration, no forced prosperity or optional perfection detour. |

Execution notes:
- TS IDs are subgates referenced by DT milestones, not a competing active frontier. At each milestone update [FRONTIER.json](FRONTIER.json), [DEEP-TIME.md](DEEP-TIME.md), and [CHRONICLE.md](CHRONICLE.md) with exact native source/evidence and next step. Use one current active plan. Do not advance a parked visual or private canonical track merely because the scale plan refers to it.
- Preflight record: source revision, feature support and actual model, legal uncertainty, intended scale, declared error tolerances, chosen matched control and negative case, affected downstream consumers. A scope reduction must state why and what capability remains unsupported.
- Qualification record: stable identity/epoch/source, measured feature heights and cross-sections, spacing/LOD bounds, native volume or water residual, boundary agreement, geometry/occupancy and signed-patch evidence if applicable, dirty locality, native/browser exactness where possible, runtime measurement limitations, live receipt if changed. Record rejected candidate algorithms and why. 
- Keep public computation scoped, no private writes/Actions or unauthorized source relay. No detached JIT; no broad regressions unless actual shared contract/release is affected. Preserve actual old warm witness and prior qualified geological histories.
- The only human visual requirement at this stage is that the physical terrain's intended forms are legible and not arbitrarily smoothed or tessellated. Materials, shading, terrain self-shadow and full volumetric rendering remain later explicit research with reasoned gates.

**Current status:** DT004R0/TS01 now qualified natively; DT004A/TS03 is the next arrow-authorized increment. Source/benchmark evidence is actual; no new physical refinement, occupancy or LOD gate is claimed complete.
