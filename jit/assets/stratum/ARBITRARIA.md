# Arbitraria — founding direction and deferred migration

2026-12-28. Migration explicitly deferred by the human. Continue visual exploration in Stratum. This document is a founding design record, not authorization to create a repository or implement the new world.

## The discovery

Human: "That's the problem with authoring civilizations before the land exists."

We inverted causality. Eleven individually compelling architectural specimens were assembled into a world by assigning coordinates, regional terrain, elevations and possible trade corridors. Subsequent geography had to accommodate already-decided civilizations. A continuous mesh fixed topology but not causality. The resulting rectangular hills and periodic striping exposed the artificial construction. Layered 2D noise and radial blending improved the substrate but still preserved private analytic hills to accommodate existing architecture. Drainage was then calculated on that compromised geography and projected as blue strips and excessive lakes. The human rejected it. Each additional system became reconciliation with an authored outcome rather than a cause of the outcome.

Human: "Agreed. So here's the solution. We will migrate everything to a new repo, Arbitraria. But not yet. Let's turn off the hydrology you just authored for the time being and we will experiment a bit with visuals here."

## Causal order

1. Geology — elevation, substrates, mineral deposits. A shared continuous physical substrate, not terrain patches owned by settlements.
2. Hydrology — drainage, erosion, sedimentation, coastlines. Water participates in formation of geography, not decoration after construction. Climate supplies forcing; geology, climate and water may coevolve. This ordering describes dependency, not a mandatory one-pass pipeline.
3. Climate — temperature, precipitation, prevailing winds; spatially coherent fields and their evolution.
4. Ecology — soils, vegetation, succession, habitat and available resources.
5. Inhabitation — settlement, resource extraction, movement; inhabitants respond to affordances and constraints.
6. Civilization — infrastructure, specialization, exchange, institutions and material culture develop from situated activity.
7. History — growth, conflict, adaptation, abandonment; earlier layers continue changing and constrain later ones.

Begin with no civilizations whatsoever. Let land develop first; discover what it affords. Do not guarantee that any named Stratum civilization appears. No forced emergence, no predetermined coordinates, no narrative requirement that the resulting world resemble the anthology. Authored rules, material libraries and art direction are legitimate; authored outcomes must be identified as such.

## Stratum as a library of possibilities

Preserve the eleven specimens, their field notes and independent runnable pages. Their mechanisms become hypotheses, reusable architectural grammars and possible adaptations rather than predetermined geographical destinations:
- Industrial Stratum: layered infrastructure, conduits, trusses and partial burial; history visible through material superposition.
- Wellwood: settlement organized around water, radial circulation, timber and masonry, ecological succession.
- Citadel: crystalline suspended habitats and infrastructure; only where the world supports the requisite materials and physical laws.
- Tidemarrow: biological remains become architecture and eventually geology.
- Sunken Sun: heat cultivation, solar collection and ceramic production; city as appliance.
- Cloudloom: atmospheric water harvesting where moisture, topography, technology and scarcity make it advantageous.
- Rootvault: archive within living roots, material custody and fungal reclamation; emerges from relationships with enormous trees, not an assigned location.
- Glasswake: shade-dependent movement and settlement; habitable territory need not be stationary.
- Bellreef: civic communication through bells, coastal change and loss of vocabulary.
- Inversion: extraction and suspended settlement shaped by gravity and geology.
- Seedfleet: mobile agricultural infrastructure, seed reserves and material succession.

Earlier possible trade links (Cloudloom water to Wellwood/Seedfleet, Inversion ore to industry, Sunken Sun ceramics to Rootvault, Glasswake corridor, Tidemarrow/Bellreef maritime history) are hypotheses only. Actual exchange must depend on supply, demand, access, transport and history.

## Construction and advancement lessons

The miniature world is not inherently too complex to render. The initial architecture rebuilt all eleven regions on age changes, allocated arrays for faces/vertices/normals/colors/edges, combined and uploaded new geometry, disposed old buffers and duplicated edges. Do not solve this prematurely with aggressive simulation LOD or hiding the world. Construct once, advance in place. Stable entity/component identities, resident buffers, local mutations, instancing where appropriate, dirty tracking. Terrain remains resident except where geological change modifies it. Observer movement must not change canonical history. World 02's six cached stages and shared face buffers are a transitional optimization, not persistent causal entities; age-conditioned RNG can change unrelated structures. Preserve this distinction.

One continuous indexed terrain, shared vertices/normals, common elevation queries and water level. Architecture grounded in the common substrate, vegetation responding to environment. No private terrain patches, square masks or periodic sine coloration. Layered seeded 2D fields (continental elevation, ridges, detail, domain warp, moisture, coast) are useful tools, not substitutes for geological processes. Recover existing Strand terrain and Sylva hydrology/ecology before duplicating them.

## Water rejection and future acceptance

World 04 priority flood visited 15,625 vertices and conserved its dimensionless runoff to approximately 5.46e-12. This establishes a limited routing invariant, not convincing geography or physical water behavior. Its 502 threshold cells and 1071 depression cells were projected as strips and excessive lakes. Human: "Nope, those rivers are like blue tape strips. And now there are lakes everywhere."

Retain computation as a rejected visual witness and possible algorithmic component. Rivers require continuous channels/valleys carved into the substrate, drainage hierarchy and tributary convergence; water occupies channels rather than overlays. Lakes require catchment, supply, retention and loss; most depressions need not fill. Shorelines derive from terrain/water intersection. Erosion and sediment transport change terrain. Validate connected ocean versus isolated below-sea depressions, basin spill and water budgets, channel continuity and actual pixels. No claim of dynamic hydrology from static runoff accumulation. Hydrology execution, river/lake geometry and riparian tint suspended in World 04 commit 3b2e1ed; sea and layered terrain retained.

