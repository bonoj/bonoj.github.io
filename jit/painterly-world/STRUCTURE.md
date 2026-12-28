# Painterly World structure

Target: engine/{geometry,materials,simulation}, world/, runtime/, tests/, experiments/, evidence/{attempts,results}, workspace/.

Phase 1: evidence and attempts separated. Root runtime files remain for existing public URLs and deployment bundler compatibility. Move source only with import and CI migration in one commit. Keep root README, index and stable public entrypoints.
