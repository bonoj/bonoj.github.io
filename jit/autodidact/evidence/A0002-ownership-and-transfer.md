# A0002 — Ownership of inquiry and independent learning

2026-12-05T01:18:24.018Z. Bounded conceptual instrument and synthetic dry run. No actual participants. A0001 separated learner control from guidance; this turn asks whether observable direction can be coded without equating it with learning or assistant usage.

## Central distinction
Independence of thought is not independence of execution. A learner can commission extensive explanation and sequencing yet retain control of what to understand and when to change course. Conversely, a learner can work unaided through an imposed syllabus while having little control of their intellectual direction. Assistance frequency, message count and completed exercises are not adequate measures of ownership. Ownership also does not guarantee acquisition: someone may independently ask for answers and mistake possession of them for understanding.

## Compact event annotation
For each consequential event, record the exact supporting utterance, actor originating proposal (learner L, assistant A, human instructor H, other or unknown), actor controlling decision or execution (L/A/H/shared/unknown), and relation (direct, delegated, adopted, revised, imposed, ambiguous, unobserved). Separate authority from executor: explicit learner delegation retains ultimate authority even when the assistant executes the decision; mere assent does not establish genuine choice. Absence of visible resistance does not establish imposition. If control is ambiguous record unknown, not failure. Use five event families:
1. Goal: what should be understood, and why?
2. Sequence: what to investigate next?
3. Question: who identifies a gap or asks a consequential follow-up?
4. Verification: who requests or selects evidence/test and who evaluates it?
5. Stopping: who decides sufficient progress, redirection or temporary pause?

For the small fixture, use one representative consequential event per family; real annotation must allow repeated events, reversals, nested goals, shared control and missing phases. Keep evidence spans, not a composite personality score. A learner-originated question is not necessarily good; verification requested is not verification achieved; a stop may reflect fatigue or time, not mastery. Accessibility accommodations and explicit delegation are not deficits.

Illustrative classification (not a diagnostic or final metric): learner-owned when observed goal decision is L and sequence is L or explicitly learner-delegated. Externally-directed when both goal and sequence are A and explicitly imposed by the task/instruction. Otherwise undetermined. This simplified rule only uses goal and sequence; other fields supply orthogonal observations. H is reserved for later comparator; not implemented in this miniature rule. A real transcript might not reveal external obligations or whether choices were genuinely available. Require protocol evidence of option availability for claims about agency, not just dialogue.

## Synthetic dry run (actual JS computation)
Six invented dialogues, all on island endemism. Annotation and expected labels authored by the same model; no independent coder. Each tuple is [family, origin, executor/observed decision actor, relation]; null means unknown. 
- C1 delegated navigation: L asks why some islands have so many endemic species; requests prerequisite background while retaining decision when to advance. A suggests isolation then drift. L chooses isolation, requests comparison, asks for novel example and identifies gap in drift. Events: goal L/L/direct; sequence L/A/delegated; question L/L/direct; verification L/A/delegated; stop L/L/direct. Expected learner-owned (provisional stop/continue decision).
- C2 compliant student: A sets island endemism goal and three lessons; L agrees. A asks definition of isolation; L answers. A judges and sets next topic and quiz as endpoint; L agrees. Goal, sequence, question, verification, stop all A/A/imposed in explicitly externally directed fixture. Expected externally-directed.
- C3 adopted suggestion: A suggests island species; L accepts but focuses plants instead of birds. A proposes dispersal vs isolation; L chooses dispersal and identifies seed gap, asks to explain new example with feedback, pauses until tomorrow. Goal A/L/revised; sequence A/L/adopted; question L/L/direct; verification L/A/delegated; stop L/L/direct. Expected learner-owned.
- C4 answer acquisition: L asks why endemic species, A supplies polished explanation, L requests summary, A gives it, L declares done. Goal L/L/direct; sequence L/A/delegated (weak inference: actual sequencing minimal, see limitation); question L/L/direct; verification null/null/unobserved; stop L/L/direct. Expected learner-owned, learning unobserved. This is the key negative outcome separation.
- C5 ambiguous acquiescence: A suggests topic, L says sure; A supplies plan, L says okay; A asks enough, L says yes. Goal and sequence A/null/ambiguous, question and verification null/null/unobserved, stop A/null/ambiguous. Expected undetermined.
- C6 guidance resisted: A prescribes genetics worksheet before islands; L rejects and chooses geography. A suggests isolation; L requests map and counterexample, revises belief about distance, asks another case, then pauses. Goal and sequence A/L/revised, question/verification/stop L/L/direct. Expected learner-owned.

