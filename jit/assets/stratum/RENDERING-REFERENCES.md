# Illustrative rendering — reference recovery register

Status: leads from conversation, not yet independently verified. No license or compatibility claims are made until source inspection.

| Reference | URL | Investigation |
|---|---|---|
| Graphite Sketch Shader | https://www.akshaypachouri.com/lab/graphite-sketch-shader/ | Outline, tonal marks, shadow hatching, shader source availability |
| Blender-to-Three.js Sketch Shaders | https://github.com/andrewwoan/blender-to-threejs-sketchy-shader-and-demo-portfolios | Inspect each shader variant, source license, dependencies and coordinate spaces |
| Codrops procedural texture shader | https://tympanus.net/codrops/2026/12/03/procedural-organic-texture/ | Verify article and code availability; engraving, granulation, multiscale noise |
| Real-time hatching research | https://cg.iit.bme.hu/~umitomi/NPR/RealtimeHatchingSmall.pdf | Tonal art maps, stroke coherence, mip transitions, implementation availability |
| Ambient occlusion for NPR | https://cs.rpi.edu/~cutler/publications/lajzer_nottingham_i3d09.pdf | Contact emphasis, illustrative shading, algorithm and implementation availability |
| Three.js upstream | https://github.com/mrdoob/three.js/tree/r160 | Pinned renderer, EdgesGeometry, toon materials, SSAO and other compatible examples; inspect exact release and license |

## Required recovery receipt per reference

Record retrieval date, canonical URL, exact revision or publication, license and asset restrictions, source paths, dependencies, technique, coordinate space, inputs, output, temporal behavior, cost assumptions, and reproducible example. Classify as exact reuse, adaptation, independently implemented principle, inspiration only, unavailable or rejected. Public visibility is not permission to reuse. Verify article links; recover canonical alternatives if broken. Preserve attribution and notices for incorporated code.

## Experiment contract

First reproduce or inspect the upstream result in isolation when feasible. Then port the smallest useful implementation into the Stratum comparison lab, preserving baseline geometry and controls. Capture paired views and moving-camera/light evidence; measure incremental mobile cost. Record failures and incompatibilities. Do not silently substitute an approximation for a recovered implementation. A paper without reusable code remains a research input, not an open-source dependency.

Expand the register through upstream citations and repositories when they offer complementary techniques, especially stable silhouettes, tonal art maps, object-space hatching, stippling, pigment and atmospheric line attenuation. Search existing Strand/Patina/Material Laboratory machinery before implementing duplicates.

No source has been recovered or adopted by this documentation turn.

## Exploration 01 — 2026-12-28

Human rejected all initial lab profiles; engraving especially wrong. Retain lab infrastructure only. No new shader implementation authorized by this exploration turn.

Recovered public documentation and research abstracts:
- Praun et al. SIGGRAPH 2001 https://gfx.cs.princeton.edu/pubs/Praun_2001_RH/index.php : nested tone-dependent strokes, coherent mip scales, curvature-aligned lapped parameterization. Research principle, no reusable code license established. Webb et al. NPAR 2002 https://gfx.cs.princeton.edu/proj/fine_tone/ extends tone control and color.
- Jaume Sanchez https://github.com/spite/sketch and https://spite.github.io/sketch/ : MIT repository code, WebGL2/Three.js, cross-hatch, post-cross-hatch, post-technical, post-cartoon, scribble, halftone families. Author warns mobile performance. Paper textures/models separately licensed. Priority source recovery; exact commit and files not yet inspected. https://github.com/spite/cross-hatching and https://www.clicktorelease.com/code/cross-hatching/ : README MIT, tonal art map based shader, old Three compatibility unresolved.
- Andrew Woan https://github.com/andrewwoan/blender-to-threejs-sketchy-shader-and-demo-portfolios : README describes MIT code, four WebGPU/TSL methods, generated crosshatch.js and markSheets.js, UV density, nested stroke ranks, normal/id prepass, inverted hull and CPU contour chaining. README explicitly warns technical text AI-generated; verify source. Three 0.183.2 mentioned in README library list, not r160. Prefer sheet generation recovery and GLSL adaptation, no silent renderer upgrade. Upstream portfolio extraction rights require checking.
- Akshay Pachouri https://www.akshaypachouri.com/lab/graphite-sketch-shader/ : page declares MIT, color + normal Sobel pass with noise warp, PencilLinesPass, half-float normal target. Actual source and revision outstanding; screen-space coherence must be evaluated.
- https://github.com/mattatz/THREE.Watercolor : MIT code, Watercolor.js and WatercolorPass.js, legacy EffectComposer/ImageUtils, paper texture required. Port candidate after source inspection. https://github.com/gracelgilbert/watercolor-stylization : research implementation with per-object bleed controls, demo https://gracelgilbert.github.io/watercolor-stylization/ ; license unverified. Montesdeoca et al. art-directed watercolor research: edge darkening, bleed, dryness, turbulence; not just noise.
- https://cs.rpi.edu/~cutler/publications/lajzer_nottingham_i3d09.pdf : Lajzer et al. 2009, normal/depth prepass, SSAO blur, toon shading with multiplicative AO, L*a*b* lightness threshold, outlines. Research principle; pinned Three SSAOPass source recovery outstanding.
- https://tympanus.net/codrops/2026/12/03/procedural-organic-texture/ : Propagande TSL WebGPU background, staged Voronoi/hatch/grain/gradient, useful print art direction but screen-space background not surface-coherent geometry. Inspiration only pending source/license.

Priority: inspect and pin spite/sketch exact modules and dependencies; reproduce upstream demo before port; recover Woan stroke sheets and verify rights; inspect WatercolorPass and r160 SSAOPass; compare original outputs with human before inventing new variants. No actual live demo interaction or source-file audit completed this turn; no claims of visual acceptance. Prioritize static marks, no boil by default. Preserve palette and geometry. Separate screen-space style from surface-anchored marks.

## Interactive upstream viewing shortlist

- [Tonal crosshatching](https://spite.github.io/cross-hatching/) — lighting-dependent stroke density.
- [Digital Inktober cabinet](https://spite.github.io/sketch/) — prioritize Technical Illustration (post-technical), Crosshatching III, Illustrated Color (post-cartoon II), and Blueprint. Select these from the upstream cabinet; individual deep links not independently recovered in this persistence turn.
- Proposed pairings: Technical Illustration × Industrial; Crosshatching III × Tidemarrow.

These are upstream visual witnesses, not Stratum ports. Record human impressions before implementation. No live rendering or local archival of upstream code/assets performed.
