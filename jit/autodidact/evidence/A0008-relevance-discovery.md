# A0008 — Relevance discovery and countermodels

2026-12-05T01:58:41.868Z. Human arrow; recovered A0007 and unchanged Conjoiner pin. A0007 assumed a known relevant-field ordering. Here compute relevance from an explicit finite evaluator rather than supply the ordering. This tests a limited computational analogue of discovering which unknowns matter; it does not establish that a learner can formulate the evaluator, generate exhaustive worlds, or recognize unknown unknowns. No learner study or independent inference comparison.

## Distinguishing target and context

A placeholder's adequacy is not an intrinsic scalar property. It depends on the question, the scope of its known interface, and the set of compatible interpretations. The same abstraction can be sufficient for one inquiry and insufficient for another.

For a finite Cartesian set of worlds, an elementary witness of field relevance is a pair of worlds differing only in that field, with distinct answers to the same question. Search these pairs across compatible contexts, not just around one current assignment. If every compatible world yields the same answer, the answer is invariant within the modeled domain. If they differ, preserve the unknown, distinguish possible from actual, and seek an observation that separates the alternatives. This is a computationally expensive toy operation, not a prescription for enumerating human thought.

Crucial qualification: in a Cartesian domain, any two points can be joined by single-field changes. Thus a nonconstant function must change somewhere on such a path. In a constrained domain, intermediate assignments may be impossible. Single-field witnesses can disappear without the question becoming invariant. A different test asks whether observing a field partitions the remaining worlds by answer; this is distinct from whether changing the field causally affects the answer. Correlation alone does not establish intervention effects.

## Executed finite experiment

[Instrument](../instruments/A0008-relevance.mjs) 39fc719e11d1bd9b529545af12aa94f44f723c96; [witness](A0008-witness.json) 78eb05225d5ec03cad70ba21b6c202da6d1c775b. Five paired inquiry contexts, three binary dimensions each, eight stipulated worlds per context. Each pair contains one invariant question and one question depending on previously unresolved details. Search all pairs for single-field answer changes; after observations, recompute on remaining worlds. Compare fixed-order inspection with early stopping on invariance against computed-relevance inspection with the same stopping rule. Both have access to the same authored evaluator and permitted observations. No predeclared relevance ordering is supplied to the second policy. Costs are artificial inspection counts, excluding computation; attempts to obtain unavailable evidence cost one inspection this time. Equal per-question budgets 0–3. No probabilities or physical cost model.

| Context | Invariant question | Changed question | Computed relevant fields |
|---|---|---|---|
| Arithmetic interface | 4+7 under a guaranteed sum contract | Is the algorithm recursive? | algorithm |
| Historical record (fictional) | Does the log report a telescope shipment? | Which vessel actually brought it? | vessel; witness unavailable |
| Calibration | Is y=s*x+b increasing for stipulated positive s? | What is y at x=3? | scale, offset |
| Conjunctive exception | Does an exception occur with A present and B absent? | Does it occur in the case when both conditions are unknown? | A, B |
| Category boundary | Is an interior object a member under either definition? | Is this object a member under the applicable definition? | definition, object |

The local-at-actual diagnostic uses an omniscient actual assignment, not available evidence. For the conjunctive exception with actual A=B=0, both single-field changes from that assignment leave the result false. The global pair search nevertheless finds both fields relevant across other contexts. In general the absence of a locally visible effect does not establish global irrelevance. The fixed-condition questions F4Q1/F5Q1 are hypothetical queries rather than questions about each world's actual assignment; the evaluator is accordingly constant. F4Q2 originally asked "can" the exception occur, which is answerable from the premise alone. Corrected the question wording to ask actual occurrence, matching the already executed answer function. Only the displayed label changed; previously executed function bodies, test outcomes, and counts unchanged. No new native-module execution claimed.

Actual budget sweep:
| Per-question budget | Ordered: resolved/open | Ordered inspections | Countermodel: resolved/open | Countermodel inspections |
|---:|---:|---:|---:|---:|
| 0 | 5/5 | 0 | 5/5 | 0 |
| 1 | 7/3 | 5 | 7/3 | 5 |
| 2 | 9/1 | 8 | 9/1 | 7 |
| 3 | 9/1 | 9 | 9/1 | 7 |

