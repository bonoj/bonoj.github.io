# Eunoia — a little wonder every day

Independent entertainment laboratory for intellectually capable adults with varying sensory and motor access needs. Preserve intellectual agency as physical agency diminishes. No medical, cognitive-treatment or accessibility-conformance claims. No accounts, advertising, penalties, timers, or personal data collection. Explicit local model downloads only; remote model hosts and CDN see ordinary download requests, not inference prompts.

## Cold boot
Read CONJOINER.json and verify pinned manifest and all six member identities; read CORE, ROUTES, WORKSPACE, this README and latest CHRONICLE. Source is authoritative. Entry: Eunoia. Preserve other JITs and protected root.

## Architecture
- engine.mjs: deterministic puzzle generation, category adjudication, hints, model registry and fixed probes.
- inference.worker.mjs: interchangeable model adapter with one resident pipeline, load/generate, progress, explicit terminate/unload. Transformers.js 3.7.2; selectable WebGPU/WASM and q4/q4f16/q8/fp16; compatibility not assumed. Cache via browser library. No automatic fallback or weight downloads.
- index.html: accessible-first Affinity, 22–48px adjustable type, light/dark, large buttons, no precision gestures; settings persistent where storage available; optional experimental model explanation after correct solution (explicit opt-in, default off); fixed three-probe lab and JSON export. No inference required to play.

## Frontier E0003 — device evidence
Qwen3 0.6B WebGPU/q4f16 successfully loaded and completed all three probes; q4 failure retained. Candidate leads this single observed three-probe latency comparison, not normalized throughput or general quality. During play human supplied two inaccurate explanations: compass conflated with celestial positioning and Mercury incorrectly said to orbit Venus. The play excerpts are not model/config-attributed by exported telemetry. Keep all model-generated factual prose out of normal play; current explicit experimental opt-in remains. Next proposed implementation: curated per-category facts, deterministic explanation or selection of fact IDs, separate bounded fictional generation, matched grounded vs ungrounded probes and token counts. No production model selection or engine mutation in this evidence increment.

## Historical E0002
Actual Android browser WebGPU/q4 loads and three probes succeeded for SmolLM2 360M and Qwen2.5 0.5B. Both gave false classifications of oboe; no model answer authority. Qwen3 WebGPU/q4 load aborted, cause unknown. E0002 adds q4f16 (model-card example), failure export, opt-in experimental explanations; unchanged engine and worker. Next E0003: Qwen3 WebGPU/q4f16 trial; if unsuccessful, isolated WASM/q4 trial, then investigate runtime/adapter support; avoid repeatedly loading large models. Expand fixed probes with output token counts and grounded creativity/structured generation. No production model selected. See Chronicle for measurements and limits.

## Historical E0001
[Play](https://bonoj.github.io/jit/eunoia/). Three candidate models registered: SmolLM2 360M Instruct, Qwen2.5 0.5B Instruct, Qwen3 0.6B. Model repositories checked; browser/device/dtype combinations not verified. 30 curated semantic groups, deterministic six/nine-word puzzle variants; finite corpus, not unbounded generated puzzles. Model prose not answer authority. 4,800 deterministic assertions passed across 600 puzzles; source syntax checked. Next E0002: run actual smartphone model load and matched probes, record backend/quantization/load and generation times, failures and qualitative output; compare against deterministic no-model baseline. Do not expand the model-generated puzzle authority until validation design is justified. Explore literature and logic as separate engines later. No background worker outside open browser session.
