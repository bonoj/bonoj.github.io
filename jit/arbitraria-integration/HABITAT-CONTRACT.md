# BIO01A — native habitat response contract

One existing integrated living world and exact DT005C physical source, with a new explicitly scoped 60-model-day **fresh ecological experiment**. This is not a new terrain, simulation clock, uncalibrated material source or isolated visual laboratory. Historical source remains immutable; the previous DT005B and warm occupied entries are untouched. The actual plant representations are visual samples of native guild cover, not individual trees or population counts.

## Inputs and actual native owner

- [habitat-response-v1](capsule/environment/habitat-response-v1.mjs) derives grade from maximum cardinal rise/run of the exact 127² source nodes at 4m with actual 129² geological collar. Central nodes match exactly, no boundary material transfer. It measures centred local gradient, local convex relative position from the four neighbours in metres, and bounded directional illumination proxy from z-gradient. These are geometric/evaluative variables, not an inferred absolute sea-level elevation, treeline, active volcanism, solar shadows or calibrated geographic climate. Grade diagnostics gentle ≤.18 m/m and steep ≥.55; overlaps with moisture groups allowed. Basin steep 1,954/gentle 8,716, east 479/14,881, north 550/13,844, northeast 0/16,129.
- Existing native [landscape-site](capsule/environment/landscape-site.mjs) owns actual finite cell-centred water depth/flux and soil moisture **diagnostic**, never a second water store. Existing temperature/light and disturbance are declared interval forcing. No sediment transfer, material extraction, cave or cross-region water authority in this experiment.
- Existing five Sylva guild rate/optimum/span/turnover parameters remain the source. Opt-in habitat factors use distinct bounded grade/convexity, depth tolerance, moisture response, existing light/thermal and shade:
  - grade/depth fit = 1 − smoothstep(lo, hi, value); exposure fit = 1 − penalty × bounded convexity; moisture fit = clamp(actual diagnostic / declared threshold); directional illumination proxy = clamp(1 + .12 × dz/(1+grade), .88, 1.12), applied to declared light. Thermal fit uses prior guild optimum/span; shade as before.
  - habitat fit = slope × exposure × moisture × flood; suitability = habitat × thermal × illumination; stress = 1 − habitat × (.8+.2×thermal), bounded [0,1]. Turnover = prior rate × (1+.8×(1−suitability)) + declared stressLoss × stress². No real-world physiological rate claim. Thresholds are experimental shape parameters locked for this qualification, not calibrated species responses.
  
| Guild | Grade range (m/m) | Moisture fit saturation | Depth range (m) | Convexity penalty | Extra stress turnover per model day |
|---|---:|---:|---:|---:|---:|
| Willow | .28–1.05 | .62 | .12–.65 | .28 | .026 |
| Chestnut | .40–1.45 | .38 | .035–.30 | .18 | .023 |
| Rye | .23–.95 | .29 | .025–.24 | .12 | .023 |
| Sedge | .18–.78 | .68 | .16–.70 | .30 | .020 |
| Moss | .70–2.20 | .54 | .035–.40 | .35 | .013 |

The actual [ecology-site-v4](capsule/environment/ecology-site-v4.mjs) calls v3 unchanged when no habitat grid is supplied. Its opt-in cell operator retains the existing finite nutrient/space growth limit, decay from detritus into nutrient, environmental disturbance turnover, cover mortality into detritus, no added nutrients and no separate habitat pool. Per-day actual gain/loss/decay flux receipts and derived group means. Initiation is still equal native cover .02 per guild, nutrient 1, detritus .15 (1.25 equivalent per node), no new seed pool. Growth's existing .02 recruitment term is a proxy, not true reproduction; BIO01B will replace it with explicit establishment/propagule transfer. Existing harvest/crop modes unchanged for the old path; fresh experiments have zero admitted occupation, extraction, food stock or harvest. Current group suitability is sampled from accepted frame conditions/current cover, not a claim of exact retrospective integration input. Actual last flux is authoritative.

