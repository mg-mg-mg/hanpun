# Hanpun — submission (Show Me the Use Case, CKB Fiber Product Hackathon)

Prepared 2026-12-18 (KST). Deadline 2026-12-19 08:59 KST. Platform: CKBoost.

## 1. Project summary

**Hanpun (한푼, "one penny") is a tuition-payment product for overseas parents of Korean university students.** The university issues a Fiber hold invoice with the student ID, the term, the exact amount and the confirmation deadline. The parent pays; the funds arrive in under a second and are **held**, so the money is provably there but not yet taken. The registrar matches the student ID and confirms, which settles the invoice and issues a receipt. If the payment does not match, it is cancelled and returned **in seconds**.

It aims to remove three things that Korean universities' own notices currently require of overseas parents: a **7% buffer** (SNU's published instruction), a **3–7 day** wait for receipt confirmation (Ewha's stated range), and the risk that **one won short means the student is not registered** (SNU). Each is one university's published policy, quoted as an example rather than a universal rule. The "arrives to the won" tagline states the product goal: the recorded testnet run demonstrates exactness in the network asset (1 CKB = 100,000,000 shannons, shortfall 0 shannon), not KRW settlement at a bank.

Status: testnet product with a real Fiber channel, real held payment, real settle and real cancel. Exactness is demonstrated in the network asset (1 CKB); the KRW conversion is a fixed display fixture (₩4,860,000) and a licensed fiat on-ramp is not integrated. What is mocked is listed in section 6 and in the app's Evidence tab.

## 2. Target audience, market research, PMF, user acquisition

**Audience (two sides, one transaction).**
- Overseas parents paying a Korean university bill.
- The university's registrar / international office, who must prove an exact receipt against a student record before a deadline.

**Market facts.**
- 236,884 students on a D-2 (study) visa in Korea as of July 2026; total foreign residents 2,903,463 (+4.3% since end-2025). Source: Ministry of Justice immigration statistics, as reported by Kyungjae Ilbo (2026-09-21) and MoneyToday (2026-09-06). D-2 holders are the upper-bound population of study-visa students, not a count of overseas tuition payers.
- Korea's average cost of sending remittances is **5.47%** of the amount (World Bank RPW, Q3 2025, Table 3); the Korea→Vietnam corridor averages 5.15%, cheapest provider 2.01%; global average 6.36%. These are **outbound** remittance prices. This is **not** an inbound tuition quote and we do not use it as the price a parent pays today; it only shows that Korean outbound remittance costs are far above the near-zero routing fee of a direct Fiber channel.
- The problem is documented in university policy, not inferred, and each policy is university-specific: SNU asks for a **7% buffer** and states **1 won short = not registered** (the same notice also provides for refunding excess and for correcting a shortfall in time, and warns against unauthorized payment intermediaries); Kookmin requires sending **3 days early**; Ewha states receipt confirmation takes **3–7 days** for remittance (some transfers, such as PayPal, confirm in real time) and its virtual account accepts **one deposit only**; Yonsei adopted **Flywire** in 2026-2 and receipts **2–3 days later**. These are four examples from four universities, not a nationwide regulation.
- Demand signal (adjacent, not a substitute for tuition payment): a Korea-only remittance app built for foreign residents reports **140,000 monthly remittance customers** (MAU 209,000), with 96% using salary-account auto-debit (Newspim, 2026-12-16) — this audience already pays a per-transfer fee for a remittance app.

**Existing alternative (dated, inbound).** Yonsei's 2026-2 registration notice (accessed 2026-12-18) lists **Flywire** for international students: payment methods include bank transfer, card, PayPal and WeChat Pay; payments are receipted **2–3 days later** and **cannot be cancelled after payment**. The notice does not publish Flywire's fee or FX rate; Flywire's own help pages (updated 2026-07-21 and 2026-08-20) say the total shown before confirming includes applicable Flywire fees, FX/conversion costs and payment-partner fees, with the exchange rate confirmed per payment request. Flywire therefore already offers the payer an all-in quote at checkout. Hanpun's claimed difference is narrower and on the receiving side: exact-amount settlement in the network asset with no 7% buffer, a hold invoice conditioned on the registrar's student-ID check, and cancellation/refund in seconds — the KRW on-ramp and FX quote are not implemented here.

**Dated inbound quote for one Korean corridor (accessed 2026-12-18).** Korea University International Winter Campus publishes tuition of **KRW 1,790,000 per course (approx. USD 1,400)**, states the student bears bank fees and exchange-rate differences, and estimates processing at **3–14 business days for international bank transfers** and **4–5 business days for Flywire**. Together with Yonsei's 2026-2 notice (Flywire receipted **2–3 days later**, non-cancellable), this is the dated inbound evidence for the claim that even the card/e-wallet option a Korean university already offers leaves a multi-day processing window. It is not a fee quote from Flywire at checkout (providers quote per payment request) and not a Hanpun price.

**What we have not validated yet (stated plainly).** No registrar interview or pilot MOU is signed yet; the hosted product is a testnet demo, not a deployed university service. The tuition-remittance price a parent actually pays today (the inbound corridor) was not measured; the World Bank figure above is the outbound benchmark. The fiat on/off-ramp is not integrated, so the "exact KRW amount" leg is still simulated at a fixed rate. On the paying side, both Fiber nodes run locally in the demo; a production parent would need a wallet or a hosted payment/LSP route, which is not implemented here. These are exactly what the pilot in the next paragraph is meant to measure.

**Product-market fit.** The unit of value is one registration deadline. Hanpun sells certainty: exact amount in the network asset, 0.708 s payment→held on the recorded direct testnet channel, confirmation tied to the student ID, and a refund path that takes seconds (cancel call → Cancelled 1 ms; TLC back to baseline 703 ms). Every one of those maps to a sentence in a university's own payment instructions; we do not claim a measured figure for existing bank refund durations. The D-2 population, the 5.47% outbound figure and the 140,000-customer adjacent app are context only — they are not evidence of inbound tuition price or of parent willingness to use Fiber.

**Adoption path (why a university would say yes).**
1. **Pilot** — one department, one intake, one term, alongside the existing virtual account. The registrar keeps its process; only the receipt source changes from "bank statement" to "settled hold invoice + student ID". Because SNU's own notice warns against unauthorized payment intermediaries, the service is offered to the university as its own payee node under a university procurement/pilot MOU, not as an unofficial third-party collection channel.
2. **Existing collection channel** — universities already accept third-party collection (Flywire). Hanpun can sit under the same procurement umbrella as a testnet pilot with no student-system integration: the registrar works from Hanpun's reconciliation screen and posts to the SIS by hand.
3. **Student-community route** — Vietnamese, Chinese and Uzbek student associations; the parent invite is a link. A production deployment still needs a wallet or hosted payment route on the parent side; the testnet demo does not implement one.

**Operations of the 3,600 s window (proposed; no registrar has confirmed it).** The 3,600 s window is the hold-invoice `expiry`. In a pilot the registrar would only issue invoices whose 3,600 s window falls inside a staffed registration window (the office's published registration hours, where staff already check student records), or would rely on protocol expiry so an unchecked invoice falls away without a manual refund step; the parent's existing bank transfer remains the fallback channel. Whether the office can staff a 1-hour response window is unvalidated and is what pilot criterion (2) measures (share of invoices confirmed inside the window).

**Fiat settlement partner requirements (proposed; not contracted).** The missing fiat leg requires a licensed partner — a registered VASP/exchange or payment gateway — that can (1) quote a locked KRW→CKB rate and all-in fee at invoice creation, (2) collect KRW from the parent through local rails, (3) deliver the exact CKB amount to the parent's Fiber node or hosted wallet (or act as an LSP payment route), and (4) handle KYC/AML and the university's CKB→KRW redemption. Required terms: the fixed all-in quote is shown before payment, the invoice amount is guaranteed in CKB, the partner holds a domestic licence and provides a per-student audit trail. None of this is contracted; it is the gating dependency before any real tuition payment.

**Acquisition channels.** International-office partnerships (pilot MOU), student associations, university-parent KakaoTalk/WeChat groups, and content aimed at the exact query parents search for ("등록금 해외송금 7%"). The link-based invoice removes app-install friction; wallet onboarding for a production parent is unfinished and listed above as unvalidated.

**Pilot acceptance criterion (proposed, measurable, not yet achieved).** One international office, one department, one term, alongside the existing virtual account. Each pilot invoice uses the implemented 3,600 s confirmation window; an invoice the registrar does not confirm in that window expires (protocol rule), is counted as unconfirmed, and the parent is invited to re-invoice. The pilot is judged a success only if: (1) at least 30 overseas tuition payments are processed over Hanpun; (2) at least 90% of pilot invoices are confirmed by the registrar inside their 3,600 s window, and every unconfirmed invoice is recorded as expired by protocol rule; (3) 100% of mismatched or cancelled payments return the held TLC to the payer's baseline within 60 seconds of the registrar's cancel; (4) zero pilot registrations are lost to a shortfall; and (5) the registrar signs off that no pilot payment needed manual bank-statement matching. If any of (1)–(4) fails, the pilot is not extended.

## 3. Team name and members

- **Team:** Hanpun
- **Members:** Min-gyun Chae (채민균) — product, engineering, market (Seoul; founder of TriAstra, a Korean SaaS). Solo entry.
- AI tooling was used for research, code and documentation; see section 8.

## 4. Hosted product interface

- URL: **https://mg-mg-mg.github.io/hanpun/**
- Source: **https://github.com/mg-mg-mg/hanpun** (public; code review copy for judges)
- The hosted page is the product itself, running a recorded trace from the live testnet run: Pay (parent) → Collect (registrar) → Evidence. It is a single self-contained HTML file, so it opens on any phone or desktop browser with no sign-in.

## 5. Video demonstration

- Video (2:57, narrated, 1080p): **https://mg-mg-mg.github.io/hanpun/docs/video/hanpun-demo.mp4** — frames are the current hosted page (same run as `trace.json`), source-quote cards, a terminal frame showing the recorded `bun run scenario` output (`docs/video/run.log`: nodes, funding states, settle/cancel), and two Evidence frames (top details + mocked list, then scrolled RPC calls with hold-invoice hashes). It is rebuildable from the shipped screenshots, `run.log` and narration files with `bun docs/video/assemble.ts`.
- Script: `DEMO_SCRIPT.md` — the shipped video matches the narration and timing table there.

## 6. Technical breakdown — how the project uses Fiber

**Topology.** Two `fnn` v0.11.0-rc2 nodes on testnet with wallets funded by one 10,000 CKB faucet claim each (claim txs `0x44cc1768…87c12364` for the parent and `0xcd2e1650…cc5d99e5` for the registrar; balances at run start 9,499 / 9,899 CKB because an earlier channel on the same wallets used 500/100 CKB): the parent node (payer) opens a 500 CKB channel to the registrar node (payee). The parent funds 500 CKB; the accepting side (registrar) contributes the fnn v0.11.0-rc2 default 100 CKB — 99 CKB occupied capacity for the commitment lock plus 1 CKB shutdown-fee allowance. After the settled 1 CKB payment the parent's local balance is 399 CKB and the registrar holds 1 CKB. No shared LSP is used: the channel is opened directly between the two nodes, which is exactly what the hackathon requires teams to run themselves.

**Flow and RPC** (recorded run of 2026-12-18 14:18–14:19 KST, stored in `trace.json`):

| Step | RPC | Notes |
|---|---|---|
| Peer connect | `connect_peer` | `/ip4/127.0.0.1/tcp/8238/p2p/Qm…` (local demo; production would use a public address/WSS) |
| Channel open | `open_channel` | `funding_amount` 500 CKB, `public:false`; channel `0xf0a4e2dc33dca0be2752c08b87fa280d2a4909c99064f5cf229f78fb209e00dd`, funding outpoint `0x2ca187383510f1110f492c8d0519f80305dc261fbcb7b92e7de48da615f9002200000000`; states: NegotiatingFunding @ 8 ms → CollaboratingFundingTx @ 3.012 s → AwaitingTxSignatures @ 9.017 s → ChannelReady @ **60.1 s** (observed 60,074 ms; the terminal's open-to-ready timestamp difference is 60,079 ms, 5 ms apart because they are separate clock reads; 3 s poll, AwaitingChannelReady may not be sampled) |
| Invoice | `new_invoice` | hold invoice: `payment_hash` only, no preimage stored on the node, `currency: Fibt`, `expiry` 3,600 s — the same 3,600 s confirmation deadline the page shows |
| Pay | `send_payment` | invoice → `Created`; payee invoice becomes **`Received`** in **708 ms**, funds locked in the TLC; payer channel `offered_tlc_balance` verified = 1 CKB (payment attributed to the recorded channel) |
| Confirm | `settle_invoice` | registrar supplies the preimage → `Paid` in **705 ms** |
| Refund | `cancel_invoice` | held TLC rejected → `Cancelled` in 1 ms; outstanding TLC cleared in **703 ms**; payer local balance restored (shortfall **0 shannon**) |

**Why Fiber is the right rail (not a wrapper).**
- **Hold invoices are the registrar's receipt primitive.** The payment is committed but not claimable until the registrar supplies the preimage. That is the same control a bank gives a university today, but without waiting for correspondent-bank settlement.
- **Known fee, exact amount (in the network asset).** The fee is a routing fee set in the channel, so the payee can compute exactly what arrives in CKB; the KRW/FX leg is a display fixture in this demo. Correspondent-bank deductions are what force the 7% buffer.
- **Seconds, not days (on the Fiber leg, target).** Settle and cancel are off-chain state transitions, and the parent's refund path is a registrar cancel rather than a bank process (the university's own accounting refund is out of scope). The 3–7 day bank receipt-confirmation wait would be removed only once the parent's fiat is on-ramped and the university books the settled CKB; that fiat leg is not implemented, so the recorded run proves CKB settlement, not KRW settlement.
- **Two-way refund without a custodian.** Nobody holds the parent's money in an account: the preimage is held by the university, and expiry is the fallback.
- **Institutional fit.** A university can run the payee node itself (it already runs banking and ERP integrations), so there is no third party in the money path.

**Implementation.** Bun + strict TypeScript. `scripts/scenario.ts` is a typed JSON-RPC driver that checks its ports are free, starts both nodes, verifies node identity against `.fnn/identity.json`, checks both wallets, connects the peers, reuses a single ready channel or opens a new one (refusing to reuse a channel without matching funding metadata), runs both flows, matches Student IDs against a small student-record fixture (20261234 present, 20261324 absent; invoice description carries the term), verifies per-payment channel attribution (offered TLC rises by **exactly** 1 CKB on the recorded channel and nowhere else), verifies the TLC returns exactly to baseline and the refund shortfall is exactly 0 shannon, and emits `trace.json` (used both as evidence and as the hosted UI's data source). `scripts/build-web.ts` bundles the UI into a single HTML file with no runtime dependencies. `scripts/ui-smoke.ts` is a headless check that drives Pay → Received → Collect → Confirm → Paid → recorded second arrival → Refund → Cancelled → Evidence and exits non-zero on failure. Measurement boundaries are defined in README.

**What this section does not claim.** The KRW amount in the UI is a fixed display fixture (₩4,860,000 for a 1 CKB invoice) — no fiat on-ramp; student records (the two Student IDs), university name, term, the university's student system, message delivery and consumer wallet are fixtures/mocked; the core CLI and channel run on CKB **testnet**, not mainnet. The 0.7 s state-poll loop means the reported latencies carry that poll resolution. Expiry is a Fiber hold-invoice rule (an expired invoice cannot be settled), but the recorded run completed inside its 3,600 s window and does not exercise expiry; the demo was not run against a mainnet deployment. This is stated here, in README, and in the app's Evidence tab.

**Robustness.** The driver reconnects the peer on every run (a restarted node does not re-dial), refuses to start if a required port is occupied or if a responding node's pubkey differs from the stored identity, refuses runs that leave an unfinished (non-`ChannelReady`) channel on either node, requires both peers to report the same single ready channel ID and outpoint for reuse, checks **both** wallets before opening a channel, refuses `--fresh-channel` while any channel exists on either node (and `--reset-channel-state --fresh-channel` archives both node channel databases as `fiber.bak-*` and opens a new channel from the same wallet keys after an interrupted attempt), and refuses to reuse a channel with no matching funding record and outpoint. Setup verifies the release archive against the GitHub release asset digest and fails closed if neither that digest nor a pinned binary sha256 is available (a cached unpinned binary is verified byte-for-byte against the digest-checked archive). The harness logs every payment/channel RPC made through the logged client with its node and latency (wallet-balance readiness calls go through a separate helper and are not in the RPC log), keeps per-payment offered-TLC and balance before/held/after values plus sanitized both-node channel snapshots (`evidence.channelSnapshots`) in the trace, verifies that the channel's offered TLC rose by exactly 1 CKB and that no other channel on the payer node changed (or appeared) after `Received`, asserts the settled payer debit and registrar credit are each exactly 1 CKB, and verifies exact TLC return, unchanged registrar balance and a 0-shannon refund shortfall after cancellation.

**Known technical limits.** Channel opening is the slow step (60 s on testnet in this run, including on-chain confirmation) and costs both sides capacity (500 CKB from the opener, 100 CKB from the accepting node); the product story is a standing channel, not a per-payment one. Publishing a fresh channel to the public network, watchtowers and automated liquidity management are not implemented.

## 7. Roadmap and go-to-market

- **v0.1 (submitted)** — one invoice, exact amount, hold, confirm, refund; registrar console; evidence tab.
- **v0.2** — semester bundles (tuition + dormitory + insurance), CSV export for the SIS, multiple registrar accounts, audit log.
- **v0.3** — RUSD/stablecoin channels so the parent can pay in a stable unit, an FX quote API with a locked rate, and re-use of the same invoice primitive for other exact-amount bills (hospital, insurance, exam fees).
- **v1.0** — a university consortium / collection-agency integration, reconciliation reporting, and the reverse corridor (Korean students paying overseas universities).
- **GTM** — pilot MOU with one international office per term; measured by (a) share of overseas payments that need no manual receipt chasing, (b) minutes from payment to registration confirmation, (c) refund time. Pricing is **proposed, not measured**: a flat per-invoice fee below the current wire cost, paid by the university as part of its collection cost, not by the student. Inbound unit costs for a Korea-bound corridor and willingness-to-pay were not measured; the pilot in §2 is what would measure them.

## 8. AI allowance claim

AI tools were used for research, implementation and documentation (an AI coding agent and an AI assistant). If the project wins, the claim will be made within the $20 allowance and supported by the actual tooling receipts for the hackathon period.

## 9. Sources

- Seoul National University, 2026-2 registration guide (PDF): https://are.snu.ac.kr/wp-content/uploads/2026/08/붙임1-1-2026-2-재학생-등록금-납부-안내문_국문.pdf
- Kookmin University Graduate School of Business, 2026 Spring international tuition notice (2026-01-09): https://mba.kookmin.ac.kr/mba/main/notice.do?articleNo=5932949&mode=view
- Ewha Womans University, 2026 Spring international tuition notice (2026-01-05): https://isa.ewha.ac.kr/bbs/oisa/251/33066/artclView.do
- Yonsei University, 2026-2 registration notice including Flywire for international students (2026-07-24): https://www.yonsei.ac.kr/sc/254/subview.do · specific registration guide (2026-2, Flywire: 2–3 days, non-cancellable): https://law.yonsei.ac.kr/law/board/l_notice.do?articleNo=476186&attachNo=215998&mode=download#page=4
- Flywire help: what the amount includes (updated 2026-07-21): https://help.flywire.com/hc/en-us/articles/360010509940 · exchange rate applied per payment request (updated 2026-08-20): https://help.flywire.com/hc/en-us/articles/360012603733
- Korea University International Winter Campus, Fees & Payment (accessed 2026-12-18: tuition KRW 1,790,000 ≈ USD 1,400; international transfer 3–14 business days; Flywire 4–5 business days): https://iwc.korea.ac.kr/Application/fees-n-payment.php
- Ministry of Justice foreign-resident statistics (Kyungjae Ilbo 2026-09-21 / MoneyToday 2026-09-06): https://www.kyungjeilbo.com/view/20260921093658065 · https://www.mt.co.kr/society/2026/09/06/2026090515025210361
- World Bank, Remittance Prices Worldwide Q3 2025: https://remittanceprices.worldbank.org/sites/default/files/2026-04/RPW_main_report_and_annex_Q325.pdf · corridor data: https://polynopsis.com/costs/from-south-korea
- Newspim, 2026-12-16 (foreign-resident remittance app usage): https://www.newspim.com/news/view/20261216000791
- Fiber hold invoice documentation: https://www.fiber.world/docs/concept/payments/hold-invoice
- Hackathon announcement: https://talk.nervos.org/t/show-me-the-use-case-fiber-network-product-hackathon-announcement/11371
- Prior round results (judging behaviour): https://talk.nervos.org/t/gone-in-60ms-fiber-network-infrastructure-hackathon-results/10671
