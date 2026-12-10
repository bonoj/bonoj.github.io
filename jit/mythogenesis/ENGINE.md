# Mythogenesis — headless engine specification v0
2026-12-10T20:58:04.567Z — M0003, proposed architecture, not implemented.

## Objective and authority
Human directs engine-first, model-forward/model-mediated development; no front end needed. Model owns ordinary design, implementation, testing and world inspection; human supplies taste and direction when useful, not ontology curation, seed selection or routine supervision. Preserve MYTHOS, Battle Wars and METHOD as separate creative expressions. No JIT-wide protocol change, backend, paid dependency or unrelated mutation.

## Canonical semantic substrate
The unit is an entity in relation. Seven conceptual primitives: entity (stable identity/type/lifecycle), attribute (typed property/value/unit), relationship (typed directed or symmetric roles, validity interval, provenance), event (atomic state transition with time, participants, preconditions, effects and causes), rule (applicability, transition semantics, constraints), pressure (goal, scarcity, incentive or constraint), belief (agent/institution-specific proposition, source, confidence, observation time). Distinguish factual world state, claims, observations and beliefs; false beliefs are legal, invalid factual references are not. Entities may include agents, populations, institutions, places, objects, resources and abstract commitments; new types are data-driven where semantics permit. Roles and institutions are compositions, not a hardwired genre vocabulary. Time is discrete simulated integer ticks with explicitly defined units and stable ordering; record real UTC evidence separately. Use versioned typed schemas and bounded integer quantities for deterministic computation.

Represent relations as first-class records, optionally n-ary via role bindings; a relation can itself be referenced by facts, events or obligations. Establish domain/range, cardinality, symmetry, exclusivity, containment acyclicity, conservation and lifecycle constraints where meaningful. Never assume all relation types are transitive or symmetric. A place's importance is not a scalar magically assigned by the generator: expose the actual relationships and historical events that create it.

## Runtime architecture
Dependency-free ECMAScript modules compatible with Node and future browser use; no network, model call, database, UI or external service required. Source under src/, fixtures under fixtures/, tests under test/. Use explicit seed, versioned deterministic PRNG (keyed per decision/site rather than one mutable global stream where possible), canonical ordering, canonical serialization, stable IDs; no wall-clock randomness in generated content. Separate core state/transition interpreter, domain rule packs, generation scheduler, validation/replay, query/branch API and export. Distinguish schema-only vocabulary from executable rules.

Genesis: configurable geography/topology, populations/actors, resources/capabilities, institution seeds, constraints, pressures. Generate initial coherent state; no plot template or fixed named archetypes. Domain packs combine compatible mechanisms: spatial access/containment, production/consumption/exchange, authority/membership, obligations/conflict, succession/kinship, migration/lifecycle, information/disclosure. First slice spans several interacting packs, not one canned storyline. Explicit bounded simplifications recorded (e.g. aggregate population, food units, discrete cycles).

Simulation: derive eligible actions from state and actors' objectives/beliefs; score feasible alternatives under pressures with deterministic tie-breaking and stochastic variation from seed; execute selected transitions atomically through a single interpreter; record preconditions, effects, input fact IDs and direct causal predecessor event IDs; advance time and schedule delayed events. Do not invent causal explanations after the fact. Record decisions and rejected constraints at useful granularity, bounded. Invariants checked per transaction and replay. No requirement for a dramatic ending or predetermined war. Resource scarcity can motivate trade, leverage, collective organization and conflict, but does not guarantee any of them. Model may suggest new rules, but normal simulation runs without inference.

## Output contract
A self-contained versioned JSON world bundle with:
- manifest: schema, engine/ruleset version, seed/config, branch identity, parent/fork/intervention if any, simulated time horizon, canonical digest
- genesis: initial entities, facts, relations and quantities
- events: ordered transition ledger, participants, read dependencies, preconditions/effects, cause IDs
- snapshot: current entities, active relations, attributes, resource state, beliefs, pressures/open obligations
- indexes: adjacency, entity history, provenance (derived, rebuildable)
- diagnostics: validation, coverage, counts, structural fingerprint and explicit limitations (not part of simulated truth)
Optional generated name projection is a separate ID->label map with independent seed/version; must not change canonical state. No screenplay, prose or front-end dependency. JSON is primary, JSONL event stream and compact query packets optional. Full bundles stored selectively; seeds/config and digests reproduce corpora instead of committing huge redundant files.

