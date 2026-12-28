# Painterly World structure

Target: engine/{geometry,materials,simulation}, world/, runtime/, tests/, experiments/, evidence/{attempts,results}, workspace/.

Phase 1: evidence and attempts separated. Root runtime files remain for existing public URLs and deployment bundler compatibility. Move source only with import and CI migration in one commit. Keep root README, index and stable public entrypoints.

Phase 2: 12 standalone tests moved to tests/ with root compatibility entrypoints; CI targets new path. Shared mesh-audit remains runtime operator.

Geometry, materials, world grammars and historical experiment implementations relocated. Root compatibility modules preserve public URLs and bundler contract. New work belongs in structured directories; workspace metadata remains root for cold entry. Migration runtime verification pending.
