# Trivia — reusable curated quiz engine

Independent JIT, model-authored content between deployments; deterministic browser execution. No model download, account, timer, analytics or remote inference. Arbitrary topic, question count (bounded by available questions), arbitrary ordered integer difficulty IDs/labels, two or more distinct options per question. Initial pack: 25 Hunger Games questions across all five novels, five per difficulty, book canon and spoilers. Difficulty is editorial rather than calibrated.

## Cold boot
Read CONJOINER.json; verify pinned manifest and six members, read CORE, ROUTES, WORKSPACE, this README, latest CHRONICLE and relevant source. Preserve unrelated JITs and protected root.

## Use and extend
[Play](https://bonoj.github.io/jit/trivia/). engine.mjs validates packs, seeded question/option shuffles, count/difficulty filtering, scoring and review. index.html renders one question at a time, immediate explanation/source, final score by difficulty, adjustable type and theme. Add a JSON file to packs/ and an entry to packs/index.json, or import a compatible JSON file locally. Schema example: packs/hunger-games-001.json. Source references are secondary web corroboration, not exhaustive primary-text verification; no claim of exact chapter citation or difficulty calibration.

## Frontier T0001
25 authored questions, 5 difficulty bands, deterministic rules checked on 100 seeds (5,800 assertions). Source syntax compiled. Browser/device acceptance remains separate. Next: new topic packs on request, difficulty calibration from voluntary play, improve distractors based on experience. No compulsory build. No dependency on Eunoia.
