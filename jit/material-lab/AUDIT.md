# M11 — Material Laboratory audit

Audited baseline: [03711c6](https://github.com/bonoj/bonoj.github.io/commit/03711c63cc944218ab98c116aaac3425a6a7754d). Pages workflow 52089940716 completed successfully. Browser visual acceptance is not established.

## What exists

| Increment | Executable result | Qualification |
|---|---|---|
| M01–02b | Flat iron, PBR sphere and repeated plane | M01 reconstructed; baked light not tile invariant |
| M03 | Affine pristine color fit | Procedural reference statistics, not measured metal |
| M04 | Three fabrication modes | Phenomenological grain and defect fields |
| M05–06 | Loss, relief, water and exposure | Dimensionless fields; corrected phantom shelter and missing maps |
| M07 | Copper | Shared kinetics with different coefficients and color |
| M08–08b | Roof/plate shelter and water exchange | Fixed local slope, projected area, periodic internal transport |
| M09 | Biofilm growth and decay | One-way coupling, implicit inoculum |
| M10 | Weakest-section tension failure | Constant strength, no physical fracture |

## Causal contract

Fabrication → grain/defect → water and oxide → loss → relief → water transport. Oxide and moisture also influence biomass; loss determines axial capacity. Rendering derives from fields, not vice versa. Roof discharge couples independent material instances. This is a real executable causal chain, but not a validated physical simulator.

## Fresh audit

Three checks pass on current source: syntax, map dimensions/alpha across five configurations, deterministic reset for those five. A separate sheltered specimen reproduces stale Shelter map after reset (environment is evaluated only on step). Roof PBR textures omit RepeatWrapping and mipmap settings used by substrate. Load slider does not update readout until another update. All specimens advance together, including hidden specimens, increasing cost and creating shared exposure histories. No browser performance measurement was made.

Additional source findings: geometry and gravity remain specimen-local, not general world-space. Finite assembly boundaries coexist with periodic microrelief transport. Biofilm modifies color but not roughness, metalness or chemistry. Failure is latched but not spatially rendered. Oxide saturation bounds cumulative loss, so long-term consumption is not physically modeled. Positional boolean arguments and substance-specific color branches impede extension. No portable snapshot/replay API or standalone persistent test suite exists in the inspected runtime. The continuation adapter is documented, not executable. Historical receipts verify scoped numerical checks, not full integration; M06 correction supersedes the original shelter result. M05 missing diagnostic writes were corrected later, not merely quantization.

## Evidence inventory

- [evidence/M03-integration-02.json](evidence/M03-integration-02.json) — blob `21c96044a6b953de268248e089a91e205b7f91af`
- [evidence/M03-reference-01.json](evidence/M03-reference-01.json) — blob `95fa737a051b9b99d0ba9340c0666ec15cf5e8b4`
- [evidence/M04-01.json](evidence/M04-01.json) — blob `c9a19d883e27eae25141e3c61de634427fc50038`
- [evidence/M05-01.json](evidence/M05-01.json) — blob `cfeedde64522e3ec460d60de3c119d06afeccfc8`
- [evidence/M06-01.json](evidence/M06-01.json) — blob `e5cdd73ac5214f2e48ba087bf741b6591f6f05f2`
- [evidence/M07-01.json](evidence/M07-01.json) — blob `efb7c5bad9f7f1a913e4d28ee7c5493a7c12e8dd`
- [evidence/M08-01.json](evidence/M08-01.json) — blob `87d90c8fac37e19a8e312a9bdd65cdafb509cdad`
- [evidence/M08b-01.json](evidence/M08b-01.json) — blob `da281640795922ba5ac399f0cb9cb6f101a33ef6`
- [evidence/M09-01.json](evidence/M09-01.json) — blob `8de2e528e6a415713cd73cf578271924f28b6f09`
- [evidence/M10-01.json](evidence/M10-01.json) — blob `00354969d0a0f59c42fd600f7d8416216a3b92a3`
- [evidence/M06-correction-02.json](evidence/M06-correction-02.json) — blob `218657911c6274acfd60b572b3a652b0a9787cbd`

Nine advancement receipts contain 72 passed checks; M06 correction adds nine. These are historical assertions, not a rerun of every fixture. Reference fit is separately recorded. The fresh audit does not certify physical accuracy or visual quality.

## Proposed next program (not authorized for execution)

1. Repair reset, roof sampling, load readout; establish browser witness and performance baseline.
2. Extract named material descriptors, state serialization and replay, persistent regression runner; preserve prior specimens.
3. Separate periodic material coordinates from finite geometry, define physical units and conservative transport interfaces.
4. Integrate one material-bearing structural specimen into a world such as Last Canopy only after contract and visual acceptance.

Do not expand into more substances or worlds before consolidation. Human review determines whether to proceed.
