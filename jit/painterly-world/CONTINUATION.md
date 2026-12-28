# Continuation adapter

Resolve CONJOINER.json at its exact ref; verify manifest and all member blobs; read CORE, ROUTES, WORKSPACE and CONTINUATION. Read STATE, PROGRAM, latest Chronicle and task source. Never copy private upstream modules into this public repository.

The Git connector is the durable store: fetch exact current blob, create/update scoped path, read back at returned commit. Before execution persist a staged attempt with task/revision, source identities and actual UTC. Register its path in STATE.attempts. Recover all registered attempts using pinned recover(); reconcile any unregistered attempt files before execution. A staged attempt resumes from remote evidence; a passed attempt is verified, not rerun. Preserve failed attempts. Record actual checks and evidence in attempt outcome; use pinned canAdvance() and advance() only when full task acceptance is met. Persist receipt and next state with current blob SHA; read back, append UTC Chronicle with evidence links and reconcile README. No artificial turn termination after staging. On interruption recover actual bytes before repeating operations.

This is a documented Git connector adapter, not a native automated store. The executable adapter remains to be implemented and tested. Do not claim that documentation is executable integration.

## Adoption boundary
Revision 38 is the first reconciled frontier; earlier revisions are archived, not synthetic receipts. Execute pinned functions against actual state and inventory; transformed JS evaluation is not native ESM. E36 must stage a registered attempt before execution. No automatic adapter is claimed.
