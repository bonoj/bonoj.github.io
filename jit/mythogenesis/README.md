# Mythogenesis

**Entry: Mythogenesis.** A JIT creative and technical laboratory for generating coherent fictional worlds; Battle Wars is its deadpan reference franchise, not a separate venture bay.

## Cold boot
Read [CONJOINER.json](CONJOINER.json), resolve the exact pinned manifest in bonoj/Conjoiner and verify member blobs; read CORE, ROUTES and WORKSPACE at that ref. Then read [MYTHOS.md](MYTHOS.md), [ENGINE.md](ENGINE.md), [PROGRAM.md](PROGRAM.md) and [CHRONICLE.md](CHRONICLE.md). Follow Sanctum, Gate and the JIT index for actual publication. Preserve other JIT experiments. No private inputs or credentials in this public source.

## Frontier
M0053 — [Inhabitant continuity](evidence/M0053.json): isolated engine 0.10.0-continuity, bounded individual representation, age-constrained reproduction, adult recognition, local affiliation and migration coupling. Seed 52 eight-place 160-tick generation yields 43 living people, 511 encounters and six memory generations; full long-world replay outstanding. Matched seed 53 three-place 120-tick comparison validates/repeats, 17 living versus zero, 175 versus 11 encounters, four verified actor packets, validated historical branch. Original engine preserved. Next M0054 — inhabitants in relation: read a living late-history specimen and exercise existing actor-local perspectives and actual encounter/action affordances; select a concrete missing interaction or membership/authority mechanism based on the observed world, not a wholesale Commons merge. No frontend.

Optional sideload: [The Mythogenic Method](METHOD.md) — fictional creative school and self-mythologizing movement, parked at M0002; engine-first frontier unchanged.

[UNIVERSAL](../universal/README.md) · [Program](PROGRAM.md) · [Chronicle](CHRONICLE.md)

## Headless operation
From `jit/mythogenesis`: `node cli.mjs generate config.json > world.json`; config example `{"seed":7,"places":6,"ticks":100}`. `node cli.mjs validate world.json`; `node cli.mjs query world.json selector.json` (e.g. `{"type":"why","key":"entity:C:I3:I4","limit":20}`). `branch`, `diff`, `replay`, `names` also supported. `node test/corpus.mjs checks` or `node test/corpus.mjs 0 100 100 4`; `node test/resources.mjs 0 12` for current matched comparison. Branch accepts `resource: "material"` as well as default food capacity. Core library and test function bodies actually executed in V8; native Node wrapper path not tested. [Evidence](evidence/M0004.json).

M0007 queries include `{"type":"commitments","id":"I2"}`. Run `node test/negotiation.mjs 0 12` and `node test/commitments.mjs` for current probes; native Node invocation untested.

M0008: `node test/sites.mjs 0 12`; query `{"type":"significance","id":"S:P3:P4","limit":100}`. Genesis `sites:false` disables the new layer; historical branch `{mode:"historical",action:"reopen",a:"S:P3:P4",tick:40}` temporarily opens a restricted site. Native Node invocation untested.

M0009: `node test/culture.mjs 0 12`; query `{"type":"memory","site":"S:P1:P2"}`. `culture:false` disables teaching, witnesses and custody transfer together. Native Node wrapper untested.

M0010: `node cli.mjs project world.json selector.json` (e.g. `{"id":"S:P1:P2","genre":"space","limit":24}`), `node cli.mjs verifyProjection world.json dossier.json`, `node test/projection.mjs`. Actor mode uses `{"id":"A1.1@12@38@87","mode":"actor"}`. Native Node wrapper not independently executed.

M0011: `node cli.mjs sceneContext world.json selector.json`, `node cli.mjs proposeScene world.json selector.json`, `node cli.mjs checkScene world.json proposal.json`; selector contains `site`, two `actors`, optional `genre`. `node test/scenes.mjs`. Native Node wrapper untested.

M0012: query `{"type":"encounters","id":"S:P1:P2"}` or `{"type":"heard","holder":"A1.1@12"}`; `node test/encounters.mjs 0 12`. Set `encounters:false` for matched control. Native Node wrapper untested.

M0013: query `{"type":"stances","holder":"A1.1@12"}` or `{"type":"testimony","holder":"A1.1@12"}`; `node test/perspectives.mjs 0 12`. Set `perspectives:false` for compulsory exchange control. Native Node wrapper untested.

M0014: query `{"type":"petitions","site":"S:P1:P2"}`, `{"type":"charters"}` or `{"type":"reviews"}`; `node test/politics.mjs 0 12`. Set `politics:false` for matched control. Native Node wrapper untested.

M0015: `node test/substrate.mjs` for cross-domain composition fixture; native module invocation not tested.

M0016: `node test/composition.mjs` exercises dependency composition and independent generated archive histories; native Node invocation not verified.