## Visual exploration before migration

Stratum remains the visual playground. Graphics are legible projections of interesting systems, not the objective. Preserve original ink and investigate successful external illustrative implementations before writing approximations. The first selective ink/toon/engraving/pigment profiles were rejected; sinusoidal engraving was not meaningful mark construction. Reference register and illustrative rendering plan remain authoritative for exploration. Prioritize upstream visual witnesses, exact source recovery, licensing, stable surface marks, actual render comparison and mobile performance. Keep all rejected experiments as evidence rather than silently replacing them.

## Migration boundary and recovery

No Arbitraria repository creation, transfer, deletion, rename or consolidation is authorized yet. When explicitly authorized, inventory all Stratum source, atlas, specimens, lab, world versions, plans, references, evidence, rejected approaches and dependencies; preserve provenance and original links. Recover relevant Home WORLD-MORPHOGENESIS doctrine, Strand, Sylva, Patina, Material Laboratory, Mythogenesis and Evermore precedents without assuming wholesale migration of those independent repositories. Determine actual reusable code and authority boundaries before adoption. Preserve executable originals and distinguish exact reuse from adaptation and semantic precedent. The scope of "everything" beyond Stratum must be confirmed from the inventory, not guessed.

Cold entry should recover and read the founding record, atlas, visual program and reference register, then report readiness without advancing. Current frontier: visual experiments in Stratum, hydrology suspended, migration deferred. No browser acceptance of the suspended build yet.

## Local recovery links

- [Atlas](./ATLAS.md)
- [Illustrative rendering program](./ILLUSTRATIVE-RENDERING.md)
- [Rendering references](./RENDERING-REFERENCES.md)
- [World 01](./world.html)
- [World 02](./world-02.html)
- [World 03](./world-03.html)
- [World 04 suspended](./world-04.html?v=3b2e1ed)
- [Home world morphogenesis doctrine](https://github.com/bonoj/Home/blob/main/WORLD-MORPHOGENESIS.md)

## Naming and canonical world

Human corrected the intended name to **Arbitraria**, and identified it as a great name for the canonical world of Battle Wars. Preserve that connection to Mythogenesis; exact integration and canonical history reconciliation remain deferred.


## What might elevate Arbitraria — one world, many apertures

The Stratum screenshots demonstrate an economical visual vocabulary: recognizable silhouettes, material palettes and structural grammars, with distant landmarks inviting exploration. This is not itself a remarkable rendering achievement. Its significance is that the same geometry could support first-person wandering, third-person traversal, ARPG encounters, tower defense, RTS production and territorial strategy, and world-scale historical observation. A Cloudloom tower can be a landmark, a defensive position, a water-producing asset or an archaeological specimen depending on the observer and historical moment. Gameplay is a mode of participation in a persistent world, not the organizing principle of its existence. Geometry and civilization should not need to know which game is being played. Pursue environmental richness (ground texture, atmosphere, vegetation, shadows and material variation) without sacrificing minimalist illustrative legibility.

The potentially unusual foundation is convergence across independently developed investigations: Strand (physical substrate and destruction), Sylva (ecology and resource circulation), Patina (relational construction), Material Lab (material identity and degradation), Mythogenesis (entities, relationships and historical causality), Etymogenesis (linguistic drift), Evermore (situated agents and labor), Stratum (architectural manifestation), Mimesis (physical-to-digital representation), Conjoiner (persistent model-mediated engineering), Exordium (experimental incubation). These are candidate capabilities, not an integrated engine. Simulation-first worlds are not unprecedented: Dwarf Fortress, RimWorld and Minecraft explore related territory. The distinguishing ambition is general machinery not owned by any one gameplay genre.

The entity in relation is the fundamental unit. A building is a relationship among materials, inhabitants, resources, geography and history; a word is not merely a string, a ruin not merely a mesh, a road not merely a spline. Observable forms should manifest relationships that actually developed over time. Conjoiner and Exordium contribute a second ambition: compounding curiosity and inexpensive human interventions into durable executable infrastructure.

### The elevating witness

Generate a continent without designing any settlements. Let its ecology develop, inhabitants establish themselves, civilizations construct infrastructure and centuries pass. Enter that world on foot. Discover a ruined tower. Examine its material degradation. Recover the name of the civilization that built it and trace that name through linguistic drift. Understand why the tower was constructed, what resources sustained it and why it was abandoned.

None of that history was invented upon the observer's arrival. It actually occurred within the simulation.

Climb the tower, defend it, restore it or establish a settlement around it. Those actions become part of subsequent history. Switch to a strategic or historical aperture without replacing the world or its causal record.

**One world. Many scales. Many forms of participation. One causal history.**

This is a prospective integration witness, not a claim of present capability or novelty. Acceptance requires actual interoperability, stable identities, causal provenance across layers, consistent spatial and temporal scales, replayable history, meaningful observer actions and verified rendering. Distinguish procedural variation from emergence. Current systems have not demonstrated this end-to-end; the harness also remains vulnerable to failures requiring human intervention. Do not mistake coherent doctrine for engineering maturity. Migration remains deferred.

[Atmospheric and dynamic phenomena program](./PHENOMENA.md) — all fifteen proposed visual investigations, existing atmospheric acceptance and nightfall-first continuation. Migration deferred.
