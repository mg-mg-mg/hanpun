# Hanpun — submission (Show Me the Use Case, CKB Fiber Product Hackathon)

Prepared 2026-12-18 (KST). Deadline 2026-12-19 08:59 KST. Platform: CKBoost.

## 1. Project summary

**Hanpun (한푼, "one penny") is a tuition-payment product for overseas parents of Korean university students.** The university issues a Fiber hold invoice with the student ID, the term, the exact amount and the confirmation deadline. The parent pays; the funds arrive in under a second and are **held**, so the money is provably there but not yet taken. The registrar matches the student ID and confirms, which settles the invoice and issues a receipt. If the payment does not match, it is cancelled and returned **in seconds**.

It aims to remove three things that Korean universities' own notices currently require of overseas parents: a **7% buffer** (SNU's published instruction), a **3–7 day** wait for receipt confirmation (Ewha's stated range), and the risk that **one won short means the student is not registered** (SNU). Each is one university's published policy, quoted as an example rather than a universal rule.

Status: testnet product with a real Fiber channel, real held payment, real settle and real cancel. Exactness is demonstrated in the network asset (1 CKB); the KRW conversion is a fixed display fixture (₩4,860,000) and a licensed fiat on-ramp is not integrated. What is mocked is listed in section 6 and in the app's Evidence tab.

## 2. Target audience, market research, PMF, user acquisition

**Audience (two sides, one transaction).**
- Overseas parents paying a Korean university bill.
- The university's registrar / international office, who must prove an exact receipt against a student record before a deadline.

**Market facts.**
- 236,884 students on a D-2 (study) visa in Korea as of July 2026; total foreign residents 2,903,463 (+4.3% since end-2025). Source: Ministry of Justice immigration statistics, as reported by Kyungjae Ilbo (2026-09-21) and MoneyToday (2026-09-06). D-2 holders are the upper-bound population of study-visa students, not a count of overseas tuition payers.
- Korea's average cost of sending remittances is **5.47%** of the amount (World Bank RPW, Q3 2025, Table 3); the Korea→Vietnam corridor averages 5.15%, cheapest provider 2.01%; global average 6.36%. These are **outbound** remittance prices, used only as the benchmark the parent pays today; they are not a quotation for inbound tuition payment, and inbound tuition quotes may differ.
- The problem is documented in university policy, not inferred, and each policy is university-specific: SNU asks for a **7% buffer** and states **1 won short = not registered** (the same notice also provides for refunding excess and for correcting a shortfall in time, and warns against unauthorized payment intermediaries); Kookmin requires sending **3 days early**; Ewha states receipt confirmation takes **3–7 days** for remittance (some transfers, such as PayPal, confirm in real time) and its virtual account accepts **one deposit only**; Yonsei adopted **Flywire** in 2026-2 and receipts **2–3 days later**. These are four examples from four universities, not a nationwide regulation.
- Demand signal (adjacent, not a substitute for tuition payment): a Korea-only remittance app built for foreign residents reports **140,000 monthly remittance customers** (MAU 209,000), with 96% using salary-account auto-debit (Newspim, 2026-12-16) — this audience already pays a per-transfer fee for a remittance app.

**What we have not validated yet (stated plainly).** No registrar interview or pilot MOU is signed yet; the hosted product is a testnet demo, not a deployed university service. The tuition-remittance price a parent actually pays today (the inbound corridor) was not measured; the World Bank figure above is the outbound benchmark. The fiat on/off-ramp is not integrated, so the "exact KRW amount" leg is still simulated at a fixed rate. On the paying side, both Fiber nodes run locally in the demo; a production parent would need a wallet or a hosted payment/LSP route, which is not implemented here. These are exactly what the pilot in the next paragraph is meant to measure.

**Product-market fit.** The unit of value is one registration deadline. Hanpun sells certainty: exact amount, sub-second arrival, confirmation tied to the student ID, and a refund path that takes seconds instead of days. Every one of those maps to a sentence in a university's own payment instructions.

**Adoption path (why a university would say yes).**
1. **Pilot** — one department, one intake, one term, alongside the existing virtual account. The registrar keeps its process; only the receipt source changes from "bank statement" to "settled hold invoice + student ID". Because SNU's own notice warns against unauthorized payment intermediaries, the service is offered to the university as its own payee node under a university procurement/pilot MOU, not as an unofficial third-party collection channel.
2. **Existing collection channel** — universities already accept third-party collection (Flywire). Hanpun can sit under the same procurement umbrella as a testnet pilot with no student-system integration: the registrar works from Hanpun's reconciliation screen and posts to the SIS by hand.
3. **Student-community route** — Vietnamese, Chinese and Uzbek student associations; the parent invite is a link. A production deployment still needs a wallet or hosted payment route on the parent side; the testnet demo does not implement one.

**Acquisition channels.** International-office partnerships (pilot MOU), student associations, university-parent KakaoTalk/WeChat groups, and content aimed at the exact query parents search for ("등록금 해외송금 7%"). The link-based invoice removes app-install friction; wallet onboarding for a production parent is unfinished and listed above as unvalidated.

## 3. Team name and members

- **Team:** Hanpun
- **Members:** Min-gyun Chae (채민균) — product, engineering, market (Seoul; founder of TriAstra, a Korean SaaS). Solo entry.
- AI tooling was used for research, code and documentation; see section 8.

## 4. Hosted product interface

- URL: **https://mg-mg-mg.github.io/hanpun/**
- Source: **https://github.com/mg-mg-mg/hanpun** (public; code review copy for judges)
- The hosted page is the product itself, running a recorded trace from the live testnet run: Pay (parent) → Collect (registrar) → Evidence. It is a single self-contained HTML file, so it opens on any phone or desktop browser with no sign-in.

## 5. Video demonstration

- Video (2:53, narrated, 1080p): **https://mg-mg-mg.github.io/hanpun/docs/video/hanpun-demo.mp4** — frames are the current hosted page (same run as `trace.json`), source-quote cards, and a terminal frame showing the recorded `bun run scenario` output (`docs/video/run.log`: nodes, funding states, settle/cancel). It is rebuildable from the shipped screenshots, `run.log` and narration files with `bun docs/video/assemble.ts`.
- Script: `DEMO_SCRIPT.md` — the shipped video matches the narration and timing table there.

## 6. Technical breakdown — how the project uses Fiber

**Topology.** Two `fnn` v0.11.0-rc2 nodes on testnet with fresh wallets (faucet claim txs `0xf6da0313…fb00d8b4` for the parent and `0x97ec4fcd…0a111b47` for the registrar): the parent node (payer) opens a 500 CKB channel to the registrar node (payee). The parent funds 500 CKB; the accepting side (registrar) contributes the fnn v0.11.0-rc2 default 100 CKB — 99 CKB occupied capacity for the commitment lock plus 1 CKB shutdown-fee allowance. After the settled 1 CKB payment the parent's local balance is 399 CKB and the registrar holds 1 CKB. No shared LSP is used: the channel is opened directly between the two nodes, which is exactly what the hackathon requires teams to run themselves.

**Flow and RPC** (recorded run of 2026-12-18 12:52–12:53 KST, stored in `trace.json`):

| Step | RPC | Notes |
|---|---|---|
| Peer connect | `connect_peer` | `/ip4/127.0.0.1/tcp/8238/p2p/Qm…` (local demo; production would use a public address/WSS) |
| Channel open | `open_channel` | `funding_amount` 500 CKB, `public:false`; channel `0x0f860450912290ada5f97bcae8a75ade24361bbc561fe700bd5f3c5e27ca6497`, funding outpoint `0x03371939df8c51dc460bb0915c7b837764f1073359b746006941eb56ac6e634300000000`; states: NegotiatingFunding @ 6 ms → CollaboratingFundingTx @ 3.01 s → AwaitingTxSignatures @ 6.014 s → ChannelReady @ **66.1 s** (3 s poll; AwaitingChannelReady may not be sampled) |
| Invoice | `new_invoice` | hold invoice: `payment_hash` only, no preimage stored on the node, `currency: Fibt`, `expiry` 3,600 s — the same 3,600 s confirmation deadline the page shows |
| Pay | `send_payment` | invoice → `Created`; payee invoice becomes **`Received`** in **707 ms**, funds locked in the TLC; payer channel `offered_tlc_balance` verified = 1 CKB (payment attributed to the recorded channel) |
| Confirm | `settle_invoice` | registrar supplies the preimage → `Paid` in **704 ms** |
| Refund | `cancel_invoice` | held TLC rejected → `Cancelled` in 3 ms; outstanding TLC cleared in **705 ms**; payer local balance restored (shortfall **0 shannon**) |

**Why Fiber is the right rail (not a wrapper).**
- **Hold invoices are the registrar's receipt primitive.** The payment is committed but not claimable until the registrar supplies the preimage. That is the same control a bank gives a university today, but without waiting for correspondent-bank settlement.
- **Known fee, exact amount.** The fee is a routing fee set in the channel, so the payee can compute exactly what arrives. Correspondent-bank deductions are what force the 7% buffer.
- **Seconds, not days.** Settle and cancel are off-chain state transitions; the 3–7 day receipt-confirmation window disappears. The parent's refund path is a registrar click, not a bank process (the university's own accounting refund is out of scope).
- **Two-way refund without a custodian.** Nobody holds the parent's money in an account: the preimage is held by the university, and expiry is the fallback.
- **Institutional fit.** A university can run the payee node itself (it already runs banking and ERP integrations), so there is no third party in the money path.

