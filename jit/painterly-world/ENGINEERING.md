# First-principles engineering doctrine

First principles govern reasoning, not the provenance of every line of code. Derive requirements and invariants before selecting implementations. Discover before constructing: inspect existing libraries, algorithms, standards and validated local machinery. Prefer lightweight scaffolding; extend sound but incomplete machinery with domain semantics before replacing it. Construct original machinery when alternatives cannot satisfy constraints. Retain architectural sovereignty: dependencies must not own authoritative world state or prevent substitution. Verify adopted machinery independently using the same acceptance criteria as original machinery.

## Inherited advancement policy
Applies to every system in SYSTEMS.md and every advancement cycle. Research is routine authorized engineering, not a separate human approval gate. For each capability: derive requirements; inventory local reusable operators; discover external candidates; compare fitness, footprint, license, maintenance, browser compatibility, deterministic behavior, interoperability and failure modes; choose adopt/adapt/extend/construct/integrate with rationale; test positive, negative and integration cases; record exact version, evidence, limitations and next gap. Avoid speculative dependencies and duplicate machinery. Prefer native ESM, replaceable adapters and explicit state ownership. Escalate only consequential scope, cost, licensing or irreversible decisions.

## System maturation record
Each system maintains responsibility, owned/consumed state, invariants, scales, dependencies, current implementation, reusable candidates, capability gaps, evidence, next advancement and permitted interventions. A system is not complete merely because a library offers an analogous feature. Registry drives discovery and prioritization across systems, not a serial backlog.

## Initial reuse frontier
Three.js: substantial foundations for reference frames, material optics, illumination, color, rendering and acoustics; partial foundations for solid geometry, spatial topology/indexing, contact, atmosphere, surface morphology, water optics, vegetation projection, composition, perception, manipulation and instrumentation. Physics integrations (Rapier, Jolt, Ammo) are candidates for mechanics, kinematics, contact, support and navigation primitives. Provisional classification: 21 of 67 systems with meaningful foundations, six substantial and fifteen partial/integration; not measured engineering savings. Audit actual pinned r160 APIs before adopting newer features. No placeholder water: optical surfaces derive from hydrological state. Three.js is a replaceable projection backend; physics is a separate backend. Neither owns authoritative world state.

Investigate lightweight ECS, typed relation graphs, computational geometry, constraint solvers, navigation, procedural botany, hydrology and terrain machinery as relevant to the active frontier. No specific dependency is selected by this policy.

## Architecture
Provisional relational ECS: composable components, first-class typed relationships, constraint resolution and deterministic event processing. Systems operate on components and relations; agents submit validated transactions; projection consumes validated state. A pillar has geometry, transform, material, structural and exposure components and supports/rests upon/shades/conducts relationships. ECS supplies computational organization; relations supply meaning; constraints govern validity.

## Status
Doctrine adopted for Painterly World. Registry and partial transaction/dependency enforcement exist; full contract coverage remains open. No upstream Conjoiner modification or dependency installation claimed.
