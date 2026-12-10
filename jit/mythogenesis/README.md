# Mythogenesis

**Entry: Mythogenesis.** A JIT creative and technical laboratory for generating coherent fictional worlds; Battle Wars is its deadpan reference franchise, not a separate venture bay.

## Cold boot
Read [CONJOINER.json](CONJOINER.json), resolve the exact pinned manifest in bonoj/Conjoiner and verify member blobs; read CORE, ROUTES and WORKSPACE at that ref. Then read [MYTHOS.md](MYTHOS.md), [ENGINE.md](ENGINE.md), [PROGRAM.md](PROGRAM.md) and [CHRONICLE.md](CHRONICLE.md). Follow Sanctum, Gate and the JIT index for actual publication. Preserve other JIT experiments. No private inputs or credentials in this public source.

## Frontier
M0006: [engine v0.3.0](src/engine.mjs) adds construction material, infrastructure wear, productive investment, material debts, competing institutional priorities and succession; [matched evidence](evidence/M0006.json) 12/12 validated, 25,609 events and 1,584 investment choices; [probes](evidence/M0006-probes.json) conservation, branch and succession. Prior versions [v0.1.0](src/v0.1.0.mjs), [v0.2.0](src/v0.2.0.mjs) preserved exactly. Next M0007 when authorized: refactor fixed resource and relationship rules into composable declarative definitions; independent actor-specific negotiation, promises and leverage instead of joint aggregate diplomatic scores; use the current specimen as regression. No UI required; preserve mythos, Battle Wars, parked Method, other JITs and UNIVERSAL.

Optional sideload: [The Mythogenic Method](METHOD.md) — fictional creative school and self-mythologizing movement, parked at M0002; engine-first frontier unchanged.

[UNIVERSAL](../universal/README.md) · [Program](PROGRAM.md) · [Chronicle](CHRONICLE.md)

## Headless operation
From `jit/mythogenesis`: `node cli.mjs generate config.json > world.json`; config example `{"seed":7,"places":6,"ticks":100}`. `node cli.mjs validate world.json`; `node cli.mjs query world.json selector.json` (e.g. `{"type":"why","key":"entity:C:I3:I4","limit":20}`). `branch`, `diff`, `replay`, `names` also supported. `node test/corpus.mjs checks` or `node test/corpus.mjs 0 100 100 4`; `node test/resources.mjs 0 12` for current matched comparison. Branch accepts `resource: "material"` as well as default food capacity. Core library and test function bodies actually executed in V8; native Node wrapper path not tested. [Evidence](evidence/M0004.json).