**Implementation.** Bun + strict TypeScript. `scripts/scenario.ts` is a typed JSON-RPC driver that checks its ports are free, starts both nodes, verifies node identity against `.fnn/identity.json`, checks both wallets, connects the peers, reuses a single ready channel or opens a new one, runs both flows, verifies per-payment channel attribution (the channel's offered TLC must rise by exactly the invoice amount) and refund balance, and emits `trace.json` (used both as evidence and as the hosted UI's data source). `scripts/build-web.ts` bundles the UI into a single HTML file with no runtime dependencies. `scripts/ui-smoke.ts` is a headless check that drives Pay → Received → Collect → Confirm → Paid → Refund → Cancelled → Evidence and exits non-zero on failure.

**What this section does not claim.** The KRW amount in the UI is a fixed display fixture (₩4,860,000 for a 1 CKB invoice) — no fiat on-ramp; the university's student system, message delivery and consumer wallet are mocked; the core CLI and channel run on CKB **testnet**, not mainnet. The 0.7 s state-poll loop means the reported latencies carry that poll resolution. Expiry is a Fiber hold-invoice rule (an expired invoice cannot be settled), but the recorded run completed inside its 3,600 s window and does not exercise expiry; the demo was not run against a mainnet deployment. This is stated here, in README, and in the app's Evidence tab.

