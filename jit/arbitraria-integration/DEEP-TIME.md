# Deep geological time — autonomous advancement program

**Selected:** 2026-12-31 Eastern, following mechanical completion of AGR01–06. This is the detailed active plan referenced by [ROADMAP.md](ROADMAP.md) and [FRONTIER.json](FRONTIER.json). The human asked for mountains, craters, forests with game and a wider world whose geography gives settlements reasons to specialize, build, expand, ally and conflict. Geological history comes first. DT002A, DT002B and DT003A are qualified; DT003B is ready.

## 1. Recover the actual starting frontier

The original canonical plan is [DEEP-TIME.md](https://github.com/bonoj/Arbitraria/blob/main/programs/environment/DEEP-TIME.md), with initial design in [GEOLOGY.md](https://github.com/bonoj/Arbitraria/blob/main/programs/environment/GEOLOGY.md). Although that older document says planned/not activated, [TRACKS.json](https://github.com/bonoj/Arbitraria/blob/main/advancement/TRACKS.json) and the [deep-time chronicle](https://github.com/bonoj/Arbitraria/blob/main/advancement/tracks/deep-time/CHRONICLE.md) establish actual activity. The private frontier still labels its milestone DT001, but its latest successful work and next question are explicitly DT002. Reconcile from evidence, not the stale label; do not restart DT001.

| Original milestone | Actual receipt / present boundary |
|---|---|
| DT001 common genesis | Native run 52546774282 passed authored/generated queries, deterministic replay and invalid heat control. Generated terrain is a sinusoidal analytic proxy, not physical accretion. |
| DT002 body composition and per-field provenance | Native 52553995500, 52553995474, 52553995736, 52553995600, 52553995715 passed at source 44a5e9623b9a8a9f1b9c674d66f7efe3c4c8f996. Stable body ID, composition validation, field provenance and sensitivities; composition metadata is not yet a physical driver. |
| DT002 plate boundary kinematics | Native source 1b1c50ed6287a30f6943a1c43387365c789e2a19; stable plate/boundary IDs, convergence/divergence/transform, bounded amplitude, stationary negative; isolated kinematic proxy. |
| DT002 actual geological deformation | Native source **fc9c9103339dffe062a4f581c5eaba1657131d2c**; runs 52560678367, 52560678451, 52560678343, 52560678436, 52560678396 passed. Convergence maps to fold, divergence/transform map to fault, stationary no-op. Nonzero displacement and deterministic replay. Plate provenance still missing from geological feature record, divergence/transform insufficiently distinguished, no actual regional integration. |
| DT003–05 | Original design persisted: geological events, landscape maturation, inhabitation handoff. Do not claim executed volcanism, full impact history, mantle evolution, stratigraphic integration or generated civilized world from the plan. |

Exact source leads in the read-only canonical repo: environment/planetary-genesis.mjs (genesis), environment/tectonics.mjs (plateBoundary, tectonicEvent, applyTectonics), environment/geology.mjs, environment/region-genesis.mjs, environment/landscape.mjs, qualification/beyond/. The regional generator makes analytic relief; it is not a record of tectonic history.

Actual public settlement: [latest living release](https://bonoj.github.io/jit/arbitraria-integration/settlement-soilwork.html?v=a10067142eb9e378a936e803d970353a23e122aa), [AGR06B evidence](evidence/AGR06B-conserved-local-soil-work.json), [temporal architecture](TEMPORAL-ARCHITECTURE.md), [donors](DONORS.json). Existing public capsule has geological heightfield and feature ownership, native coupled hydrology, ecology and landscape, actual terrain affordances, physical tilth/soil work and Strand-local surface updates. These are valuable regional operators, not full planet geology.

**Authority and source visibility:** the active work is in the public execution branch, no private Actions, private writes or canonical adoption. Inspect original source and native receipts read-only. Reuse actual already-public qualified donors (including Beyond/Strand) and the public capsule where available. Private donor source is not authorized for public relay merely because accessible. Establish source visibility; where an indispensable private-only module cannot be reused from an authorized release, ask the human before relaying it or use an independent public-contract implementation from already approved interfaces. Do not start a paid-compute detour.

## 2. Scientific intent and boundaries

Produce deterministic causal geological histories whose present geography and material provenance are legitimate inputs to actual hydrology, ecology, access, construction, extraction and civilization. One geological body and one present-state query owner, not separate terrain generators whose names imply physics. Real differentiated mountain chains, rifts, craters, watersheds, coastlines, volcanoes, valleys and material exposures.

Two compatible entry paths:
- **Authored genesis:** supplied bounded landmass or region, explicit known geometry/composition/constraints and unknown ancestry. Validate supplied facts. No fabricated history or mandatory planetary simulation.
- **Historical genesis:** a supplied/seeded body, stable plate/feature history, advance dated geological events and subsequent landscape development, expose the same present query contract. A bounded analytic terrain may be an explicit initial prior, never described as physical accretion.

Both may undergo later geological changes. Preserve authored constraints except when an authorized event changes them. No calibrated mantle convection, orbital dynamics, exact thermochemistry, dense planet grid or scientifically predictive planetary physics required for this initial program. An unsupported capability stays unsupported, not inferred from a visually convincing mesh.

## 3. Shared architecture

The [feature-preserving multiscale geological terrain program](TERRAIN-SCALES.md) is the detailed companion for macro/meso/micro source, representation and projection. The DT003A handset review showed the need to keep geological high relief while eliminating resolution-induced rim serration. The 4m sampling grid and 1µm height quantization are distinct. No arbitrary smoothing or blanket tessellation. TS01–08 define the detailed gates; the DT004R milestones below integrate them without replacing the main geological advancement frontier.

### Geological owner and public query contract

Start with serializable state, explicit scale/unit/ancestry, immutable event identities and a versioned interface. Design to grow without a monolith.

- **Body descriptor:** stable ID, bounded radius/mass, composition, crust types, heat and volatile inventory/provenance per field. Unknown values are explicit and do not justify downstream physical claims.
- **Reference frame:** body frame, persistent region IDs, origin/extent, spacing, coordinate transform, adjacency and shared edge convention. Actual grid spacing belongs to descriptor, not a planet-wide constant. An atlas of regions need not all be loaded.
- **Plates and boundaries:** persistent plate identity, type/age/material, velocity and epoch frame; stable boundary IDs, participating plates, orientation and classification/version. Begin bounded local boundary segments with declared approximation; no promise of a complete global dynamic plate mosaic.
- **Geological event:** unique ID, kind, chronological epoch and declared duration, origin and support bounds; originating plate/thermal/volatile/natural-impact descriptors where applicable; proposed deltas, modeled source/sink or displacement budgets, provenance. Accepted receipt references actual affected fields/regions, dirty bounds, prior/next version and digest. Rejected/stale/duplicate events leave owner unchanged.
- **Spatial fields:** surface elevation, optional occupancy/SDF when qualified, coarse material/stratum and exposure, dated feature lineage, thermal/volatile indicators where modeled. Geometry is projection. No hidden terrain copy or decorative height offset. Return unsupported for fields not yet represented.
- **Present handoff:** exact body/region source and present epoch; query capabilities, geographic/height/material samples and boundary/water-interface provenance. Hydrology, soil, ecology, extraction, settlement access and support consume this authority. Unknown stratigraphy/tunnels/thermal properties remain explicit.

### Time and finite quantities

Use event-driven geological epochs with physical duration and resolution explicitly declared, distinct from local render time and civic intervals. Stable seed channels per body/feature/process. Integrate landscape evolution only where relevant; do not select a different random terrain at every event. Historical geological past and inhabited world join at a declared present epoch; later physical changes invalidate affected states rather than rewrite chronology.

Separate displacement, modeled material cut/deposit or volume, heat/volatile inventory, external sources/sinks. A heightfield fault/fold proxy is not automatically a closed mass model; either represent its boundary budget or explicitly limit the claim. Actual sediment redistribution must account for transferred modeled volume. Use geological height versus effective hydraulic bed distinctly (original [hydraulic geometry supplement](https://github.com/bonoj/Arbitraria/blob/main/programs/environment/HYDRAULIC-GEOMETRY.md)); don't erode fictitious hydraulic offsets. Never claim kilograms from visual materials.

### Integrated-world seam and scale

The current living engine uses the pinned A007-derived anchor, exact warm bridges and expected 127×127 source frame. It intentionally is not a generic geological import path. Do **not** swap new heights under existing occupied houses or change their past. Extend the region descriptor and warm-versus-fresh genesis seam explicitly, preserve old warm entry exactly. Historically generated geography becomes another actual world-state input to the same integrated engine, not a separate terrain site, a decorative demo or a competing owner. A new region may first be uninhabited and must receive any civilization through a real native genesis/admission sequence. Do not relocate prior 271 buildings or 27 actor slots onto newly generated land by fiat.

Separate body/macroscopic, regional/mesoscopic and local/situated coordinates. Macro fields can supply coarser topology and features; a local region samples declared high-resolution terrain with shared edge identity/provenance. No planet-wide dense 4m lattice. A bounded region may compile once at genesis; subsequent events invalidate local fields/chunks/consumers only. Reuse existing visual baseline and Strand-local update, avoid new root-level scene or broad re-render. [Visual revisit](VISUAL-REVISIT.md) remains parked, default shadows off. Small deterministic native fixtures are useful operator isolation, not new independent deployable projects.

## 4. Autonomous development sequence

Each item is one substantial scientific increment or can be divided/combined if evidence warrants. Not all stages simultaneously. Select from actual frontier, recover source, implement and qualify actual behavior, test controls and publish integrated world changes only where visible. If a hypothesis fails, persist negative result and a concrete revised next step rather than manufacture success. No arrow babysitting inside an increment.

### DT002A — Reconcile, qualify and extend geological provenance (native complete)

**Question:** Can existing dated plate deformation acquire durable causal provenance, shared authored/generated state and replay of actual successive events without unrelated field changes?

1. Read original exact source/receipts above, authorized public Beyond/Strand/regional/landscape inputs, current capsule geological owner, its events and present queries. Determine which code actually implements each interface, available public source provenance and qualification depth. Do not infer behavior from module names. Preserve old DT001/DT002 witnesses.
2. Reconcile stable body/region identity with authored and historical modes; preserve supplied facts, unknown ancestry, existing default fixture. Add smallest compatible versioned geological event/provenance schema, no arbitrary new world.
3. Actual plate event receipt retains left/right plate IDs, boundary id/orientation, velocity/relative motion, duration, classification, source and resulting feature link. Reject stale/duplicate, invalid ordering or unsupported bounds. Stationary is dated observation/no effect (where declared).
4. Same source and seed, two or three bounded multi-epoch histories: convergence versus stationary; replay both independently and compare exact inputs/outputs. Measure changed spatial envelope, stable feature lineage, order and proxy limitations. Label current divergence/transform fault equivalence explicitly until DT002B.
5. Persist exact source and evidence, actual native run and next frontier. If only metadata/interface changes, no fake visual build is required; if physical state visible changes, show accepted geography via current integrated region adapter, not a new world laboratory.

**Gate:** stable IDs, actual plate provenance in geological feature history, deterministic successive-event replay, stationary no inappropriate terrain displacement, unrelated fields preserved and explicit bound/approximation. Only then proceed to distinct kinematic deformation.

**Actual DT002A receipt (2027-01-01T03:08:00.095Z):** [evidence](evidence/DT002A-geological-provenance.json) · [native run](https://github.com/bonoj/bonoj.github.io/actions/runs/53079998183) · source `be85db74282c6f79fde42db1083e8b227e5ebb5f`. Added optional versioned stable body/region genesis facts and native owner plate-boundary admission, chronological feature and region linkage, actual velocity/normal/tangent, durations, bounded displacement, explicit previous-feature lineage and stationary observation. Matched existing analytic 127², 4 m regional prior: two 10,000-year convergence intervals changed 1,892 nodes each, peak incremental displacement 17.7273 m and 26.5910 m; stationary interval changed zero, full stationary control identical to source. Independent replay exact; old fold heights exact and default legacy canonical genesis/fault exact against pinned public owner. Ten admission negative controls rejected atomically plus three invalid genesis controls. Hydrology consumes resulting actual heights, residual 1.18e-10 m³. Divergence/transform distinct provenance but identical fault height hash, intentionally pending DT002B. No new art, browser build, private write or canonical adoption. This is provenance qualification of already-existing operators; actual world integration remains DT005 with visible new geography through existing regional seam.

### DT002B — Distinguish plate interactions; mountains, rifts and shear (complete)

**Question:** Can one evolving geological owner distinguish convergence, divergence and transform rather than classify them but use the same visual fault operation?

- Derive bounded amplitude/sign/orientation/support from relative motion and declared elapsed duration. Convergence shortens/folds/uplifts with a supported regional response; divergence extends/rifts/subsides or exposes crust; transform shears/repositions along boundary (horizontal-displacement field or conservative bounded remap where supported), not arbitrary vertical uplift just because a boundary exists. Pure stationary has no deformation. A transform need not create a mountain.
- Inspect exact Beyond/Strand primitives and qualify actual capabilities. A heightfield cannot magically represent true volumes, subduction, caves or sliding solid plates; document limits or supported proxy. Record explicit displacement/source boundary rather than imply all geometry conserves matter.
- Preserve plate/boundary identity and actual resulting terrain across events, e.g. early fold followed by cross-cutting fault/shear and stationary intervals. Stable parameter seed and event sequence, not per-step new random hills.
- Matched identical initial field and frame, convergence/divergence/transform/static controls, changed spatial extent and signed elevation/slope/displacement, shape continuity, declared budgets and replay. Check invalid boundary, unsupported region or stale event. Local multiple-epoch results compared with exact previous DT002.
- Actual integrated regional terrain projection for visible geography: native accepted mountain/rift/shear differences, no authored mountain meshes or separate visual site.

**Gate:** distinguishable accepted causal geographic/field responses through one authoritative geological state, stable topology/provenance, stationary no inappropriate surface change, honest approximation. No claim global plate topology or mantle convection.

**Actual DT002B receipt:** [native/browser/live evidence](evidence/DT002B-distinct-tectonics.json) · [integrated geological region](https://bonoj.github.io/jit/arbitraria-integration/geological-region.html?v=26e3ab2e1d3cf2071e505b309f0d34d37898bb20) · [native](https://github.com/bonoj/bonoj.github.io/actions/runs/53080930161) · [browser](https://github.com/bonoj/bonoj.github.io/actions/runs/53080930163). Same actual 504m region's analytic initial prior: compressive fold/upward ridge +45.854 m max, divergent trench −48.999 m min, horizontal transform displacement 21.053 m max with actual remap of inherited relief, flat terrain under pure shear exactly unchanged. Later cross-cutting transform of earlier ridge changes 3,769 nodes, then stationary observation changes none; actual feature causes retained. Fixed one-micrometre height lattice resolves native-browser transcendental roundoff without changing legacy DT002A canonical result. Six histories, exact native repeats; identical browser height SHA, full native 16,129 vertices, max GPU-buffer height error under 2µm, in-place Strand updates (up to 72 of 169 chunks, no ground rebuild), reclip actual water on shoreline changes, same renderer/camera/ground materials. No plants, actors or buildings fabricated before ecological/civic admission. Existing warm entry separately smoke-qualified at day87. New world input is a native regional geological comparator, not yet the full DT005 coupled living region. Shadows remain off. Distinct response is an explicit bounded regional approximation, not conservation of crust, mantle physics, or volumetric rock. Cache-keyed owner module qualifies after prior live rollout.

### DT003A — Natural impact events and crater/basin history (complete)

**Question:** Can a dated bounded natural impact create an actual crater/basin and material history in existing land, rather than a decorative crater stamp?

- Common dated geological feature event contract for local excavation/deposition and finite external arrival/source. Recover existing Beyond impact/fault/fold and signed terrain operators; qualify real geometry and material proxy.
- A natural planetary event has stable event ID, deterministic seed, epoch/location and bounded size/energy proxy/support. Excavated/deposited modeled volume or material inventory explicitly reconciled: crater depression, rim and bounded ejecta, explicit external addition/export if modeled. Reject invalid bounds, stale event, unsupported scale. Natural planetary history only, no weapon/targeting simulation or calibrated shock dynamics.
- Persist dated impact feature, material mixing/exposure or explicit unsupported fields. Later geological/erosional event changes that actual terrain. Matched same source with and without impact, two bounded proxy scales, later deformation control; compare geometry, lineage, material budget, locality, accepted/rejected states, deterministic replay.
- Show actual altered land and basin through integrated world projection. A basin may remain dry until hydrology actually fills it.

**Gate:** genuine terrain cut/deposit and dated crater lineage, untouched outside support, exact declared budget, later event preservation. No named-world templates or compulsory lake.

**Actual DT003A receipt:** [native/browser/live evidence](evidence/DT003A-natural-crater-history.json) · [integrated world crater](https://bonoj.github.io/jit/arbitraria-integration/geological-region.html?case=impact-large&v=2a6a054653a2f70380adb8844cdbcbda60ea9773) · [native](https://github.com/bonoj/bonoj.github.io/actions/runs/53081957579) · [browser](https://github.com/bonoj/bonoj.github.io/actions/runs/53081957557). One actual existing opt-in geological owner, new natural-history event from explicit fictional shape inputs, fixed micrometre lattice and interior-node basis. Same DT002B cross-cut terrain, two different bounded craters: 26m and 52m radius with 9m and 19m cut at centre. Exactly 398,081,324 / 3,362,608,816 signed height quanta removed and returned to rim/apron (6,369.301184 / 53,801.741056m³), zero net; actual signed triangle integral zero, no change outside collar. High rim increments +6.55317 / +14.002953m. Natural source ID, body/region, seed, epoch, previous tectonic observation, sparse actual transfers and material-unknown receipt persist atomically. Eleven invalid, stale, duplicate, unsupported external-material controls denied; authored flat surface control centre 15→6m. Large crater centre 9.5→−9.5m and actual native stored water ~6.9cm after four matched rain steps, not ocean or forced lake. Later uplift modifies that exact terrain and preserves original crater ledger, centre rises to 6.9m, distinct matched later-no-crater result. Native deterministic replay, legacy DT002A/DT002B requalified. Existing world renderer v20 uses identical terrain and Strand local projection: same 16,129 vertices, all hashes exact, <2µm float buffer error, 34 of 169 chunks changed switching between crater sizes, no ground rebuild. No geology-specific visual meshes or fabricated flora/buildings. Shadows off. No predictive impact dynamics, projectile/energy parameters, arriving material mass, density, compression or chemistry modeled. This is fictional, local, accounted geometry rather than physical collision simulation.

### DT003B — Sourced volcanism and optional cryovolcanism (next)

**Question:** Can thermal/material/volatile conditions permit or deny real depositional and landform changes?

- Finite magma/thermal source proxy, persistent vent/event ID, actual available inventory, bounded heat/material transfer; absence or exhausted source denies eruption. Tectonic origin used only where qualified; other declared sourced vents/hotspots may exist, not every volcano belongs to a plate boundary.
- Model bounded eruptive deposition/uplift, collapse/caldera or intrusive/exposure effects where supported; explicitly accounted quantities. Heat/material/source metadata is distinct from physically computed thermal evolution. No guessed true temperatures, phase chemistry, eruption scale or geotechnical strength.
- Optional cryovolcanic mode: explicit volatile-rich body/source, bounded heat/pressure and available material/phase-dependent deposit. Dry or unavailable source denies. Cryovolcanism is separate from glacial erosion. On an ordinary Earthlike inhabited region it may be absent; don't force it. If current proxy insufficient, keep as later qualifier rather than prevent ordinary landscape emergence.
- Matched sourced/unsourced, finite repeated depletion, volatile-rich/dry, stationary/no-event controls, stale and invalid cases, accepted feature/material/deposit lineage, geometry locality, replay. Actual visible features in same integrated runtime when supported.

**Gate:** finite source event changes actual geological state and material query, absence denies, no invented endless deposit. Deferred capability explicitly recorded.

### DT004R0 — Source-qualified feature resolution preflight (TS01)

After DT003B, recover exact event/feature support, known versus discrete-only geometry, body/atlas frame, material/volume provenance, and actual Beyond/Strand source. [TERRAIN-SCALES.md](TERRAIN-SCALES.md) specifies TS01–08 in detail. Lock a known smooth control, narrow sharp crest/scarp control and actual DT002B/DT003A ridge/crater comparisons, with declared numerical/feature/volume error tolerances before experimentation. Preserve native prior samples and history; unknown authored fine shape remains unknown. Distinguish legitimate geological discontinuity, spatial sampling, topology, and shading.

**Gate:** source-query and feature constraints, resolution/error semantics and matched benchmarks recovered. No new visual polish project or arbitrary replacement mesh.

### DT004A — Landscape maturation, erosion and connected water

**Question:** Do geological mountains, valleys and basins mature through weather/water/erosion into consequential geography?

- Execute TS03 conservative feature-preserving meso refinement and TS04 common physical terrain consumers as affected by the actual source and erosion/water proof; advance in bounded increments, not prerequisite perfection. Exact coarse anchor/volume constraints, actual crest/rim recovery and no camera-dependent native ground. Refine the actual source where supported, never infer missing fine geology from a decorative mesh. See [multiscale plan](TERRAIN-SCALES.md).
- Recover existing native geology, waterModel, livingLandscape/soil moisture diagnostic, coupled erosion/redistribution, Strand local updates, Crucible shallow-water and true-flat hydraulic research. Regional water uses actual geological surface, ocean boundary, connected catchments, retention, flux, sources/export/evaporation. Separate explicitly authored hydraulic offsets from physical erodible height; no randomized fake slope.
- Advance bounded landscape epochs under declared forcing/resolution. Finite transported/deposited sediment or explicit external terms; weathering, material exposure and slope/depression history respond to real event sequence. Coarse watershed maturation acceptable; glacial processes and long climate feedback are future refinements where justified.
- Same geological histories and forcing with erosion off/on, rain/no rain, closed/obstructed basin, same flat and declared-offset controls; compare exact terrain and water budgets, drainage topology/plateaus, erosion/deposition lineage, accessible pass/valley, actual retention. A crater can fill into a lake or remain dry according to actual source/budget; no authored blue tape.
- Native control and exact state replay, conserved modeled sediment/volume and water, affected dirty field/chunk proof. Actual integrated terrain/water projection using same source, not arbitrary visual river geometry. No terrain-shadow work.

**Gate:** geological events produce differentiated surface/drainage and progressively mature terrain with explicit water/sediment budgets; actual dry/wet alternatives and watershed access meaningful. TS03/04 qualification preserves genuine crest/rim relief and reduces discretization artifacts, does not invent peaks, exposes remaining resolution/volume errors, and establishes same native geometry for water/access. Record unresolved plateau/subcell flow cases.

### DT004B — Material/stratigraphic exposure and resource affordance

**Question:** Does geological ancestry constrain what can be found, extracted from or built upon a place?

- Follow TS04: material exposure and actual support/access query respect authoritative resolved terrain, physical changes and scale/capability, not presentation LOD.
- Minimal stable material/stratum/feature query from actual ancestry: e.g. lithology classes, bounded modeled deposits/exposures and soil/weathered layers, finite units and unknowns. Heightfield cannot claim caves, overhangs or real strata thickness when unsupported; later volumetric capabilities must actually be qualified.
- Composition/event/deposition/erosion provenance influences actual resource zones. Impact may mix/expose layers; volcanic/sedimentary deposits source lineage. No arbitrary rare ore from color; no guaranteed abundance, mining yield, true strength or geochemical accuracy.
- Consume geographic resource/access/support eligibility and finite stock through existing land/custody/construction contracts. Actual extraction must debit authorized stock, leave real depletion and not create a second inventory. A land offer may reject uncertain substrate, impossible slope or unavailable material. No renderer grant.
- Matched two histories with same observer/request: different material exposure/affordance; finite stock and unknown/stale/invalid requests; stable material/feature IDs, source query and local invalidation. If only query changes, native proof sufficient; visible differential resource exposures use current world projection and provenance.

**Gate:** geology is a source of actual material and support/access asymmetry, not just landscape form. No calibrated geological prospecting or real structural design.

### DT004C — Bounded connected atlas and scale interface

**Question:** Can same portable geological state inhabit >1 connected region without seams/duplicate world authority or an impossible dense grid?

- Execute TS02 macro/connected atlas and TS03 shared resolution seams from [multiscale plan](TERRAIN-SCALES.md); same macro feature crosses bounds without independently generated rim/ridge or duplicated material.
- Recover reference frame and 504m local scene assumptions. Define body/atlas descriptors, stable region IDs, world coordinates/transforms, adjacency and shared boundary convention. Initial small connected set of actual differentiated regions; sample the same larger geological fields across shared boundaries. No anonymous independent per-region seed stitching.
- Epoch touches explicit spatial envelope and respective query revisions; region edge/material/height identity cross-query stable. Coarse macro geological relief/material can inform meso/local source resolution with declared interpolation/provenance/error. At first a minimal connected descriptor set suffices; no global terrain allocation.
- Query distant region without allocating all local detail, compile one local region at bounded resolution with same Strand contract. Cross-boundary water/routes only if actual connected owner is qualified; otherwise declared boundary and unsupported cross-flow, no silent loss/duplication.
- Matched adjacent and overlapping edge query, stable feature spanning bounds, actual event dirties only related regions, coordinate-transform consistency, no duplicate material/volume, unsupported/out-of-bounds rejected. Render actual region/edge or connected view in current runtime where appropriate.

**Gate:** connected bounded atlas with persistent differentiated regions, consistent query boundaries and clear multiscale projection. No assertion every region simultaneously inhabited or planetary hydrology solved.

### DT004R1 — Situated signed-solid / local terrain representation (TS05–06)

Recover actual Abyss/Strand signed-field capabilities, not merely the existing heightfield update wrapper. Qualify bounded native signed local solids/voids and a collar shared with the meso surface. Test legitimate sharp edges and smooth curves, actual undercut or other multi-valued surface where supported, local chunk invalidation, occupancy/material transfer and conservative or explicitly bounded volume accounting. Compare actual extraction algorithms using measured feature preservation and topology, not arbitrary visual smoothing. Reuse the current integrated host. Do not reauthor a separate volume engine or relay unapproved private source. If a needed micro capability cannot be qualified, persist a specific negative and deny only dependent actions. Ordinary heightfield living regions need not wait for globally general caves.

**Gate:** bounded micro contract and actual tested signed-solid/occupancy/geometry where available; explicit unsupported capabilities; one authoritative patch, shared collar/debit semantics. No competing volume owner, fake cave or full-world volumetric allocation.

### DT004R2 — Cross-scale feature, continuity and LOD gate (TS07–08)

Use native/browser matched checks across actual macro region seams, conservative meso refinement and a qualified local patch if admitted. Retain true peaks/scarps and rim shape while removing sampling-induced serration. Compare actual geometry at matched camera/LOD and fixed native queries: crest height/location, cross-section, error, signed ledger, seam identity, water clipping, occupancy/contact, spatial update size. Validate recognizable sharp and smooth controls. Camera may change submitted tessellation, never native history, ground contact, water or material. Keep existing warm region and prior qualified craters intact. No global smoothing, isolated project, universal dense grid, or shadow iteration.

**Gate:** [TS08 checklist](TERRAIN-SCALES.md#ts08--cross-scale-qualification-and-living-world-handoff) satisfied for the capabilities actually handed to DT005; unknown volume/material or unsupported microscopic action explicitly unavailable. Human visual acceptance separate from actual native/browser/live proof.

### DT005A — Geological present-state adapter into the integrated world

**Question:** Can historical geography enter the actual environmental/settlement runtime as an authorized present regional state, without modifying built woodland history?

- Recover DT004R source-qualified scale/feature/occupancy and geometry ledger receipts; consume the same authoritative fields, not independent camera or render LOD. Unqualified volumetric capabilities remain unavailable.
- Generalize minimal versioned region/environment descriptor and strict warm recovery vs fresh genesis input. Preserve exact existing warm bridges and source hashes. New world ID/epoch/frame/region size/spacing/finite fields, query capability and source/version proof. Same native domain contracts/scheduler/renderer; no duplicate clocks, inventories, identities or scene-state authority.
- Explicitly identify hardcoded frame/anchor assumptions and reconcile them only as necessary. Warm old woodland remains playable unchanged. New geological region starts uninhabited or from explicitly authorized initial conditions; no legacy population/buildings automatically transferred. Bodies/regions share entry contract, not histories.
- Feed actual present geology/material/height into hydrology/ecology and land/access/resource queries. Matched authored vs historical input through same interpreter; authored terrain retains unknown ancestry. Actual water/contact/soil queries respect scale and capability.
- Test valid/invalid or stale handoff, old warm exact baseline pinned, native environment replay, version/hash and coordinate identity, relevant local terrain/water/observer browser behavior. No detached world demo, separate JIT, or no-op renderer masquerading as integration.

**Gate:** at least one historically generated present region and an authored-path comparator enter same integrated owner/query/projection seam. Original woodland immutable. New geography legitimately supplied; no fake civilization.

### DT005B — Geography earns its consequence in habitation

**Question:** Do different actual geological regions create different ecology, resource and settlement affordances through the same engine?

- Reuse native environment/guild/ecology and land/route/occupation/admission machinery. Same explicit social policy/seed/population budget against different generated landscapes, actual water access, grade/wetness, forest/habitat, material exposure, actual feasible land and corridor access. Compare a mountain pass, crater basin/lake, mineral-rich volcanic region and river/forest or barren alternative, selected by data not handcrafted guaranteed outcomes.
- Where civilization fresh genesis is qualified, use legitimate site selection/occupation proposals and real acceptance/rejection. A place may fail to support settlement. If warm-only civic entry blocks fresh history, report actual environment/affordance result and qualify minimal fresh civ interface rather than invent legacy data. Do not claim all social economy integrated in geology program.
- Native matched differences, source identity, measurable environmental/land/route/resource implications, actual visual region/observer alongside the integrated world. No invented buildings, game spawns or war. Prepare stable inputs for subsequent BIO01/CIV01 and durable next frontier.

**Gate:** actual geological history changes downstream native affordances and at least one inhabitable geographic region is genuinely available to subsequent ecology/civilization. Explicitly record meaningful divergence or rejection, native data/material/land/water/provenance. No forced happiness or prosperity.

### DT005C — Consolidation and handoff

- Reconcile DT001–05 native results and actual code/owners, public source/dependency manifest and previous exact witnesses. Document unsupported geological physics (planetary, volumetric, cryovolcanic or cross-region water as applicable) rather than extend indefinitely. Record durable current regional state and actual reproducibility.
- Confirm new region is input to existing world machinery and old woodland remains exact; no competing state ownership. A user can inspect the qualified region, and ordinary development continues on same interfaces. Test affected cross-owner contracts at this genuine handoff; do not rerun unrelated completed agriculture/actor/optics suites as ritual. Human visual acceptance and private adoption are separate, no automatic merge.
- Recommend wild ecology BIO01–05 next, then regional specialization and Mythogenesis. If a real later geological capability blocks a needed downstream action, reopen narrowly rather than hold development hostage to an ideal planetary simulator. Update [ROADMAP.md](ROADMAP.md) and frontier; ask for direction only for meaningful scope choice.

## 5. Qualification and continuity

**Per-increment preflight:** exact source and approval/public provenance, input mode/revision, ownership, units/scales/limitations, changed contracts and immediate consumers, discriminating matched control and negative case. Use same initial conditions except explicitly changed mechanism. Fixed geography/cohort or matched cell comparisons where active set shifts; do not compare incompatible histories as if causal.

**Native:** exact deterministic replay and proof digest, stable IDs and monotonic chronology, accepted/stale/invalid control, stationary/unavailable source negatives, geometric queries finite and bounded, conservation where actually modeled, no dual water/material/terrain authority. Measure changed spatial envelope/resolution and runtime. Explicitly distinguish proxy displacement and real modeled conserved transfer.

**Integrated browser:** exact accepted world/feature/query source and actual render, mobile-width controls, same owner through local edits, physically meaningful terrain/water/access/geometry and contact, target tests and genuine local performance observations. Independent browser and native state/digest equality where relevant. Screenshots only when they answer a real inspection question, inspect internally. Do not claim handset performance from runner. No unrelated shadow or visual redo.

**Public relay:** use public execution branch, exact scoped new release to public master only for qualified runtime, independently verify bytes and actual usable entry; no private writes/Actions, no closure recopy or hidden private donor export. Metadata-only scientific work can persist native proof without gratuitous deployment. Each increment chronicled with why, actual results, limitations, source pins, test/deployment receipts and next frontier. Separate native qualification, visible usability, human acceptance and canonical adoption. Actual completion not workflow submission.

**Cold entry:** read [ROADMAP.md](ROADMAP.md), [FRONTIER.json](FRONTIER.json), this active plan, [DONORS.json](DONORS.json) and current [CHRONICLE.md](CHRONICLE.md) entry; inspect relevant code and exact prior evidence. Original private deep-time frontier/chronicle are evidence to reconcile, not a competing active frontier. Public continuation machinery remains the normal engineering workflow.

**Ready:** DT003B is the next arrow-authorized increment. DT003A native crater history is qualified through the existing geological region input and renderer; living woodland remains independently available. Proceed after human direction.
