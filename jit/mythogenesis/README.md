# Mythogenesis

**Entry: Mythogenesis.** A JIT creative and technical laboratory for generating coherent fictional worlds; Battle Wars is its deadpan reference franchise, not a separate venture bay.

## Cold boot
Read [CONJOINER.json](CONJOINER.json), resolve the exact pinned manifest in bonoj/Conjoiner and verify member blobs; read CORE, ROUTES and WORKSPACE at that ref. Then read [MYTHOS.md](MYTHOS.md), [ENGINE.md](ENGINE.md), [PROGRAM.md](PROGRAM.md) and [CHRONICLE.md](CHRONICLE.md). Follow Sanctum, Gate and the JIT index for actual publication. Preserve other JIT experiments. No private inputs or credentials in this public source.

## Frontier
M0007: [engine v0.4.0](src/engine.mjs) shares resource operators and introduces bilateral consent, minimal concessions, dated commitments, honor/default and directional reputation; [corpus](evidence/M0007.json) 12/12 validated, 33 accepted agreements and one fulfilled concession; [probes](evidence/M0007-probes.json) controlled breach and conservation. Exact prior versions [v0.1.0](src/v0.1.0.mjs), [v0.2.0](src/v0.2.0.mjs), [v0.3.0](src/v0.3.0.mjs) preserved. Next M0008 when authorized: broaden the substrate beyond settlement economics through transferable relationship semantics, access/custody, boundary and identity formation; generate a place whose significance can be recovered from its history, compare semantic structures and inspect actual model-readable worlds. No UI required; preserve mythos, Battle Wars, parked Method, other JITs and UNIVERSAL.

Optional sideload: [The Mythogenic Method](METHOD.md) — fictional creative school and self-mythologizing movement, parked at M0002; engine-first frontier unchanged.

[UNIVERSAL](../universal/README.md) · [Program](PROGRAM.md) · [Chronicle](CHRONICLE.md)

## Headless operation
From `jit/mythogenesis`: `node cli.mjs generate config.json > world.json`; config example `{"seed":7,"places":6,"ticks":100}`. `node cli.mjs validate world.json`; `node cli.mjs query world.json selector.json` (e.g. `{"type":"why","key":"entity:C:I3:I4","limit":20}`). `branch`, `diff`, `replay`, `names` also supported. `node test/corpus.mjs checks` or `node test/corpus.mjs 0 100 100 4`; `node test/resources.mjs 0 12` for current matched comparison. Branch accepts `resource: "material"` as well as default food capacity. Core library and test function bodies actually executed in V8; native Node wrapper path not tested. [Evidence](evidence/M0004.json).

M0007 queries include `{"type":"commitments","id":"I2"}`. Run `node test/negotiation.mjs 0 12` and `node test/commitments.mjs` for current probes; native Node invocation untested.

M0007 queries include `{"type":"commitments","id":"I2"}`. Run `node test/negotiation.mjs 0 12` and `node test/commitments.mjs` for current probes; native Node invocation untested.