- [present-habitat-owner-v1](present-habitat-owner-v1.mjs) uses exact present packet/parent descriptor, one native owner, same causal scheduler. Independent experiment descriptor binds original geography and response/forcing policy. Matched uses two repetitions of the existing 30-interval calendar (first 12 days legacy matches original DT005B physical frame and environment SHA exactly). Drier control scales rain ×.30 and adds .003 to evaporation proxy; all other declared forcing unchanged. This is a changed-forcing control with actual zero finite standing water in this model, **not** a calibrated hot/arid climate. Parent mineral exposure never enters fertility response. 60 accepted daily barriers, terminal actual day60 12:00 (not frozen midnight or artificial light), no 61st physical step. The final half-day changes only actual clock/descriptor checkpoint, not prior physical results.

## Actual native comparison

All plant covers below are dimensionless nutrient-equivalent stand-in amounts; plant counts are **visual representative samples**, never native tree population estimates.

| Region / response | Day60 total tree cover | Steep mean tree cover | Gentle mean tree cover | Finite water m³ | Representative count |
|---|---:|---:|---:|---:|---:|
| historical / legacy / matched | 1025.41 | 0.06043 | 0.06436 | 15859.21 | 6,711 |
| historical / habitat / matched | 859.27 | 0.02466 | 0.05830 | 15859.21 | 5,593 |
| historical / habitat / dry | 127.71 | 0.00792 | 0.00792 | 0.00 | 1,029 |
| historical-east / habitat / matched | 956.10 | 0.02385 | 0.06073 | 11947.15 | 6,428 |
| historical-north / habitat / matched | 928.61 | 0.01952 | 0.05955 | 13126.61 | 6,233 |
| historical-northeast / habitat / matched | 990.07 | — | 0.06138 | 10241.64 | 6,729 |
| authored-control / habitat / matched | 859.27 | 0.02466 | 0.05830 | 15859.21 | 5,593 |

Basin matched input: steep/gentle tree-cover mean difference 57.7% (old operator 6.1%). Actual same weather/water depth through all checkpoints. Initially 4,787 representatives and .04 tree cover per node. Day60 habitat-aware 5,593 vs legacy 6,711 representative samples; same region under declared drier forcing 1,029 samples and actual water model storage 0. Northeast gentle geography supports more trees than basin despite matched weather; north/east are intermediate. Authored match exactly same physical cover/depth/plant hash despite descriptor/ancestry difference. No source material chemistry in current outcome and no implied volcanic fertility. Initial condition still uniform; sparse true establishment, spatial dispersal and succession follow BIO01B.

Native seven cases × day0/12/30/60 (28 checkpoint observations); exact native geometry source, habitat response in real finite guild pool, water and pool conservation, zero occupied/refunded stock, matched supplied proof, restored day30 exactly to day60, wrong response checkpoint refused, zero-resource/dry/flood/steep/ocean controls via the actual cell operator. Same physical hashes and all affordance hashes retained after terminal noon correction. [Initial native](https://github.com/bonoj/bonoj.github.io/actions/runs/53111723057) · [Terminal noon native](https://github.com/bonoj/bonoj.github.io/actions/runs/53112391272).
  
## Observation and progression

An opt-in actual integrated present-region host observes the same accepted native water/cover/geometry and Stratum guild representative sampler. Existing native terrain mesh UUIDs retained; plant chunks rebuilt only for changed representative IDs, per-plant local attributes updated otherwise; when an actual long time jump changes every chunk, all genuinely changed chunks may rebuild. No arbitrary tree placement, shadow, material or lighting redesign. Existing single causal calendar continuously samples actual solar time; explicit +1/+12 modeled days are forward-only commands, actual worker processes each barrier and reports progress, does not skip ecological history. The Habitat board shows actual group counts and mean cover/moisture; Compare board is static native matched day60 evidence, not an invented second sim. Geographic baseline remains linked and unchanged.

Next: BIO01B bounded establishment and propagation, explicit finite seeds, competition and local disturbance/recovery. Preserve previous matched states and opt-in scope, don't claim individual organisms, new food stock or soil chemistry until qualified.

[Current live witness](https://bonoj.github.io/jit/arbitraria-integration/living-habitats.html?origin=historical&experiment=habitat&v=4407a9a91ec13619385166c619af5cb44b516d0c) · [qualification receipt](evidence/BIO01A-native-habitat-response.json). Final target actual noon internally checked. Bounded fresh-only network retry reproduced source agreement after two injected HTTP503 failures. Public actual mobile profile cold loads 12.3s/12.8s; 11 active new files and 91 exact actual requested dependencies; 2,407 previous master blobs unchanged. Physical Android handset not accessed.
