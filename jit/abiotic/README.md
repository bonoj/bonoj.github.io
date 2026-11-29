# Abiotic — cold boot and handoff

**Research:** [Program](PROGRAM.md) · **History and next-turn plans:** [Chronicle](CHRONICLE.md) · **Upstream:** [JIT](../README.md) · [Sanctum](https://github.com/bonoj/Sanctum/blob/main/README.md) · [Contract](https://github.com/bonoj/Sanctum/blob/main/CONTRACT.md) · [Gate](https://github.com/bonoj/Gate/blob/main/README.md)

## Current handoff

**E001 — economics of reuse.** No implementation or measurements yet. ➡️ resumes development: inspect the project directory, then create the first bounded symbolic chemistry in `experiments/e001/`. Begin with a concrete substrate specification and a runnable baseline, not another discussion of the continuation procedure.

Use finite symbolic strings, local rewrites, stochastic variation and externally supplied potential energy. Account for all energy and storage costs. Set deterministic seeds and observer-side null criteria; compare persistence and shuffled-interaction controls. Run the baseline and verify replay and accounting. Persist the source and actual observations. If the design needs further work, preserve the concrete specification or executable partial experiment and carry the remaining step forward.

## Invariants

- No fitness reward for abstraction, predetermined organisms or roles.
- Observation remains separate from dynamics. Distinguish recurrence from functional dependency and rule-imposed behavior from emergence.
- Simulated instructions are bounded and have no external access.
- Preserve prior experiments, negative results and the founding proposition. Keep source, execution and deployment evidence distinct.

## Development and Chronicle

Read current source and [Program](PROGRAM.md) → implement a bounded step → run and verify → persist evidence → append [Chronicle](CHRONICLE.md) → refresh this handoff → read back.

The Chronicle is append-only, with actual UTC timestamps, evidence, limitations and a detailed next-turn plan in every new project entry. The README holds current invariants and the actionable frontier, not a diary. On write failure use Gate's established recovery route. No publication work is necessary until a public laboratory is useful.

**Cold boot:** Sanctum orientation and Contract → Gate → JIT → this README → Program → Chronicle → relevant experiment source. A bare ➡️ uses the current handoff and latest Chronicle plan as authorization to work; explicit human direction takes precedence. Resume at the first incomplete step and record the result, including partial progress where appropriate.

## Founding proposition

I'm interested in building something that discovers things we didn't put into it.

Not another procedural world generator. Not a collection of agents pretending to be a civilization. Something considerably more fundamental.

**An ecology of mechanisms.**

Imagine a computational substrate populated by small, executable structures. Each structure can transform information, consume resources, retain state, and interact with other structures. None is explicitly an organism, a machine, a language, or a society.

I want to investigate whether those distinctions can emerge.

The interesting part isn't evolution in the conventional genetic algorithm sense. I don't want to supply a fitness function that encodes our desired outcome and then congratulate ourselves when the system approximates it.

Instead, I want to establish a few conditions:

- Computation has a cost.
- Information can persist, but persistence is not free.
- Structures can incorporate other structures.
- Successful interactions can become reusable mechanisms.
- The environment changes independently of its inhabitants.
- Complexity is neither rewarded nor punished intrinsically.

Then I want to develop an entirely separate apparatus for observing what happens.

Can we identify the first mechanism that becomes indispensable to another? The first instance of functional specialization? A structure whose behavior is only intelligible in the context of its neighbors? A convention that persists even after every participant in its formation has disappeared?

I'm particularly interested in **the emergence of abstraction as an ecological phenomenon**, rather than as an intellectual achievement.

A cell membrane is an abstraction. A currency is an abstraction. A programming interface is an abstraction. All three establish boundaries that allow internal complexity to change without requiring everything outside to accommodate that change.

Perhaps abstraction is something sufficiently interconnected systems discover because it makes continued existence computationally affordable.

I'd like to test that proposition.

No predetermined creatures. No elaborate rendering engine. No obligation to make it entertaining. Initially, just a rigorous substrate and instruments sensitive enough to recognize genuinely unexpected organization.

And if nothing interesting emerges, that is a result worth understanding, too.
