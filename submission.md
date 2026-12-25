# Submission package — BNB Privacy Hackathon (AnomaPay track)

- Official: https://www.bnbchain.org/en/blog/introducing-the-bnb-chain-privacy-hackathon-with-65-000-in-base-prizes
- Submit on: https://www.hackquest.io/hackathons/BNB-Privacy-Hackathon
- Deadline: 2027-01-15 23:59 UTC = **2027-01-16 07:59 Asia/Shanghai (Saturday)**
- Track prize pool: $10,000 (total base prizes $65,000 across 9 tracks)
- Required links (official): project codebase, app website, X post introducing the product, video pitch.

## Title
VeilPay Lens — See What Your Payments Reveal, Then Shield Them

## Tagline
A zero-dependency privacy lens for BNB Chain payments: measure your exposure, plan a shielded payment, prove one payment without revealing the rest.

## Description (paste-ready)
On a public chain, your payment history is a biography — salary, rent, payday rhythm, who you pay.
VeilPay Lens makes that exposure visible and fixable, entirely in the browser:

1. **Exposure analyzer** — paste payment CSV, get a 0–100 score from six explainable factors
   (address reuse, unique-amount fingerprinting, predictable timing, counterparty concentration,
   round numbers, memo leakage), each with the concrete fix.
2. **Shielded payment planner** — splits a payment into common denominations and spreads legs
   over a randomized, seed-reproducible schedule; un-shieldable residuals are flagged honestly.
3. **Selective-disclosure receipt** — publish a SHA-256 commitment now, reveal the preimage to
   one auditor later — the viewing-key idea behind shielded systems like AnomaPay, made tangible.

Honest limits: VeilPay Lens analyzes and plans; execution needs a shielded rail such as AnomaPay
on BNB Chain. No data leaves the page; samples are synthetic.

## Built with
Vanilla JavaScript (zero dependencies), WebCrypto SHA-256, Node.js test suite (10 tests).

## AI disclosure (paste-ready)
Built with AI assistance (Muse) under the direction of Zetong Liu, per the AnomaPay track's
explicit welcome of LLM-assisted projects. Scoring formulas and claims are covered by the
included test suite.

## X post draft
Your salary, rent and payday are readable by anyone on a public chain. 🔍
VeilPay Lens scores your payment exposure 0–100, plans a shielded version (common denominations
+ randomized timing), and lets you prove one payment to an auditor without revealing the rest.
Built for the @BNBCHAIN Privacy Hackathon, AnomaPay track. [app link] [repo link]

## Video pitch script (~2.5 min)
0:00 Hook: "This wallet's salary is 3,000, paid on the 1st, rent 1,200 on the 5th. I know because
the chain told me." Show analyzer on payroll sample (score 76 vs shielded sample 13, factors lighting up).
0:45 Contrast: shielded sample scores far lower — explain reuse/amount/timing in one line each.
1:15 Planner: split 3,000 into denomination legs with jitter; point at residual honesty.
1:50 Receipt: create commitment, verify reveal, tamper amount → verification fails.
2:20 Close: "Privacy you can measure is privacy you can fix. VeilPay Lens + AnomaPay on BNB Chain."

## Submission steps for parent/Diego
1. Create public GitHub repo under t0ng2l9, push this folder (expanded source, MIT LICENSE at root).
2. Deploy static site (GitHub Pages) → app website URL.
3. Register on HackQuest (Google login preferred), select AnomaPay track.
4. Post X intro from Diego's account; record/upload video pitch (Diego voice or approved narration).
5. Submit four links on HackQuest before deadline; screenshot confirmation.

## Still missing
- GitHub repo + Pages deployment (parent browser/GitHub step)
- X post (Diego's account)
- Video pitch recording/upload
- Optional but high-value: AnomaPay testnet integration before submitting
- Prize payout currency/method for AnomaPay track not stated on fetched official pages — confirm on HackQuest track page at registration; China eligibility: no country restriction found on official BNB/HackQuest pages fetched 2026-12-25, re-confirm in HackQuest terms at signup.
