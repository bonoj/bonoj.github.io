# Arbitraria · functional machinery — MCH02

[Open workbench](./) · [world](../arbitraria-visual/?profile=world) · [public research program](https://github.com/bonoj/bonoj.github.io/blob/execution/arbitraria-machinery/jit/arbitraria-machinery/PROGRAM.md)

A bounded illustrative kinematic machine, not a canonical workshop, real industrial engineering prescription, or full dynamics simulation. An assembly is stable components plus explicit framed relations. The same catalog builds direct 1:1, reduction 12→24, increase 24→12 and equal 18→18 configurations; actual geometry is resolved from mates, two bearing supports per shaft and a common base plane. The pitch circles meet by construction. The initial radial tooth silhouette overlapped throughout the sampled sweep; a single shared bounded curved-flank outline now serves both the pure geometric clearance check and the renderer. Outlines are quantized consistently across native/browser JS. This is a sampled clearance test and ideal fixed-axis kinematics, not a calibrated contact-force or manufacturing model.

## Inspect

- Select Reduction/Increase/Equal/Direct. Assembly changes reset the fixture clock; the same definitions and relation solver are reused.
- At 36 commanded rpm, output is −18, −72, −36 or +36 rpm respectively. Reverse changes direction from the current phase. Drive off holds all connected phases; the schedule can be replayed with the time slider. Change speed or command at the inspected time to branch that illustrative timeline.
- Separate the drive. The driver actually shifts axially, and the output no longer rotates while the driver is commanded. This is an alternate assembly starting at zero, not a clutch dynamic simulation.
- Try bad mate. A mismatched rotary/bearing port is rejected without changing the assembly. Drag to orbit or pinch/scroll to zoom; Front and Oblique are fixed inspection views.
- No energy, load, torque, power or material throughput claims in MCH01. An output drum is an indicator, not a processing device.

## Interfaces

`mechanism.mjs`: declare/instantiate components with typed ports, compile validated position relations and signed affine transfer graph; `makeFixture({mode,coupled})`, `compileAssembly(spec)`, `evaluate(assembly,{time,commands})`, `tryAssembly(original,candidate)`, `gearOutline(geometry)`, `gearContactReceipt(assembly,observation)`. The declarative fixture assumes parallel fixed axes and explicit supports, rejects unsupported relations, incompatible or occupied ports, inconsistent placement/ratio/phase cycles, and separated engaged couplings. Pure evaluation is at declared seconds, not a renderer clock. Driver schedules are finite commands, not power stores. The graph consumes fixed fixtures, not canonical historical state.

`projection.mjs` consumes solver positions/angles, uses the exact shared gear outline and unchanged portable v2 native ink/solar style. No hidden pose clock. `main.mjs` controls time and projection; data-state contains solver, actual native transform receipt, profile fingerprint, rejection and shadow state. Physical support is a bounded footprint and bearing contact check, not stress analysis; an ideal specified drive does not imply energy sufficiency.

Next: MCH03 finite power, load and stoppage. Canonical integration, deep-time geology, materials/polish and power/production remain separately scoped. No private compute.

## MCH02 — compound transmission and rotary-to-linear motion

[Compound + crank](./?layout=compound-crank) · [single-stage crank](./?layout=crank) · [compound gears alone](./?layout=compound).

The intermediate shaft has two named axially separated hub ports; two 12:24 external stages use the same MCH01 tooth geometry and ordinary coaxial/mesh relations. Input +36 rpm → intermediate −18 rpm → output +9 rpm. The two gear planes are .76 m apart measured face clearance, and each actual sampled pitch sweep preserved its modeled ~7mm clearance. No extra animation clock.

The crank uses the output shaft's resolved mate and exposes an actual revolute pin. An explicit rod (1.9 modeled metres), second revolute pin and fixed X-axis prismatic guide compose a planar linkage with a validated reach, supported guide footprint and bounded slider envelope. Rotary driver phase yields the pin and actual constrained carriage position, rod angle and linear velocity. At radius .28/.45/.62, stroke .56/.90/1.24 modeled metres, same linkage graph; compound period 6.67s versus single reduction 3.33s with the same commanded input. The guide sleeves/rail and rod end geometry derive from the same frames.

Try **Inspect linkage**, change crank radius, Reverse, Drive off, Separate and Try short rod. Too-short rod/faulty joints are deliberately rejected unchanged. Assembly/radius/coupling changes reset the separate fixture clock; time scrub/drive events replay exact. The new view renders actual pin/rod/slider transformations and reports error in `data-state`; no standalone oscillator. All six radius/stage combinations and 1206 sampled poses qualified, with actual pin and rod-end coordinates agreeing to numerical precision. MCH01 remains a full functional regression. Both are only ideal kinematics; torque, power, energy, load and material processing start in subsequent milestones.

Pure additions: `linkage.mjs` exports `makeExtendedFixture`, `buildFixture`, `compileLinkage`, `evaluateLinkage` and `tryLinkage`. `linkage-view.mjs` projects verified constraint state. The fixture supports one inline positive-X branch, fixed parallel axes, no full collision/dynamics/force solver. Sampled gear envelopes and linkage endpoints are verified, not a universal continuous collision or real-world industrial design guarantee. 
