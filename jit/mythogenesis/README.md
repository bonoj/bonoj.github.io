# Mythogenesis

**Entry: Mythogenesis.** A JIT creative and technical laboratory for generating coherent fictional worlds; Battle Wars is its deadpan reference franchise, not a separate venture bay.

## Cold boot
Read [CONJOINER.json](CONJOINER.json), resolve the exact pinned manifest in bonoj/Conjoiner and verify member blobs; read CORE, ROUTES and WORKSPACE at that ref. Then read [MYTHOS.md](MYTHOS.md), [ENGINE.md](ENGINE.md), [PROGRAM.md](PROGRAM.md) and [CHRONICLE.md](CHRONICLE.md). Follow Sanctum, Gate and the JIT index for actual publication. Preserve other JIT experiments. No private inputs or credentials in this public source.

## Frontier
M0011: [scene proposals](src/scenes.mjs) validate structured actor assertions and first memorial visits on sandbox state; [evidence](evidence/M0011.json) five accepted pairs in two of twelve terminal worlds, 25 rejected mutations, ten denied terminal actions, positive earlier-tick action witness. [Creative reading](evidence/M0011-reading.md). Engine and projection unchanged; no physical meeting or free-text validation claimed. Next M0012 when authorized: discover encounters across time, explicit contact and communication transitions, witnessed exchanges changing actor knowledge without requiring agreement; maintain noncanonical proposals separate from accepted interventions. No UI required.

Optional sideload: [The Mythogenic Method](METHOD.md) — fictional creative school and self-mythologizing movement, parked at M0002; engine-first frontier unchanged.

[UNIVERSAL](../universal/README.md) · [Program](PROGRAM.md) · [Chronicle](CHRONICLE.md)

## Headless operation
From `jit/mythogenesis`: `node cli.mjs generate config.json > world.json`; config example `{"seed":7,"places":6,"ticks":100}`. `node cli.mjs validate world.json`; `node cli.mjs query world.json selector.json` (e.g. `{"type":"why","key":"entity:C:I3:I4","limit":20}`). `branch`, `diff`, `replay`, `names` also supported. `node test/corpus.mjs checks` or `node test/corpus.mjs 0 100 100 4`; `node test/resources.mjs 0 12` for current matched comparison. Branch accepts `resource: "material"` as well as default food capacity. Core library and test function bodies actually executed in V8; native Node wrapper path not tested. [Evidence](evidence/M0004.json).

M0007 queries include `{"type":"commitments","id":"I2"}`. Run `node test/negotiation.mjs 0 12` and `node test/commitments.mjs` for current probes; native Node invocation untested.

M0008: `node test/sites.mjs 0 12`; query `{"type":"significance","id":"S:P3:P4","limit":100}`. Genesis `sites:false` disables the new layer; historical branch `{mode:"historical",action:"reopen",a:"S:P3:P4",tick:40}` temporarily opens a restricted site. Native Node invocation untested.

M0009: `node test/culture.mjs 0 12`; query `{"type":"memory","site":"S:P1:P2"}`. `culture:false` disables teaching, witnesses and custody transfer together. Native Node wrapper untested.

M0010: `node cli.mjs project world.json selector.json` (e.g. `{"id":"S:P1:P2","genre":"space","limit":24}`), `node cli.mjs verifyProjection world.json dossier.json`, `node test/projection.mjs`. Actor mode uses `{"id":"A1.1@12@38@87","mode":"actor"}`. Native Node wrapper not independently executed.

M0011: `node cli.mjs sceneContext world.json selector.json`, `node cli.mjs proposeScene world.json selector.json`, `node cli.mjs checkScene world.json proposal.json`; selector contains `site`, two `actors`, optional `genre`. `node test/scenes.mjs`. Native Node wrapper untested.
