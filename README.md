# Hanpun (한푼) — exact-amount tuition settlement on CKB Fiber

Hanpun is a user-facing payment product for one specific job: **an overseas parent paying a Korean university's tuition bill, at the exact amount the invoice asks for, confirmed by the registrar in seconds instead of days.**

It is an entry for *Show Me the Use Case — Fiber Network Product Hackathon* (Nervos Community Catalyst, CKBoost), deadline 2026-12-19 08:59 KST.

## Verify it in 60 seconds

1. Open **https://mg-mg-mg.github.io/hanpun/** (any browser, no sign-in).
2. Press **Pay with Fiber** and watch the timeline: the funds lock at the university node in ~0.7 s.
3. Open **Collect**, press **Confirm registration** (the matched student ID) and **Refund** (the mismatch); then open **Evidence** for the channel, the funding transaction, the latencies and the real-vs-mocked list.
4. To reproduce the run itself: `bun install && bun run setup`, then `export FIBER_SECRET_KEY_PASSWORD=choose-a-passphrase` (any passphrase you pick; it encrypts the local testnet node keys), run `bun run scenario --fund`, fund **both** printed addresses from the [Nervos Pudge Faucet](https://faucet.nervos.org/) (parent needs ≥ 600 CKB, registrar ≥ 120 CKB; one 10,000 CKB claim each is plenty), then run `bun run scenario`. Use `--fresh-channel` to open and record a new channel (only on a node with no ready channel).

## The problem, in the universities' own words

| Source | What the university tells parents today |
|---|---|
| Seoul National University, 2026-2 registration guide | "When remitting from abroad … **add 7% to the notified amount** to cover exchange-rate movement and sending/receiving fees" and "if the amount Seoul National University finally receives, after all fees, **falls short of the notified amount by even 1 won, the student is finally treated as unregistered**" |
| Kookmin University, 2026 Spring international admission | "When paying by foreign remittance, **send 3 days before the registration deadline** … if the deposited amount is short, **registration is not processed**" |
| Ewha Womans University, 2026 Spring international | "Actual receipt confirmation can take **3 to 7 days**"; "the virtual account **accepts one deposit only**" |
| Yonsei University, 2026-2 | Introduced **Flywire** for international students from 2026-2; "Flywire payments are receipted **2–3 days later**" |

Sources for those quotes: [SNU 2026-2 registration guide](https://are.snu.ac.kr/wp-content/uploads/2026/08/붙임1-1-2026-2-재학생-등록금-납부-안내문_국문.pdf) · [Kookmin graduate school notice](https://mba.kookmin.ac.kr/mba/main/notice.do?articleNo=5932949&mode=view) · [Ewha international tuition notice](https://isa.ewha.ac.kr/bbs/oisa/251/33066/artclView.do) · [Yonsei 2026-2 registration notice](https://www.yonsei.ac.kr/sc/254/subview.do) ([specific guide](https://law.yonsei.ac.kr/law/board/l_notice.do?articleNo=476186&attachNo=215998&mode=download#page=4)). Each is one university's published instruction, quoted as an example rather than a universal rule.

**Existing alternative (dated).** Yonsei's 2026-2 notice lists **Flywire** for international students (bank transfer, card, PayPal, WeChat Pay; receipts **2–3 days later**; cannot be cancelled after payment). Flywire's own help pages (updated 2026-07-21 and 2026-08-20) state that the total shown before confirming includes applicable Flywire fees and FX/conversion costs, and that the exchange rate is confirmed per payment request rather than mid-market. Hanpun's difference is on the receiving side: exact-amount CKB settlement with no 7% buffer, a conditional hold, and refund in seconds — not fee transparency, which Flywire already offers at checkout.

So the parent over-sends 7% and waits; the university waits for a correspondent-banking chain to prove an exact number; and a rounding error cancels a registration.

## What Hanpun does

1. **The university issues the invoice** — term, student ID, exact amount, confirmation deadline. The invoice is a Fiber **hold invoice**: the payment can arrive, but nobody can take the money until the registrar settles it.
2. **The parent pays the invoice.** The amount that leaves is the amount the university receives in the network asset (1 CKB on testnet), because the network fee is a known routing fee, not a correspondent-bank deduction. The KRW leg is simulated (see the table below).
3. **The registrar matches the student ID and confirms.** `settle_invoice` releases the held payment; the parent's screen turns into a receipt with the payment hash, channel and timestamps.
4. **If it does not match, it is refunded in seconds** — `cancel_invoice` returns the held funds to the parent, instead of the parent waiting on the university's manual refund process.

## What is real and what is mocked

| Part | Status |
|---|---|
| CKB Fiber channel between two nodes, opened on testnet | **Real** — channel `0x78f3bbe9763097d33e8cf9a7c6e135bd520f670a40bd2bb4fd31a6d2dd4b37fc`, funding outpoint `0xa3de1324eb58921cb32e4dd6ac554a4751b6ed75e07d1da172b856c10ed6a67500000000` |
| Hold invoice created by the university node, paid by the parent node | **Real** — `new_invoice` → `send_payment` → invoice state `Received` in **714 ms** (0.7 s poll) |
| Registrar confirmation (`settle_invoice` → `Paid`) | **Real** — **703 ms** after the confirmation call |
| Mismatch refund (`cancel_invoice` → `Cancelled`, held TLC cleared) | **Real** — cancel reached Cancelled 1 ms after the call; held TLC cleared in **703 ms**; payer balance restored (shortfall 0 shannon) |
| Product UI, replay of the recorded run, evidence panel | **Real** (recorded from the run above; the hosted page replays the trace and never invents values) |
| KRW amount and KRW ↔ asset conversion | **Mocked** — a fixed display fixture (₩4,860,000 for a 1 CKB invoice); no fiat on/off-ramp is integrated |
| University ERP / student-record system integration | **Mocked** — the registrar screen is our own, not a Korean university SIS |
| Email / SMS invoice delivery | **Mocked** (link is shown in-app) |
| Invoice expiry | **Real** — `expiry` 3,600 s in the hold invoice, the same value as the confirmation deadline the page shows |
| Mainnet availability | **Not claimed** — testnet only |

## Architecture

```
Parent node (fnn)                     Registrar node (fnn)
   |  open_channel 500 CKB  <──────────────>  channel (testnet, on-chain funding)
   |  send_payment(invoice) ─────────────>    hold invoice (payment_hash only)
   |                                          state: Received (funds locked)
   |                                          settle_invoice(preimage) → Paid
   |                                          cancel_invoice           → Cancelled
   └───────────────────────────────────────────────────────────────
                        scenario.ts drives both nodes over JSON-RPC
                        trace.json → web/src/trace.ts → hosted UI replay
```

- `scripts/setup.ts` — downloads fnn v0.11.0-rc2 for the host platform, verifies its version and (on x86_64-linux) its pinned sha256, and prepares the testnet config.
- `scripts/scenario.ts` — checks the ports are free, starts both nodes, verifies their identities, checks both wallets, connects the peers, reuses a single ready channel or opens a new one (recording the funding states observed on a 3 s poll), runs the two flows (settle, cancel), matches Student IDs against a small student-record fixture, verifies that each payment adds exactly 1 CKB of offered TLC on the recorded channel (and nowhere else), that the TLC returns exactly to its baseline and that the refund shortfall is exactly 0, and writes `trace.json` plus `web/src/trace.ts`.
- `scripts/build-web.ts` — bundles the TypeScript UI into one self-contained `web/dist/hanpun.html` (no network, no external assets).
- `scripts/ui-smoke.ts` — headless check of the built page: tabs render, Pay → Received, Collect → Confirm → Paid, recorded second arrival → Refund → Cancelled, Evidence values; exits non-zero on any failure.

## Hosted page

**https://mg-mg-mg.github.io/hanpun/** — the product page, served from this repository's `index.html` (GitHub Pages, `main` branch root). Source: https://github.com/mg-mg-mg/hanpun

## Run it

```sh
bun install
bun run setup                                     # fnn binary + testnet config
export FIBER_SECRET_KEY_PASSWORD=choose-a-passphrase  # any passphrase; encrypts the local testnet node keys
bun run scenario --fund                           # prints both node addresses and waits until both are funded
# fund the parent address (≥ 600 CKB) and the registrar address (≥ 120 CKB) from https://faucet.nervos.org/
bun run scenario                                  # opens (or reuses) the channel, runs settle + cancel, writes trace.json
bun run scenario --fresh-channel                  # optional: record a new channel opening (node must have no ready channel)
bun run build                                     # → web/dist/hanpun.html and root index.html
bun run smoke                                     # headless UI check (exits non-zero on failure)
```

Funding: two testnet CKB wallets are needed. The parent (channel opener) needs ≈ 600 CKB for a 500 CKB channel plus reserve; the registrar (accepting side) needs ≈ 120 CKB because fnn v0.11.0-rc2 contributes 100 CKB when it auto-accepts (99 CKB occupied capacity + 1 CKB shutdown fee allowance). Claim 10,000 CKB per address from the [Nervos Pudge Faucet](https://faucet.nervos.org/) using the addresses printed by `--fund`. Each address comes from the node's funding lock script (`node_info.default_funding_lock_script`); the harness refuses to run if another process holds its ports, if a node's pubkey does not match `.fnn/identity.json`, or if payment routing lands on a channel other than the recorded one.

Testnet keys stay in `.fnn/nodeA|nodeB/ckb/key` (git-ignored, mode 0600). As `fnn` documents, the script first writes a random 32-byte hex key (plaintext until the node's first successful start; if setup is interrupted before that, the file stays plaintext), and `fnn` encrypts it on first start with `FIBER_SECRET_KEY_PASSWORD`. These are throwaway testnet wallets — never reuse them on mainnet. Nothing in this repository or its published git history contains a private key, a faucet address, or a payment preimage.

## Screens

| Screen | What it shows |
|---|---|
| ![Pay](docs/screenshots/pay-locked.png) | Parent view after the payment is held (`Received`), timeline shows 0.714 s |
| ![Registrar](docs/screenshots/registrar.png) | Registrar view: the matched payment (Student ID 20261234) awaiting the registrar's check |
| ![Receipt](docs/screenshots/receipt.png) | Receipt with payment hash, channel ID, Received time, `≈` Settled time (0.703 s after the confirm call) and the Fiber invoice amount |
| ![Mismatch](docs/screenshots/registrar-mismatch.png) | After **Record second arrival**: the second recorded payment (Student ID 20261324) arrives, does not match the record fixture, and offers Refund |
| ![Refunded](docs/screenshots/registrar-refunded.png) | After **Refund**: Paid row and Cancelled mismatch row |
| ![Evidence](docs/screenshots/evidence.png) | Fiber evidence: channel, full funding outpoint, funding states, latencies, RPC calls, real vs mocked |

## Evidence

| Item | Value (the run stored in `trace.json`) |
|---|---|
| Nodes | two fnn nodes on chain `testnet` with fresh wallets (binary version is not part of the trace — see the line below the table) |
| Parent node pubkey | `026922cab7e2db24d3dbe0a71b7995d446e7aca164a77a2cee5d71bc6d91b32744` |
| Registrar node pubkey | `034dfbcbec79557b40a4d28aea9dbdc1f1f2d6c3f79a4792e89a100c39a1622111` |
| Channel | `0x78f3bbe9763097d33e8cf9a7c6e135bd520f670a40bd2bb4fd31a6d2dd4b37fc` |
| Funding outpoint | `0xa3de1324eb58921cb32e4dd6ac554a4751b6ed75e07d1da172b856c10ed6a67500000000` |
| Channel ready | 60.1 s after `open_channel` (opened 13:10:56 KST, ready 13:11:56 KST; 60,087 ms in trace); recorded states: NegotiatingFunding @ 7 ms → CollaboratingFundingTx @ 3.013 s → AwaitingTxSignatures @ 9.018 s → ChannelReady @ 60.087 s (3 s poll, so AwaitingChannelReady between the last two can be skipped in the trace) |
| Lock latency | 714 ms from just before `send_payment` to the first poll showing `Received` (the cancelled payment took 705 ms) |
| Settle latency | 703 ms from `settle_invoice` to the first poll showing `Paid` |
| Cancel latency | 1 ms from `cancel_invoice` to the first poll showing `Cancelled`; held TLC back to its pre-payment baseline 703 ms after the cancel call; payer balance shortfall 0 shannon |
| Payment hashes | `0xdad42dfe6f0b5adedba3ed0a446f16dcd55b683f91a9b6b8a0d91173748fcb2c` (settled), `0x8eb26c41e873f32fd6a42bb69acd26bd6b4329ae7b6e0fc18fc8e80885769e3c` (cancelled) |
| Wallets at start (`evidence.startBalancesCkb`) | parent 10,000 CKB · registrar 10,000 CKB |
| Confirmation deadline | invoice expiry 3,600 s from issuance (`evidence.invoiceExpirySec`, `evidence.invoiceIssuedAt`, `deadlineIso`: issued 13:11:56 KST, deadline 14:11:56 KST — the same value the page shows) |
| Per-payment TLC check | `evidence.scenarios[i].offeredTlcBefore` → `offeredTlcHeld`: expected +1 CKB exactly; mismatch fails the run |

**External records (not part of `trace.json`).** Binary: `fnn Fiber v0.11.0-rc2 (b6f722f 2026-12-02)` from `fnn --version` (setup pins the sha256 of the x86_64-linux v0.11.0-rc2 binary). Faucet claims (Pudge faucet, explorer): parent `0xb0c9447f9a42ee8ccde39162a807f876d1fb10bbdf0b733e323b67ea2ce43819` (https://pudge.explorer.nervos.org/transaction/0xb0c9447f9a42ee8ccde39162a807f876d1fb10bbdf0b733e323b67ea2ce43819) and registrar `0x65ab24001c1a50a63c738a66fbd9c566237de7af057b4c5be0581b37be9ddbe4` (https://pudge.explorer.nervos.org/transaction/0x65ab24001c1a50a63c738a66fbd9c566237de7af057b4c5be0581b37be9ddbe4).

**Measurement definitions.** Lock = from immediately before the `send_payment` call to the first `get_invoice` poll showing `Received` (0.7 s poll resolution). Settle = from the `settle_invoice` call to the first `get_invoice` poll showing `Paid`; the TLC-return check runs afterwards and is not included. Cancel = from the `cancel_invoice` call to the first `get_invoice` poll showing `Cancelled`. TLC clearance = from immediately before the `cancel_invoice` call to the first `list_channels` poll where `offered_tlc_balance` is back to its pre-payment baseline (exact equality). Channel ready = from immediately before `open_channel` to the `ChannelReady` poll. Because the polls run every 0.7 s, each latency carries that resolution.

RPC call log: `trace.json` `rpc[]` (each entry tagged `parent` or `registrar`, with summarised params/result and latency; 8 money/channel calls and 44 state polls in this run). Channel snapshots: `evidence.channelStates`, `evidence.scenarios` (including per-payment offered TLC before/held). The recorded run is shown in the video (`docs/video/run.log` and the terminal frame).

## Limitations we state rather than hide

- Two nodes run on one host for the demo; production would put the university node behind a public address or an LSP, and browsers would reach it over WSS.
- The KRW leg is simulated: Hanpun does not yet integrate a licensed fiat on-ramp, so "exact amount" is proven in the network asset, not in KRW settlement at a bank.
- Channel funding is the slow part (60 s on testnet in this run, including on-chain confirmation). A real deployment keeps a standing channel and only the payment path is on the critical 1-second path.
- The recorded latencies come from a 0.7 s state-poll loop, so they carry ±0.7 s resolution against the true protocol time; the numbers shown are the measured poll-to-poll values.
- The hosted page replays the recorded run; step animation is paced for readability, while every displayed latency, hash, channel id and outpoint is the recorded value from `trace.json`. The receipt's settlement time is derived from the recorded outcome latency and marked `≈`.
- The hosted page is a recorded-run replay, not a live payment page. Expiry handling follows the Fiber hold-invoice rule (an expired invoice cannot be settled), but the recorded run completed inside its 3,600 s window and does not exercise expiry.
- Parent-side onboarding in production needs a wallet or hosted payment route; the testnet demo runs both nodes locally and does not include a consumer wallet.
- Demo data are fixtures: university name, term, Student IDs (20261234 in the registrar record; 20261324 not in it), ₩ amounts and the invoice description are invented for the demo — no real student records are used.
- Observability, dispute handling beyond ID mismatch, and multi-invoice reconciliation are roadmap items, not shipped features.
