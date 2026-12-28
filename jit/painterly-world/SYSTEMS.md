# World engine system inventory

Provisional capability map, not implementation status or a serial backlog. Entity in relation is the fundamental unit. Systems own domain constraints and state; projection consumes validated state. Each system must declare inputs, outputs, invariants, scale, dependencies and permitted agent interventions.

## World substrate

| System | Responsibility |
|---|---|
| Ontology | Entity types, properties and capabilities |
| Spatial topology | Regions, volumes, boundaries and adjacency |
| Reference frames | Local and global coordinates, orientation and scale |
| Constraint resolution | Determine where entities can exist and why |
| Time | Simulation clocks and multiscale advancement |
| Causality | Dependencies, events and propagation of change |
| History | Persistent state, provenance and deterministic replay |
| Spatial indexing | Efficient neighborhood and intersection queries |

## Physical integrity

| System | Responsibility |
|---|---|
| Solid geometry | Valid volumes, surfaces and boundaries |
| Contact | Mating surfaces, joints and permitted intersections |
| Structural support | Continuous load paths and stability |
| Mechanics | Forces, motion, friction and inertia |
| Kinematics | Articulations, axles, hinges and transmissions |
| Containment | Enclosed volumes, vessels and barriers |
| Fluid dynamics | Water levels, pressure, flow and free surfaces |
| Thermodynamics | Heat transfer and phase changes |
| Energy | Sources, storage, conversion and consumption |
| Material failure | Fracture, deformation, fatigue and collapse |

## Living environment

| System | Responsibility |
|---|---|
| Geology | Terrain formation, strata and mineral distribution |
| Hydrology | Watersheds, drainage, groundwater and precipitation |
| Climate | Temperature, humidity and seasonal variation |
| Meteorology | Wind, clouds, rain and local weather |
| Soil | Nutrients, moisture, composition and erosion |
| Botany | Germination, roots, branching and foliage |
| Ecology | Competition, succession and symbiosis |
| Organisms | Metabolism, movement and biological needs |
| Decomposition | Decay, nutrient recycling and organic accumulation |
| Population | Reproduction, dispersal and mortality |

## Constructed environment

| System | Responsibility |
|---|---|
| Fabrication | Manufacture components from available materials |
| Construction | Assemble components through valid interfaces |
| Architecture | Generate spaces according to purpose and constraints |
| Circulation | Paths, stairs, bridges, entrances and accessibility |
| Infrastructure | Resource distribution and waste removal |
| Machinery | Functional assemblies that transform energy or resources |
| Settlement | Spatial organization around geography, needs and access |
| Maintenance | Repair, replacement and upkeep |
| Ruination | Abandonment, deterioration and reclamation |

## Perceptual world

| System | Responsibility |
|---|---|
| Material optics | Reflectance, transmission, roughness and scattering |
| Surface morphology | Grain, pores, cracks and fabrication marks |
| Weathering | Spatially differentiated wear, corrosion and patina |
| Illumination | Moving light sources and indirect illumination |
| Atmosphere | Volumetric scattering, mist and aerial perspective |
| Vegetation projection | Coherent foliage, canopy and fine botanical detail |
| Water optics | Reflection, refraction, turbidity and surface motion |
| Composition | Framing, visual hierarchy, rhythm and depth |
| Color | Tonal relationships and environmental color variation |
| Acoustics | Spatial sound, propagation and environmental soundscapes |
| Rendering | Multiscale detail, temporal stability and performance |

## Agency and malleability

| System | Responsibility |
|---|---|
| Perception | What an agent can observe and understand |
| Affordances | What actions an entity permits |
| Intent | Goals, needs and preferences |
| Planning | Discover feasible sequences of actions |
| Navigation | Traverse the actual spatial world |
| Manipulation | Move, modify, join and dismantle entities |
| Resource economy | Acquisition, exchange, storage and consumption |
| Knowledge | Local beliefs, discovery and communication |
| Coordination | Cooperation, conflict and collective action |
| Intervention | Introduce new entities, ideas or conditions into the simulation |
| Authority | Determine who or what may alter particular world state |

## Verification and observation

| System | Responsibility |
|---|---|
| Invariant checking | Detect physically or logically invalid states |
| Semantic validation | Determine whether assemblies actually fulfill their purpose |
| Negative fixtures | Prove that invalid constructions are rejected |
| Visual inspection | Independently evaluate rendered spatial coherence |
| Perceptual evaluation | Compare aesthetic quality against reference imagery |
| Instrumentation | Expose causes, state transitions and resource flows |
| Experimentation | Compare alternative rules and seeded worlds |
| Persistence | Retain worlds, evidence and reproducible histories |

## Cross-system contract

World edits are transactions over relationships, not arbitrary scene graph mutations. Changes invalidate dependent constraints and trigger local re-resolution, simulation and projection. Reject impossible edits with causal explanations. Use approximate models where justified by scale and evidence; no placeholder water. Beauty and independent rendered review are acceptance criteria.


## Cooperation

An agent wishing to build a bridge does not place a bridge mesh. It expresses an intent to connect two locations. Geography, access, materials, structural constraints and available resources determine what can be constructed. The resulting bridge subsequently participates in weathering, ecology, circulation and history. That is the distinction between an editable scene and a malleable world.

World substrate → physical constraints → nature, construction and agency → perceptual projection → observation and verification → feedback into world substrate. The 67 systems form a capability map, not a sequential implementation backlog. Define common interfaces so systems cooperate without becoming an inseparable monolith.

## Inherited engineering practice

Every listed system inherits [ENGINEERING.md](ENGINEERING.md), including discovery, reuse, independent verification and the system maturation record. This is a governing policy, not a claim that the records already exist.