M0017: `node test/compiler.mjs` exercises the shared world compiler in an independent domain; native Node invocation not verified.

M0018: `node cli.mjs inspect world.json selector.json` (e.g. `{"id":"P2","limit":8}`), `node cli.mjs verifyInspection world.json packet.json`, `node test/inspection.mjs`. Native Node invocation not verified.

M0019: `node test/manifest.mjs` executes the manifest audit; library entry is `bindUniverse(manifest,registry)`. Native Node invocation not verified.

M0020: `node test/transfer.mjs` exercises manifest-bound reusable mechanisms; native Node invocation not verified.

M0021: `node test/graph.mjs` exercises graph composition; native Node invocation not verified.

M0022: `node test/morphogenesis.mjs` exercises adaptive topology and stress controls; native Node invocation not verified.

M0023: `node test/economics.mjs` exercises the matched policy audit; native Node invocation not verified.

M0024: `node test/discovery.mjs` executes the factorial, provenance and energy audit; native Node invocation not verified.

M0025: `node test/epistemic.mjs` exercises matched search and information-loss interventions; native Node invocation not verified.

M0026: `node test/consequences.mjs` exercises actor packets and matched information interventions; native Node invocation not verified.

M0027: `node test/adjudication.mjs` exercises competing policies and decision receipts; native Node invocation not verified.

M0028: `node test/lineage.mjs` exercises root-aware voting and matched misinformation; native Node invocation not verified.

M0029: `node test/trust.mjs` exercises predictive calibration, persistent false-report campaigns and frozen-prior comparison; native Node invocation not verified.

M0030: `node test/inquiry.mjs` exercises five policy arms; native Node invocation not verified. Executed evidence split into three segments and consolidated.

M0031: `node test/epistemic-agency.mjs` exercises matched resource ceilings, exclusive action receipts and actor budgets. Native Node invocation not verified.

M0032: `node test/situated-choice.mjs` exercises seven policy arms across matched scarcity and misinformation histories. Native Node invocation not verified.

M0033: `node test/valuation.mjs` audits fixed versus learned valuation, exhaustive candidates, delayed outcomes and historical scarcity. Native Node invocation not verified.

M0034: `node test/credit.mjs` audits independent learning gates, recent feedback, censoring and matched observation counterfactuals. Native Node invocation not verified.

M0035: `node test/labor.mjs` audits paid requests, service provenance, recipient decisions and collective accounting. Native Node invocation not verified.

M0036: `node test/reciprocal.mjs` audits utility, escrow and local responsiveness. Native Node invocation not verified.

M0037: `node test/contracts.mjs` audits offers, acceptance, bilateral credits and escrow. Native Node invocation not verified.

M0038: `node test/obligations.mjs` audits closure, estate redemption and obligation resolution. Native Node invocation not verified.

M0039: `node test/institutions.mjs` audits institutional identity, voluntary membership, authority, pooled settlement and participant loss. Native Node invocation not verified.

M0040: `node test/succession.mjs` audits service-credit novation, reserves, orphan recovery, creditor succession and insolvency. Native Node invocation not verified.

M0041: `node test/collective.mjs` audits formation, membership, funding, representation assent, competing offers and service liability novation. Native Node invocation not verified.

M0042: `node test/institution-reciprocity.mjs` audits contributions, negotiated coverage, commitment closure, patronage and distributed burden. Native Node invocation not verified.

M0043: `node test/temporal.mjs` audits service lots, netting, reservations, expiry and delayed novation. Native Node invocation not verified.

M0044: `node test/institution-memory.mjs` audits bounded memory, demand signals, adaptive terms, and protected surplus returns. Native Node invocation not verified.

M0045: `node test/institution-reliability.mjs` audits disclosure, bounded audit throughput, estimate provenance and actor packet scope. Native Node invocation not verified.

M0046: `node test/institution-inquiry.mjs` audits source-local evidence, inquiry choice, expenditure, forecast provenance and protected reserves. Native Node invocation not verified.

M0047: `node test/institution-epistemic-value.mjs` audits pending decisions, deadline-aware information value, protected inquiry costs, evidence reuse, timing and historical replay. Native Node invocation not verified.

M0048: `node test/institution-evidentiary-coverage.mjs` audits scope registration, conditional information value, disconfirmation, source costs, invalidation, actor-local packets and historical replay. Native Node invocation not verified.

M0049: `node test/institution-distributed-evidence.mjs` audits coordinated query bundles, local consent, binary scopes, completeness, invalidation, costs, packet boundaries and historical replay. Native Node invocation not verified.

M0050: `node test/institution-relational-routing.mjs` audits bounded paths, relay consent and scope, local testimony, costs, historical replay and controlled route loss. Native Node invocation not verified.

M0053: `node test/continuity.mjs` reproduces the smaller matched audit; native Node invocation untested. Import `src/engine-continuity.mjs` for the isolated derivative; legacy CLI remains on original engine.
