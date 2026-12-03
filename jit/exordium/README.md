# Exordium — the orbital foundry

Public: https://bonoj.github.io/jit/exordium/

Edition 02 supersedes the worksheet and static schematic (rollback: index.html at 6a0c37cc80470f664bc071ec10c9391285b7b760). Full-screen canvas hero, three parallel assembly bays, material bank, fifteen courier workers, staged module delivery, actual vessel departure and a minimal inspect/pause/reset interface. Below: Create, Recover, Equip and the premise. No monetization, collection, accounts or external assets. This is a conceptual finite-material simulation, not business telemetry.

## Mechanics and observation

720 integer material units, 30 per ship. A new hull reserves its entire remaining requirement before construction starts. Worker cargo transitions from stock to transit to installed; assembly stage quotas 4/8/6/8/4, then departure. No later stage begins before earlier parts arrive. Departed material stays in the export ledger. Finite run ends with 24 ships and empty stock, not an infinite loop. Initial view warms up deterministically to tick 280. Reset returns to that view; hidden tabs pause, reduced-motion defaults to paused. Seed changes hull material variant, not the logistics schedule. The visual vessel is assembled from delivered part identities; motion is not a prerecorded animation.

Pure kernel foundry.js, blob 0476fb022bc277ad22cbfcc44acbec55fd2b7ead; inline exact copy in index.html, blob b4bbe7e3d82cd05fb855065c4e47eab497df61c1. Actual source V8 tests: 6000 ticks per seed (1,2,17), exact replay, unique parts, stage dependencies, complete launch, conservation, full batch exhaustion. First departure clears dock at tick 507, all 24 exported at 4555. Initial naive allocation left 30 stranded in two hulls; full-hull commitments corrected it. Seven grouped mock DOM/canvas checks passed (warmup, clock, pause, inspect/select, hidden, resume/reset, launch). No actual raster witness or device acceptance claimed. window.ExordiumEye.inspect() returns read-only state snapshot, build edition, fps and error.

Common method: Conjoiner v0 revision 2; private commercial work stays private. Preserve root and other JIT experiments. Gate publication route remains authoritative. No real ventures, customer outcomes or paid offerings claimed. Human visual acceptance pending. No further changes without current direction.

## Edition 03 — motion and framing

Human mobile screenshots confirm Edition 02 rendered and ran publicly despite the earlier workflow failure report; visual feedback: excessive uniform drone speed, upper gap, inspector outside dismissal. Edition 03 uses quintic smoothstep acceleration/deceleration with zero endpoint velocity; nominal travel speed divisor 10.6 instead of 11. Same material accounting and lifecycle. Matched seed 1: first departure 507 → 518 ticks; final 4555 → 4654 (+2.17%), all 24 vessels and 720 units exported. Portrait and desktop framing uses the actual header/footer bounds, rather than centering on the entire viewport. Inspector dismisses on outside click or Escape; tabs and trigger are excluded. Mock canvas geometry checks on four layout fixtures and ten grouped interaction checks passed. Actual new device appearance not yet accepted.

Kernel blob b3623795d76952c8983fec4df4412caa88202ec7; HTML blob e966b050ea738d3b815059e2c6b825da81420afd, source commit e1b881dce669c5fe747b4de730a401eb574145b8. Edition 02 rollback at 6c7b722a38f061bccef9dab9fa679fccc8efc983 (both files). No root or publisher changes.

## Edition 04 — the machinery of invention

Human-directed identity sideload, 2026-12-03. Hero: Imagine. We build. Human/model conjunction emblem and conversational laboratory premise; Create, Recover, Equip now describe domain-led invention, continuity and owned capability. Exordium explores commercial transfer of Conjoiner; no availability, pricing, independent-user outcomes or funding claims. Public copy reveals no private corpus. Existing finite-material orbital foundry and runtime unchanged except build label EXORDIUM-04. Exact inline kernel retained; actual three seeds × 6000 ticks each all exhausted 720 units and launched 24 ships per seed with balanced ledger. Runtime script syntax checked, no fresh raster/device acceptance. HTML blob 6a50f809a5985e2be13d909d623a9d08c4c3b9dc, commit 267d7c0b98c06f43856ab364aa1c42b567fdf855; Edition 03 rollback HTML blob e966b050ea738d3b815059e2c6b825da81420afd, commit e1b881dce669c5fe747b4de730a401eb574145b8. Publisher unchanged. Independent public entry retrieval unavailable at initial check; do not infer live acceptance.

## Edition 05 — the architecture of possibility

Human-directed maturation, December 3, 2026. New thesis: Build what builds next. Invent, Compound, Extend; Conjoiner / Exordium / Industry horizon. Peaceful off-world industry is explicitly aspirational, not a physical engineering model, roadmap or present capability. No commercial availability or claims of funding. Existing canvas, simulation, controls and layout retained; both inline scripts parse, kernel byte-identical, runtime byte-identical except edition label. Exact HTML readback blob 4c034c9bca871ac694a6c5fd6a2671271067f950, commit 17c9ed8eeed8827d83977214401d1d753d7762ac. Rollback Edition 04 at 267d7c0b98c06f43856ab364aa1c42b567fdf855. No new device/raster acceptance. Publication status separate.
