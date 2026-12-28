# Continuation adapter

Resolve CONJOINER.json at its exact ref; verify manifest and all member blobs; read CORE, ROUTES, WORKSPACE and CONTINUATION. Read STATE, PROGRAM, latest Chronicle and task source. Never copy private upstream modules into this public repository.

The Git connector is the durable store: fetch exact current blob, create/update scoped path, read back at returned commit. Before execution persist a staged attempt with task/revision, source identities and actual UTC. Register its path in STATE.attempts. Recover all registered attempts using pinned recover(); reconcile any unregistered attempt files before execution. A staged attempt resumes from remote evidence; a passed attempt is verified, not rerun. Preserve failed attempts. Record actual checks and evidence in attempt outcome; use pinned canAdvance() and advance() only when full task acceptance is met. Persist receipt and next state with current blob SHA; read back, append UTC Chronicle with evidence links and reconcile README. No artificial turn termination after staging. On interruption recover actual bytes before repeating operations.

This is a documented Git connector adapter, not a native automated store. The executable adapter remains to be implemented and tested. Do not claim that documentation is executable integration.

## Adoption boundary
Revision 38 is the first reconciled frontier; earlier revisions are archived, not synthetic receipts. Execute pinned functions against actual state and inventory; transformed JS evaluation is not native ESM. E36 must stage a registered attempt before execution. No automatic adapter is claimed.

## Binding execution cadence (2026-12-28)
Current human directive: maximize productive engineering within each conversational turn. An arrow authorizes continued execution, not one commit, operator, test, or milestone. Continue independent work while CI runs; investigate and repair failures; persist continuously; recover and select the next actionable frontier without asking for routine approval. Stop only at actual execution capacity exhaustion, a genuine human decision, or absence of productive work. Report the concrete reason for stopping. Do not impose artificial time, commit, system-count or inventory quotas. Cross-system breadth is a planning consideration, not a mandatory per-turn checklist. This supersedes the earlier all-67-per-turn cadence, not the pinned Conjoiner continuation protocol. On cold entry read and apply this rule before selecting work. A policy-only change is not engineering advancement.