Illustrative fragment only (not a generated specimen):
```json
{
  "entities": [
    {"id":"P01","type":"place"},
    {"id":"P02","type":"place"},
    {"id":"I01","type":"institution"}
  ],
  "relations":[
    {"id":"R01","type":"dependsOn","roles":{"consumer":"P01","supplier":"P02"},"resource":"food","since":12,"origin":"E012"},
    {"id":"R02","type":"protects","roles":{"protector":"I01","target":"R01"},"since":19,"origin":"E019"}
  ],
  "events":[
    {"id":"E012","tick":12,"rule":"establishSupply","causes":["E008"],"effects":[{"op":"addRelation","id":"R01"}]},
    {"id":"E019","tick":19,"rule":"createProtection","causes":["E012"],"effects":[{"op":"addRelation","id":"R02"}]}
  ]
}
```
Fragment omits required genesis, preconditions, bindings and other events; full schema defined alongside implementation. Do not use this illustration as a preauthored generator trace.

## Model-facing interface
Pure library functions: generate(config), replay(bundle), validate(bundle), query(bundle, selector), branch(bundle, intervention), diff(a,b), export(bundle). CLI or small executable driver wraps them for deterministic offline operation. Query selectors include entity neighborhood by typed edge/depth, historical timeline, why(fact) with actual event ancestors, conflicts/obligations/knowledge asymmetries, actor-local view, encounter affordances. Return stable IDs, fact references and bounded results with continuation when needed; no model must ingest the entire universe. Canonical and actor-view exports distinct. Models interpret query packets and judge plausibility, suggest interventions, request other seeds or add new executable rules. Do not treat model-generated prose as canonical unless compiled into validated state. No new connector or permanent service needed.

## Intervention semantics
Distinguish genesis counterfactual (same seed, edited initial parameter, rerun under same rules) from historical intervention (fork at tick, replay shared prefix, apply validated event, continue). Preserve original world; produce delta in facts, edges, events and dependencies. Use stable semantic identities for matching where feasible; explicitly report new/deleted/unmatched identities. Same seed doesn't guarantee identical random choice after state changes; keyed random decisions improve matched comparisons. No retroactive editing of ledger. If a proposed relation violates constraints, reject with explanation instead of silently patching. Compare independent unaffected regions/decisions as controls.

## First integrated milestone M0004
Build real headless generator, replay, validation, query, branch and export together. Produce several inspectable generated worlds with multiple settlements/institutions and interacting material dependencies, political organization, obligations, information and at least one temporal lifecycle mechanism. Scale bounded, e.g. tens of entities and 100–300 simulated ticks per seed initially; not an artistic requirement or fixed plot count. Test at least 100 deterministic seeds where feasible; publish actual corpus metrics rather than assert target coverage. A small authored coherent fixture tests semantics, and a matched naive typed random-graph generator tests whether the causal machinery gives more valid/provenanced/coherent results than static edge placement; baseline not a strawman, compare like-for-like where possible and disclose mismatches. Do not overinterpret structural metrics as artistry.

Acceptance: exact same config/seed/ruleset yields identical canonical digest; replay reconstructs snapshot exactly; all references/lifecycle/temporal/resource constraints pass; intentional invalid transition rejected atomically; actual dependencies support why queries; renamed projection leaves canonical hash unchanged; paired genesis and historical interventions show attributable differences and preserved shared prefix; independent seed structural diversity assessed using fingerprints excluding IDs/names where practical; inspect actual generated world histories for incoherence, sameness and interesting consequences. Track failure counts, coverage, elapsed runtime, branch deltas, unmatched identities, limitations. Negative results valid. No claimed emergence merely because code follows authored conditions; distinguish mechanically valid from interesting. No UI, script generator, or deployment gate for first headless increment. Persist source/tests, sample bundles or compact excerpts, evidence and actionable handoff.

## Next direction
Human need not choose details. The engine-first design is proposed here; next authorized increment implements and tests the integrated slice. If actual output lacks interesting causal structures, adjust mechanism rather than add cosmetic prose. Later broaden rule algebra and control surfaces, adapt games/scripts, or build Battle Wars/Method for fun. No claim of novelty, complete world simulation or literary quality.

## M0004 actual implementation boundary
Implemented dependency-free engine 0.1.0 in `src/engine.mjs`, CLI, corpus checks, actual evidence. State is a typed binary relation graph with genesis, event ledger, snapshot, origins, belief records and diagnostics; indexes are currently computed via scans. Events record read/effect/cause ancestry; scheduler uses fixed phases and keyed stochastic threshold selection, not explicit general goal planning. Initial institutions are per settlement; councils form from trade-linked pacts. Food-only economy; aggregate migrants and sampled genealogies separate; beliefs are observations/reports, not yet inputs to decisions. Active versus historical supply, institutional lifecycle, generic role binding, n-ary relations, independent rule packs, richer constraints and stronger semantic fingerprints remain unfinished. The 32-bit digest is reproducibility metadata, not cryptographic assurance. JSON bundle and CLI are implemented; native Node invocation not tested. See evidence/M0004.json for actual metrics and constraints. No UI or deployment.

