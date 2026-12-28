# Continuation adapter

Resolve CONJOINER.json at its exact ref; verify manifest and all member blobs; read CORE, ROUTES, WORKSPACE and CONTINUATION. Read STATE, PROGRAM, latest Chronicle and task source. Never copy private upstream modules into this public repository.

The Git connector is the durable store: fetch exact current blob, create/update scoped path, read back at returned commit. Before execution persist a staged attempt with task/revision, source identities and actual UTC. Register its path in STATE.attempts. Recover all registered attempts using pinned recover(); reconcile any unregistered attempt files before execution. A staged attempt resumes from remote evidence; a passed attempt is verified, not rerun. Preserve failed attempts. Record actual checks and evidence in attempt outcome; use pinned canAdvance() and advance() only when full task acceptance is met. Persist receipt and next state with current blob SHA; read back, append UTC Chronicle with evidence links and reconcile README. No artificial turn termination after staging. On interruption recover actual bytes before repeating operations.

This is a documented Git connector adapter, not a native automated store. The executable adapter remains to be implemented and tested. Do not claim that documentation is executable integration.

## Adoption boundary
Revision 38 is the first reconciled frontier; earlier revisions are archived, not synthetic receipts. Execute pinned functions against actual state and inventory; transformed JS evaluation is not native ESM. E37 is active. Recover the existing source and evidence; register a real staged attempt before further execution. Earlier unregistered work is historical evidence, not fabricated receipts. No automatic adapter is claimed.

## Execution cadence
Current human direction: an arrow authorizes a substantial bounded engineering increment, with routine selection, implementation, verification, recovery and persistence continuing while productive work remains within the turn. A commit or pending CI is not a stopping point. Do not impose system quotas, ceremonial inventories or repeated approval gates. Discover and actually test tool availability before claiming a blocker. Follow pinned CORE; report real limits without inventing them. No unattended execution is implied.

## Cold entry
The single-word invocation `Painterly` selects this workspace and triggers deep, read-only recovery: verify the pinned Conjoiner manifest and members, read operational entry documents, workspace required reads, relevant chronology, current source, outstanding attempts and actual verification results. Communicate readiness, verified frontier and genuine blockers concisely. Do not stage, mutate, advance, deploy or automatically continue on cold entry. Wait for a subsequent arrow or explicit advancement directive. Readiness is not authorization.