Six deterministic checks passed: five invariants, five changes in relevance on goal shift, conjunctive local blind spot, unavailable witness remains unresolved, category boundary dependencies, and validity of recorded single-field witnesses. Both approaches attain the same nine resolved questions, leaving vessel identity open. Only a modest two-inspection difference at budget 3, with computational overhead unpriced. There is no claim of net efficiency. The ordered baseline here is stronger than A0007's exhaustive baseline because it also stops when answers agree; field ordering happens to favor important fields in these cases. An ordinary capable reasoner can discover the same distinctions directly.

## Adverse probe — constrained alternatives

Executed a separate Code Mode probe, persisted in the witness JSON but not part of the module: worlds (a,b) in {(0,0),(1,1)}, each with either label X/Y, answer a==1. Three checks passed: answer varies; no opposite-answer worlds differ in exactly one field; either a or b alone suffices observationally to distinguish answer. Hence the main single-field relevance detector would not discover an inspection candidate in this domain. A coupled change of {a,b} is a witness to answer variation, not proof that both measurements are required. A general observation-selection mechanism can partition worlds by observed field/value and evaluate residual answer ambiguity, without interpreting the observation causally. If actual alternatives are absent from the model, even this cannot guarantee a justified conclusion. This counterexample limits the main instrument rather than prompting an unbounded new software system.

## Model-assistance comparator (worked conceptual comparison, not executed independent treatments)

Ordinary question-directed competent assistance and explicit countermodel assistance have identical stipulated case information. Ordinary reasoning can give 11 by the stated contract, distinguish a record's content from attribution, note positive scale ensures monotonicity but calculate actual value only given both scale and offset, identify conjunction, and separate a boundary definition from an interior example. A countermodel request exposes precisely why these conclusions differ: find two compatible interpretations yielding different answers; identify what observation would distinguish them; keep scope and residual uncertainty explicit. Both can preserve the unresolved vessel identity. No reason to claim the prompt or graph outperforms good ordinary assistance; no independent model calls, blinded scoring, or learner evidence. The differentiating question for future testing is whether this explicit operation is useful as a *learnable strategy* for people who do not already know which assumptions matter.

Candidate inquiry instruction: "What would have to differ for my answer to change? Can you construct two plausible interpretations compatible with what we know, and show where their answers diverge? Which observation or prerequisite would distinguish them? Which assumptions are we not testing?" This is not a mandatory script. It can be invoked when uncertainty matters; the learner retains ownership of direction. In real domains, alternative models must be substantively plausible and externally grounded where needed, not merely logically imaginable. An answer may remain conditional rather than definitive.

## Return to the human question

Current synthetic experiments demonstrate distinctions in an external representation: identity, open-world uncertainty, scoped abstraction, revision, and countermodel-based relevance. They cannot reveal developmental sufficiency or establish a numerical seed. We have reached a point where further toy variations alone risk replacing the actual question with software correctness. Counterfactual imagination, detecting conceptual gaps, recognizing claim type, understanding the difference between possibility and actuality, tolerating uncertainty, and directing assistance are candidate teachable faculties; some can emerge separately, others may need domain grounding. We should ask what empirical human research says about their acquisition, not assume they are present once someone can name them.

A0009 proposed: return to developmental and educational research on the emergence and teachability of question formation, counterfactual/relational reasoning, metacognitive uncertainty monitoring, evidence evaluation, and self-directed AI learning. Look for task-specific developmental variation, interventions that improve transfer, and counterexamples to a common threshold. Identify what must be internalized, what can be delegated, and what cannot yet be measured. Distinguish age trends from individual readiness, evidence of performance from independent ownership of learning, and child research from proposed adult tests. Then determine whether a compact practical inquiry scaffold deserves a prospective test against capable ordinary assistance. No recruitment, minor data, compulsory application, or automated educational placement. No universal age or readiness score inferred from these fixtures.