## M0005 actual implementation boundary
v0.2.0 adds capped decaying recent dependence separate from cumulative supply, council mandate review, dissolution, levies and relief requiring recent reported distress plus direct shortage. Information provenance is read during decisions. Councils can persist despite founder rivalry or dissolve on mandate/reserve conditions. Prior v0.1.0 source preserved exactly; validate/branch reject mismatched version in v0.2.0. Policy is threshold-based and scheduled; not general autonomous planning. Levy converts food to abstract treasury, dissolution leaves balances unliquidated; report ablation tests local transition only. See evidence/M0005.json; no native Node execution.

## M0006 actual implementation boundary
v0.3.0 adds food and construction material stocks, heterogeneous material production (including zero), infrastructure wear affecting food output, material trade/debt, scored investment alternatives with feasibility and causal reads, scored diplomatic preservation/rupture, and one successor generation with residual treasury transfer. Food and material capacity branches supported. Exact prior engine archived. This is still fixed domain rule code, not a general resource algebra; authored utilities and joint aggregate diplomatic score are not independent bargaining. Treasury remains abstract, dissolution without successor retains balances. Material conservation audited across two actual specimens; 12 matched seeds validated. Native Node untested. [Evidence](evidence/M0006.json) and [probes](evidence/M0006-probes.json).

## M0007 actual implementation boundary
v0.4.0 defines food/material stock, production, reserve/target and edge types as data consumed by shared produce/trade/settle operators. Remaining scheduling, consumption, investment and domain semantics are specialized. Pact evaluates independent actor utility against outside option zero, then selects minimum feasible concession among bounded treasury promises. Commitment records persist past resolution and have open-edge consistency, due tick, payer/recipient, status, origins; fulfillment transfers funds and raises directional trust, breach adds directional reputation penalty. Alliance rupture can follow either actor's independent preference. This is a centrally enumerated agreement mechanism with authored utilities, not autonomous multi-step bargaining or private information. One promise per directed pair; no generalized contract algebra. Twelve matched seeds and targeted branch/conservation/breach probes passed. [Corpus](evidence/M0007.json) · [Probes](evidence/M0007-probes.json).

## M0008 actual implementation boundary
v0.5.0 generates a site on each geographic route, with bounds, rival claims, exclusive institutional custody, open/restricted policy, permits, demand-conditioned transit and denial. The ordinary route gate applies site restrictions to trade, migration, relief and inter-place communication; prior food repayment constraints unchanged. Incidents can motivate a funded memorial object, ownership, vow and subsequent visits. Significance query returns entity, relationships and historical events, not generated prose. Site-disabled comparison and explicit reopening branch supported. Transit and denial are proxy scheduled attempts; no physical pathfinding, custody transfer, generalized artifact semantics, inherited obligations or cultural belief yet. Memorial mechanism is authored, not spontaneous religion. See [evidence](evidence/M0008.json).

## M0009 actual implementation boundary
v0.6.0 records first denial occurrence as canonical fact; eligible local residents receive side-conditioned protection/exclusion accounts. Parent teaching and institutional archives transmit accounts with causal source IDs, generation count and teacher. Inherited vows affect scheduled visit probability. Custody transfer requires bilateral threshold consent, reserves and cooldown, transfers marker ownership and vow, and clears permissions. Accounts are distinct from facts, but interpretations are authored by side, not arbitrary belief evolution; witnessing is local eligibility, not individual perception. Teaching hops need not be biological generations. No general inherited claims, obligation enforcement, or belief revision. [Evidence](evidence/M0009.json).

## M0010 actual implementation boundary
Read-only `src/projection.mjs` emits facts, accounts, beliefs and salient events with origin references, role labels, event coverage and conservative actor mode; verifier recomputes exact packet and resolves origins. Neutral/fantasy/space glosses preserve identical claims. No engine mutation; actor projection is not access-control enforcement, event budget does not bound all records, genre gloss is not a full causal translation. CLI dispatch tested in V8; native Node invocation untested. [Audit](evidence/M0010.json), [specimen](evidence/M0010-specimen.json), [model reading](evidence/M0010-reading.md).

## M0011 actual implementation boundary
Read-only scene context selects two living local persons, shared remembered occurrences and sandbox-tested first memorial visit affordances. Proposal checker validates structured assertions against actor dossier and applies only whitelisted siteVisit in cloned state. No co-presence simulation, free-text entailment, speech transmission, deception or canonical commit. Earlier-tick positive action and duplicate rejection demonstrated. Engine and projection unchanged. [Evidence](evidence/M0011.json) · [Reading](evidence/M0011-reading.md).
