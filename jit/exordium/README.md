# Exordium — the orbital foundry

Public: https://bonoj.github.io/jit/exordium/

Edition 02 supersedes the worksheet and static schematic (rollback: index.html at 6a0c37cc80470f664bc071ec10c9391285b7b760). Full-screen canvas hero, three parallel assembly bays, material bank, fifteen courier workers, staged module delivery, actual vessel departure and a minimal inspect/pause/reset interface. Below: Create, Recover, Equip and the premise. No monetization, collection, accounts or external assets. This is a conceptual finite-material simulation, not business telemetry.

## Mechanics and observation

720 integer material units, 30 per ship. A new hull reserves its entire remaining requirement before construction starts. Worker cargo transitions from stock to transit to installed; assembly stage quotas 4/8/6/8/4, then departure. No later stage begins before earlier parts arrive. Departed material stays in the export ledger. Finite run ends with 24 ships and empty stock, not an infinite loop. Initial view warms up deterministically to tick 280. Reset returns to that view; hidden tabs pause, reduced-motion defaults to paused. Seed changes hull material variant, not the logistics schedule. The visual vessel is assembled from delivered part identities; motion is not a prerecorded animation.

Pure kernel foundry.js, blob 0476fb022bc277ad22cbfcc44acbec55fd2b7ead; inline exact copy in index.html, blob b4bbe7e3d82cd05fb855065c4e47eab497df61c1. Actual source V8 tests: 6000 ticks per seed (1,2,17), exact replay, unique parts, stage dependencies, complete launch, conservation, full batch exhaustion. First departure clears dock at tick 507, all 24 exported at 4555. Initial naive allocation left 30 stranded in two hulls; full-hull commitments corrected it. Seven grouped mock DOM/canvas checks passed (warmup, clock, pause, inspect/select, hidden, resume/reset, launch). No actual raster witness or device acceptance claimed. window.ExordiumEye.inspect() returns read-only state snapshot, build edition, fps and error.

Common method: Conjoiner v0 revision 2; private commercial work stays private. Preserve root and other JIT experiments. Gate publication route remains authoritative. No real ventures, customer outcomes or paid offerings claimed. Human visual acceptance pending. No further changes without current direction.