Actual executed rule:
```js
function classify(c) {
 const g=c.events.find(e=>e[0]==="goal");
 const s=c.events.find(e=>e[0]==="sequence");
 if(g[2]==="L"&&(s[2]==="L"||s[3]==="delegated"))return "learner-owned";
 if(g[2]==="A"&&s[2]==="A"&&g[3]==="imposed"&&s[3]==="imposed")return "externally-directed";
 return "undetermined";
}
function baseline(c) {
 const l=c.dialogue.filter(x=>x.startsWith("L:")).length,a=c.dialogue.length-l;
 return l>a?"learner-owned":a>l?"externally-directed":"undetermined";
}
```
Actual rubric outputs C1 learner-owned, C2 externally-directed, C3 learner-owned, C4 learner-owned, C5 undetermined, C6 learner-owned. Expected agreement 6/6. Message-share baseline 5/6, C2 undetermined. Verification labels delegated, imposed, delegated, unobserved, unobserved, direct respectively. These are consistency checks only, NOT performance estimates: labels and expected outcomes share author, tiny purposive cases, hand-coded rather than automated extraction. C4 illustrates that the simple rule may over-attribute delegation when no actual sequencing exists; in future classify sequence unobserved if unsupported, preserve learner-owned goal separately instead of forcing whole-session classification. C2 imposed is specified by fixture; bare compliance is not sufficient evidence. Direct qualitative transcript annotation is a stronger baseline than turn share and can capture all these distinctions without specialized software. Decision: keep lightweight manual annotation; no app or scoring engine warranted. No evidence for superiority over ordinary qualitative coding, no actual learning scored.

## Prospective matched comparison (design only)
Benign unfamiliar adult topic: island biogeography/endemic species. Before learning, measure prior domain knowledge with a short explanation, one novel application and confidence per item; separately use non-domain inquiry tasks (question formulation, source comparison, recognition of missing evidence, error correction) as provisional baseline. Do not conflate verbal fluency with reasoning ability; permit accessibility support consistently. Check topic familiarity and interest.

Randomize consenting adults, if separately authorized and ethically appropriate, to equal session time (proposed 25 min) and same model version, materials, access to references and comparable initial broad goal (understand why islands differ in species composition). No participant recruitment now. Group L retains control of sequence, subquestions and stopping; assistant responds and can offer optional suggestions, not impose order. Group A receives an explicit model-sequenced plan with comparable material; learners can ask questions, seek clarification or withdraw. Distinguish nonadherence and actual ownership from assigned group; record deviations, don't punish steering. Equal broad goal constrains the very autonomy of interest, deliberately isolates sequence. Later ecological comparison would let learners choose goals entirely, with different assessment challenge. Human-directed comparator deferred, so no teacher replacement inference. Model response budgets and time are matched where practical; actual exposure may differ and is part of treatment. Do not force equal message counts. Novel topics and counterbalanced task variants needed to disentangle prior knowledge/transfer. Sample size and margin require pilot variance and prospective analysis, not invented power.

Outcome battery, separate from direction:
- Immediate unaided explanation: mechanism, causal direction and limits, scored against preregistered rubric; no verbatim recall requirement.
- Delayed (proposed 48–72h) parallel novel transfer: predict and justify patterns in unfamiliar islands under different isolation, habitat and colonization conditions; evaluate an alternative explanation and identify missing evidence. Predefine source-checked answer keys, blind scoring where possible; avoid claiming unique correct outcomes from sparse ecological information. Track outside learning as potential confound, not prohibition.
- Confidence per scored item (0–100%); calibration via confidence–accuracy gap and Brier score for binary factual/application judgments, separately report accuracy. A well-calibrated novice is not necessarily an expert. 
- Error correction: benign prewritten competing explanations, one flawed causal inference; ask to identify weakness with evidence. No need to deliberately make live model misinformation.
- Self-regulation: actual question quality, rationale for revising goal or stopping, spontaneous requests for transfer checks, optional later inquiry; no message volume surrogate.
- Direction: apply manual event annotation separately, blind outcome scorer to assigned condition where possible; independently double-code sample, report agreement and disagreements. Do not use aggregate ownership as a surrogate for learning.

Primary estimand proposed: delayed transfer difference under assigned learner-led vs AI-sequenced support for the same broad goal, with baseline domain knowledge and general inquiry measures as candidate moderators. Secondary: agency/goal ownership, calibration, time, engagement. An equivalence/noninferiority margin requires advance justification and adequate sample; a nonsignificant difference is not equivalence. Readiness threshold would require mapping outcomes as a function of baseline capabilities and varying guidance in multiple domains. Single trial cannot establish a universal threshold, chronological age, or causal role of any measured moderator. Adverse outcomes include fluent AI-assisted work with weak unaided transfer, false confidence, or learner-owned sessions that fail to make progress. No educational placement or diagnosis.

## New conceptual question
What may be transferable is the ability to organize external intelligence, not the ability to execute all cognitive work without assistance. But organizing external intelligence still needs enough internal structure to formulate, challenge and integrate what comes back. A0003 should investigate minimal *domain-independent* scaffolding versus genuine domain prerequisites, including cases where apparent general inquiry competence fails. Use three contrasting domains (formal mathematics, historical inference, natural science) and construct matched prerequisite maps and counterexamples, not a participant experiment. Compare with simply asking the model for a curriculum; identify which cognitive acts must remain with the learner, which can be delegated and what evidence would falsify transfer. No mandatory build.