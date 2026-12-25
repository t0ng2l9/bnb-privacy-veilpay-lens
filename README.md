# VeilPay Lens

**See what your payments reveal — then shield them.**

Built for the **BNB Privacy Hackathon** (AnomaPay track: *Onchain Privacy Made Easy*),
15 Dec 2026 – 15 Jan 2027. Official pages:
<https://www.bnbchain.org/en/blog/introducing-the-bnb-chain-privacy-hackathon-with-65-000-in-base-prizes>
· <https://www.hackquest.io/hackathons/BNB-Privacy-Hackathon>

## The problem
On a public chain, a payment history is a biography: salary amount and payday, rent, who you pay,
how often. Most users have never *seen* their own exposure, so "privacy" stays abstract.

## What it does (all client-side, zero dependencies, no data leaves the page)
1. **Exposure analyzer** — paste a CSV of payments (`from,to,amount,timestamp,label`) and get a
   0–100 exposure score from six real, explainable factors: address reuse, unique-amount
   fingerprinting (k-anonymity), predictable timing (coefficient of variation of inter-arrival
   gaps), counterparty concentration, round-number amounts, and memo/label leakage. Each factor
   comes with the concrete fix.
2. **Shielded payment planner** — splits a payment into common denominations (like cash bills)
   and spreads legs over a randomized window with a seeded RNG, so the plan is reproducible for
   audit. Residuals that cannot use a common denomination are flagged, not hidden.
3. **Selective-disclosure receipt** — SHA-256 commitment (`salt|from|to|amount|ts`) that can be
   published now and revealed later to a single auditor, mirroring viewing-key workflows in
   shielded payment systems such as AnomaPay.

## Honest limits
VeilPay Lens analyzes and plans; it does not move funds. Executing a plan needs a shielded rail
(e.g. AnomaPay on BNB Chain). Denomination splitting on a *public* chain only removes amount
fingerprints — it does not hide the sender. The UI says this explicitly.

## Run it
Open `index.html` in any browser, or serve the folder:
```bash
python3 -m http.server 8000   # then http://localhost:8000
```
## Test it
```bash
node test/core.test.js        # 10 tests: parsing, scoring contrast, splitting, receipts
```
Core logic lives in `src/core.js` and is shared verbatim between browser and Node tests.

## AI disclosure
This project was built with AI assistance (Muse, an AI agent) under the direction of
Zetong Liu, as explicitly welcomed by the AnomaPay track ("Technical builds, LLM-assisted
projects and non-code entries are welcome"). All scoring formulas, limits and claims above were
checked against the test suite; no real user data is used anywhere — samples are synthetic.

## License
MIT — see `LICENSE`.
