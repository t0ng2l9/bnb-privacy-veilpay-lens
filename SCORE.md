# SCORE — builder self-assessment (NOT independent, NOT official)

Competition: BNB Privacy Hackathon, AnomaPay track "Onchain Privacy Made Easy" ($10,000 track pool).
Official judging is per-track on HackQuest; the fetched official pages do not publish the AnomaPay
rubric weights, so this scores against the track brief itself ("Use AnomaPay to make onchain
privacy easier to use or understand") plus generic hackathon dimensions. Harsh, winner-standard.

| Dimension | /100 | Reasoning |
|---|---|---|
| Track fit (privacy easier to use/understand) | 78 | Exposure score + planner + receipt directly teach and operationalize privacy. Docked: no actual AnomaPay SDK/contract integration — "use AnomaPay" is satisfied conceptually, not technically. A rival with a live shielded transfer beats us here. |
| Functionality / completeness | 82 | Real algorithms (k-anonymity, timing CV, denomination splitting, SHA-256 commitments), 10 passing tests, works offline. Docked: no wallet connection, no on-chain execution, CSV-only import. |
| UX / clarity | 74 | One page, samples preloaded, plain-language hints, honest limits section. Docked: no charts/graph view, no mobile polish pass, no screenshots yet. |
| Originality | 68 | Privacy-score tools exist; the analyze→plan→prove loop in one zero-dependency page is a decent twist, not a breakthrough. |
| Presentation readiness | 55 | README + submission copy ready; video pitch and X post not yet produced (need Diego's accounts/voice decision). |
| **Weighted overall** | **71** | Credible mid-field entry; prize requires the AnomaPay integration + video. |

## Biggest uplift (in order)
1. Integrate AnomaPay testnet shielded transfer (or at minimum link plan legs to its flow) — closes the track-fit gap.
2. Record 2–3 min demo video showing payroll sample scoring 76 vs shielded sample 13, then planner + receipt verify.
3. Add counterparty graph visualization and address-book import from a block explorer CSV export.