**Robustness.** The driver reconnects the peer on every run (a restarted node does not re-dial), refuses to start if a required port is occupied or if a responding node's pubkey differs from the stored identity, checks **both** wallets before opening a channel, reuses an existing `ChannelReady` channel only when exactly one exists and refuses `--fresh-channel` while any ready channel exists (so routing cannot silently use a different channel), records every RPC call with its node and latency, verifies that the channel's offered TLC increased by the invoice amount after `Received`, and verifies TLC clearance and the payer balance shortfall after cancellation. Failure paths: route errors surface as `Build payment route error: Insufficient balance`; an expired invoice cannot be settled (`InvoiceAlreadyExpired`) and the hold invoice expiry is the 3,600 s confirmation window.

**Known technical limits.** Channel opening is the slow step (66 s on testnet in this run, including on-chain confirmation) and costs both sides capacity (500 CKB from the opener, 100 CKB from the accepting node); the product story is a standing channel, not a per-payment one. Publishing a fresh channel to the public network, watchtowers and automated liquidity management are not implemented.

## 7. Roadmap and go-to-market

- **v0.1 (submitted)** — one invoice, exact amount, hold, confirm, refund; registrar console; evidence tab.
- **v0.2** — semester bundles (tuition + dormitory + insurance), CSV export for the SIS, multiple registrar accounts, audit log.
- **v0.3** — RUSD/stablecoin channels so the parent can pay in a stable unit, an FX quote API with a locked rate, and re-use of the same invoice primitive for other exact-amount bills (hospital, insurance, exam fees).
- **v1.0** — a university consortium / collection-agency integration, reconciliation reporting, and the reverse corridor (Korean students paying overseas universities).
- **GTM** — pilot MOU with one international office per term; measured by (a) share of overseas payments that need no manual receipt chasing, (b) minutes from payment to registration confirmation, (c) refund time. Pricing: a flat per-invoice fee below the current wire cost, paid by the university as part of its collection cost, not by the student.

## 8. AI allowance claim

AI tools were used for research, implementation and documentation (an AI coding agent and an AI assistant). If the project wins, the claim will be made within the $20 allowance and supported by the actual tooling receipts for the hackathon period.

## 9. Sources

- Seoul National University, 2026-2 registration guide (PDF): https://are.snu.ac.kr/wp-content/uploads/2026/08/붙임1-1-2026-2-재학생-등록금-납부-안내문_국문.pdf
- Kookmin University Graduate School of Business, 2026 Spring international tuition notice (2026-01-09): https://mba.kookmin.ac.kr/mba/main/notice.do?articleNo=5932949&mode=view
- Ewha Womans University, 2026 Spring international tuition notice (2026-01-05): https://isa.ewha.ac.kr/bbs/oisa/251/33066/artclView.do
- Yonsei University, 2026-2 registration notice including Flywire for international students (2026-07-24): https://www.yonsei.ac.kr/sc/254/subview.do · specific registration guide: https://law.yonsei.ac.kr/law/board/l_notice.do?articleNo=476186&attachNo=215998&mode=download#page=4
- Ministry of Justice foreign-resident statistics (Kyungjae Ilbo 2026-09-21 / MoneyToday 2026-09-06): https://www.kyungjeilbo.com/view/20260921093658065 · https://www.mt.co.kr/society/2026/09/06/2026090515025210361
- World Bank, Remittance Prices Worldwide Q3 2025: https://remittanceprices.worldbank.org/sites/default/files/2026-04/RPW_main_report_and_annex_Q325.pdf · corridor data: https://polynopsis.com/costs/from-south-korea
- Newspim, 2026-12-16 (foreign-resident remittance app usage): https://www.newspim.com/news/view/20261216000791
- Fiber hold invoice documentation: https://www.fiber.world/docs/concept/payments/hold-invoice
- Hackathon announcement: https://talk.nervos.org/t/show-me-the-use-case-fiber-network-product-hackathon-announcement/11371
- Prior round results (judging behaviour): https://talk.nervos.org/t/gone-in-60ms-fiber-network-infrastructure-hackathon-results/10671
