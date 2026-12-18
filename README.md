# Hanpun (한푼) — exact-amount tuition settlement on CKB Fiber

Hanpun is a user-facing payment product for one specific job: **an overseas parent paying a Korean university's tuition bill at the exact amount the invoice asks for, with the registrar's confirmation step timed at 0.705 s after the confirm call on a testnet Fiber channel — the KRW leg is simulated, not yet a bank settlement.** That 0.705 s figure measures only the registrar's confirm call on the recorded testnet channel and is not comparable to the 3–7 day bank receipt-confirmation window quoted in university notices, which covers a different interval (the parent's bank transfer through to the university's receipt check).

It is an entry for *Show Me the Use Case — Fiber Network Product Hackathon* (Nervos Community Catalyst, CKBoost), deadline 2026-12-19 08:59 KST.

**Scope note.** "Arrives to the won" is the product goal. The recorded testnet run proves exact-amount settlement in the network asset (1 CKB = 100,000,000 shannons, 0 shannon refund shortfall); the KRW amount shown is a fixed display fixture and fiat settlement is not implemented.

## Verify it in 60 seconds

1. Open **https://mg-mg-mg.github.io/hanpun/** (any browser, no sign-in).
2. Press **Pay with Fiber** and watch the timeline: the funds lock at the university node in ~0.7 s.
3. Open **Collect**, press **Confirm registration** (the matched student ID), then **Record second arrival** and **Refund** (the mismatch); open **Evidence** for the channel, the funding transaction, the latencies and the real-vs-mocked list.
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

SNU's notice pairs that 7% buffer and the 1-won rule with provisions for refunding excess and correcting a shortfall in time; the friction it still describes is that the parent must over-send and wait for a correspondent-banking chain to prove the exact number. Hanpun targets that receiving-side wait; the recorded run tests it only in CKB.

## What Hanpun does

1. **The university issues the invoice** — term, student ID, exact amount, confirmation deadline. The invoice is a Fiber **hold invoice**: the payment can arrive, but nobody can take the money until the registrar settles it.
2. **The parent pays the invoice.** The amount that leaves is the amount the university receives in the network asset (1 CKB on testnet), because the network fee is a known routing fee, not a correspondent-bank deduction. The KRW leg is simulated (see the table below).
3. **The registrar matches the student ID and confirms.** `settle_invoice` releases the held payment; the parent's screen turns into a receipt with the payment hash, channel and timestamps.
4. **If it does not match, it is refunded in seconds** — `cancel_invoice` returns the held funds to the parent on the same channel (recorded shortfall 0 shannon). This is measured from cancel call to `Cancelled` and from cancel call to TLC back at baseline; we do not claim a measured figure for how long a bank refund currently takes.

## What is real and what is mocked

| Part | Status |
|---|---|
| CKB Fiber channel between two nodes, opened on testnet | **Real** — channel `0xf0a4e2dc33dca0be2752c08b87fa280d2a4909c99064f5cf229f78fb209e00dd`, funding outpoint `0x2ca187383510f1110f492c8d0519f80305dc261fbcb7b92e7de48da615f9002200000000` |
| Hold invoice created by the university node, paid by the parent node | **Real** — `new_invoice` → `send_payment` → invoice state `Received` in **708 ms** (0.7 s poll) |
| Registrar confirmation (`settle_invoice` → `Paid`) | **Real** — **705 ms** after the confirmation call |
| Mismatch refund (`cancel_invoice` → `Cancelled`, held TLC cleared) | **Real** — cancel reached Cancelled 1 ms after the call; held TLC cleared in **703 ms**; payer balance restored (shortfall 0 shannon) |
| Product UI, replay of the recorded run, evidence panel | **Real** (recorded from the run above; the hosted page replays the trace and never invents values) |
| KRW amount and KRW ↔ asset conversion | **Mocked** — a fixed display fixture (₩4,860,000 for a 1 CKB invoice); no fiat on/off-ramp is integrated |
| University ERP / student-record system integration | **Mocked** — the registrar screen is our own, not a Korean university SIS |
| Email / SMS invoice delivery | **Mocked** — the invoice is opened directly in this hosted page; no email or SMS is sent |
| Invoice expiry | **Configured** — `expiry` 3,600 s is set on both hold invoices and is the confirmation deadline the page shows; the protocol expiry/return path itself is not exercised in the recorded run (the expiry UI is covered by a clock-advanced smoke test, including each invoice's own deadline) |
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

- `scripts/setup.ts` — downloads fnn v0.11.0-rc2 for the host platform, checks the archive against the GitHub release asset digest (sha256). If no release digest is available it fails closed unless a pinned extracted-binary sha256 exists (x86_64-linux). A cached binary without a pin is verified byte-for-byte against the digest-checked release archive. Then it checks `fnn --version` and prepares the testnet config.
- `scripts/scenario.ts` — checks the ports are free, starts both nodes, verifies their identities, checks both wallets, connects the peers, refuses runs with unfinished channels on **either** node (or channels not ready on both peers with the same channel ID and outpoint; `--reset-channel-state --fresh-channel` archives both channel databases as `fiber.bak-*` and, when present, the funding record as `funding.bak-*.json`; archiving existing channel databases always requires `--ack-funds-stranded` (an interrupted opening can already hold locked CKB before `funding.json` is written) and, when `.fnn/funding.json` exists, `--force-reset-state`, because reset does NOT recover CKB locked in the old channel (those funds stay in the archived node state and need that old state to close or recover) and starts a new opening from the same wallet keys), reuses a single ready channel or opens a new one and waits until both peers report that channel as `ChannelReady` with the same channel ID and outpoint (recording the funding states observed on a 3 s poll; a ready channel with unresolved offered TLC from an interrupted hold is refused with cancel/expiry instructions), runs a fixture self-check at startup before node setup and — after channel setup, before issuing each invoice — decides settle vs cancel from the Student ID + term lookup, runs the two flows, verifies that each payment adds exactly 1 CKB of offered TLC on the recorded channel and that no other channel on the payer node appears or disappears and none changes its offered TLC (membership and offered-TLC balance are compared; other fields are not), asserts the settled debit and registrar credit are each exactly 1 CKB, verifies TLC returns exactly to baseline and the refund shortfall is exactly 0, stores sanitized channel snapshots, and writes `trace.json` plus `web/src/trace.ts`. If a run fails after a payment has been held and the invoice is not yet terminal, it tries to `cancel_invoice` that hold (verifying `Cancelled` and offered TLC back to 0 on both peers before reporting clearance) and prints the payment hash, observed status plus manual-recovery instructions if something fails; if the invoice was already Paid or Cancelled, it reports that terminal state instead of cancelling and, for Cancelled, requires offered TLC back to baseline before reuse. Added after the recorded run-8 trace: the bilateral registrar `ChannelReady` wait on a fresh opening, the zero-TLC baseline assertions and the unresolved-TLC reuse refusal — the recorded trace predates these checks and remains the evidence for the payment flows.
- `scripts/build-web.ts` — bundles the TypeScript UI into one self-contained `web/dist/hanpun.html` (no network, no external assets).
- `scripts/ui-smoke.ts` — headless check of the built page: tabs render, Pay → Received, Collect → Confirm → Paid, recorded second arrival → Refund → Cancelled, Evidence values, and clock-advanced expiry checks (including that the second invoice keeps its own later deadline and Refund still works inside it); exits non-zero on any failure.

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
bun run scenario --fresh-channel                  # optional: record a new channel opening (nodes must have no channel)
bun run scenario --reset-channel-state --fresh-channel  # after an interrupted opening: archive channel DBs (fiber.bak-*) and funding record (funding.bak-*.json) and open fresh (wallet keys kept). Always needs --ack-funds-stranded, plus --force-reset-state when funding.json exists (locked CKB is not recovered by reset)
bun run build                                     # → web/dist/hanpun.html and root index.html
bun run smoke                                     # headless UI check (exits non-zero on failure)
```

Funding: two testnet CKB wallets are needed. The parent (channel opener) needs ≈ 600 CKB for a 500 CKB channel plus reserve; the registrar (accepting side) needs ≈ 120 CKB because fnn v0.11.0-rc2 contributes 100 CKB when it auto-accepts (99 CKB occupied capacity + 1 CKB shutdown fee allowance). Claim 10,000 CKB per address from the [Nervos Pudge Faucet](https://faucet.nervos.org/) using the addresses printed by `--fund`. Each address comes from the node's funding lock script (`node_info.default_funding_lock_script`); the harness refuses to run if another process holds its ports, if a node's pubkey does not match `.fnn/identity.json`, or if payment routing lands on a channel other than the recorded one.

Testnet keys stay in `.fnn/nodeA|nodeB/ckb/key` (git-ignored, mode 0600). As `fnn` documents, the script first writes a random 32-byte hex key (plaintext until the node's first successful start; if setup is interrupted before that, the file stays plaintext), and `fnn` encrypts it on first start with `FIBER_SECRET_KEY_PASSWORD`. These are throwaway testnet wallets — never reuse them on mainnet. Nothing in this repository or its published git history contains a private key, a faucet address, or a payment preimage.

## Screens

| Screen | What it shows |
|---|---|
| ![Pay](docs/screenshots/pay-locked.png) | Parent view after the payment is held (`Received`), timeline shows 0.708 s |
| ![Registrar](docs/screenshots/registrar.png) | Registrar view: the matched payment (Student ID 20261234) awaiting the registrar's check |
| ![Receipt](docs/screenshots/receipt.png) | Receipt with payment hash, channel ID, Received time, `≈` Settled time (0.705 s after the confirm call) and the Fiber invoice amount |
| ![Mismatch](docs/screenshots/registrar-mismatch.png) | After **Record second arrival**: the second recorded payment (Student ID 20261324) arrives, does not match the record fixture, and offers Refund |
| ![Refunded](docs/screenshots/registrar-refunded.png) | After **Refund**: Paid row and Cancelled mismatch row, with the second-payment refund receipt (payment hash, amount, Cancelled 1 ms, TLC baseline 0.703 s, shortfall 0 shannon) |
| ![Evidence](docs/screenshots/evidence.png) | Fiber evidence (top): channel, full funding outpoint, funding states, latencies, wallets at start, real vs mocked |
| ![Evidence RPC](docs/screenshots/evidence-rpc.png) | Fiber evidence (scrolled): hold invoice hashes, the RPC summary line (8 money/channel calls, 50 state polls hidden) and the first calls (connect_peer, open_channel); the full 8-call list is on the page and in `trace.json` |

The scrolled mismatch, refunded and Evidence-RPC frames start below the top banner, so the banner wording is not visible in them; they were re-captured from the current build and their pixels are unchanged.

## Evidence

| Item | Value (the run stored in `trace.json`) |
|---|---|
| Nodes | two fnn nodes on chain `testnet`, wallets funded by one 10,000 CKB faucet claim each (balances at run start are in the row below; binary version is not part of the trace) |
| Parent node pubkey | `029541817c34ddbcd7ea918317b44f7dd3aa8a7a304bb5a81fa3ffc40d4706e2d7` |
| Registrar node pubkey | `02470ec8d0273a8697a5bb2995ede8f73460ac20ed1e83232c1943addb5b66bb56` |
| Channel | `0xf0a4e2dc33dca0be2752c08b87fa280d2a4909c99064f5cf229f78fb209e00dd` |
| Funding outpoint | `0x2ca187383510f1110f492c8d0519f80305dc261fbcb7b92e7de48da615f9002200000000` |
| Channel ready | observed `ChannelReady` at **60,074 ms** from just before the `open_channel` call (opened 14:18:32.901 KST, ready timestamp 14:19:32.980 KST → their difference is 60,079 ms, which is what the terminal prints; the 5 ms gap is two separate clock reads). Recorded states: NegotiatingFunding @ 8 ms → CollaboratingFundingTx @ 3.012 s → AwaitingTxSignatures @ 9.017 s → ChannelReady @ 60.074 s (3 s poll, so AwaitingChannelReady may not be sampled). This is the recorded replay run; in a fresh opening with the bilateral registrar wait, the gap between these two clock reads can be larger because the registrar wait runs between them. |
| Lock latency | 708 ms from just before `send_payment` to the first poll showing `Received` (the cancelled payment took 705 ms) |
| Settle latency | 705 ms from `settle_invoice` to the first poll showing `Paid` |
| Cancel latency | 1 ms from `cancel_invoice` to the first poll showing `Cancelled`; held TLC back to its pre-payment baseline 703 ms after the cancel call; payer balance shortfall 0 shannon |
| Payment hashes | `0x4f4d2bceab18447dc06c396b57b2ef0e85dacc187b805144d6326e5367311cb7` (settled), `0x68d47f23246bce235631add316a0d64369935e966312f4d27141276d5369fbcd` (cancelled) |
| Wallets at start (`evidence.startBalancesCkb`) | parent 9,499 CKB · registrar 9,899 CKB (same wallets, one 10,000 CKB faucet claim each; an earlier channel on them used 500/100 CKB) |
| Confirmation deadline | each invoice carries its own 3,600 s `expiry` (`evidence.invoiceExpirySec`); `evidence.scenarios[i].invoiceIssuedAt` / `invoiceDeadlineIso` hold each invoice's window; the page shows the first invoice's deadline (`deadlineIso`: issued 14:19:32 KST, deadline 15:19:32 KST) |
| Per-payment TLC check | `evidence.scenarios[i].offeredTlcBefore` → `offeredTlcHeld` → `offeredTlcAfter`: +1 CKB exactly, then back to baseline; mismatch fails the run. Sanitized before/held/after snapshots for both nodes are in `evidence.channelSnapshots` |
| Settled balance check | settle asserts payer debit = 1 CKB and registrar credit = 1 CKB (`payerLocalBefore`→`payerLocalAfter`, `registrarLocalBefore`→`registrarLocalAfter`); cancel asserts both unchanged (shortfall 0 shannon) |

**External records (not part of `trace.json`).** Binary: `fnn Fiber v0.11.0-rc2 (b6f722f 2026-12-02)` from `fnn --version` (setup verifies the GitHub release archive digest for every platform and pins the extracted-binary sha256 on x86_64-linux; if neither is available it fails closed). Faucet claims (Pudge faucet, explorer): parent `0x44cc176809232ba07ddc145fd822eba19973ff630875457edf7aa84c87c12364` (https://pudge.explorer.nervos.org/transaction/0x44cc176809232ba07ddc145fd822eba19973ff630875457edf7aa84c87c12364) and registrar `0xcd2e165019610467be1b2ffd787757aa2351b42c91c548acae831b55cc5d99e5` (https://pudge.explorer.nervos.org/transaction/0xcd2e165019610467be1b2ffd787757aa2351b42c91c548acae831b55cc5d99e5).

**Measurement definitions.** Lock = from immediately before the `send_payment` call to the first `get_invoice` poll showing `Received` (0.7 s poll resolution). Settle = from the `settle_invoice` call to the first `get_invoice` poll showing `Paid`; the TLC-return check runs afterwards and is not included. Cancel = from the `cancel_invoice` call to the first `get_invoice` poll showing `Cancelled`. TLC clearance = from immediately before the `cancel_invoice` call to the first `list_channels` poll where `offered_tlc_balance` is back to its pre-payment baseline (exact equality). Channel ready = from immediately before `open_channel` to the `ChannelReady` poll. Payment, settle, cancel and TLC checks poll every 0.7 s (resolution 0.7 s); channel funding states poll every 3 s (resolution 3 s).

RPC call log: `trace.json` `rpc[]` (each entry tagged `parent` or `registrar`, with summarised params/result and latency; parameter values are truncated to 42 characters, the parameter string to 320 characters and result values to 60 characters — the full raw payloads are not stored; 8 money/channel calls and 50 state polls in this run). Channel snapshots: `evidence.channelStates`, `evidence.scenarios` (including per-payment offered TLC before/held). The recorded run is shown in the video (`docs/video/run.log` and the terminal frame).

## Limitations we state rather than hide

- Two nodes run on one host for the demo; production would put the university node behind a public address or an LSP, and browsers would reach it over WSS.
- The KRW leg is simulated: Hanpun does not yet integrate a licensed fiat on-ramp, so "exact amount" is proven in the network asset, not in KRW settlement at a bank.
- Channel funding is the slow part (60 s on testnet in this run, including on-chain confirmation). A real deployment keeps a standing channel. On the recorded direct testnet channel, payment submitted → held was 0.708 s and registrar confirm → settled was 0.705 s; total time including the registrar's review is not sub-second and depends on the registrar.
- Payment-side latencies come from a 0.7 s state-poll loop (channel funding states from a 3 s poll), so they carry that poll resolution against the true protocol time; the numbers shown are the measured poll-to-poll values.
- The hosted page replays the recorded run; step animation is paced for readability, while every displayed latency, hash, channel id and outpoint is the recorded value from `trace.json`. The receipt's settlement time is derived from the recorded outcome latency and marked `≈`.
- The hosted page is a recorded-run replay, not a live payment page, and is labelled as such in the header and page banner. Expiry handling follows the Fiber hold-invoice rule (an expired invoice cannot be settled), but the recorded run completed inside its 3,600 s window and does not exercise the protocol expiry/return path; expiry UI is covered by a clock-advanced smoke test that also checks each invoice keeps its own later deadline.
- Parent-side onboarding in production needs a wallet or hosted payment route; the testnet demo runs both nodes locally and does not include a consumer wallet.
- Demo data are fixtures: university name, term, Student IDs (20261234 in the registrar record; 20261324 not in it), ₩ amounts and the invoice description are invented for the demo — no real student records are used.
- Observability, dispute handling beyond ID mismatch, and multi-invoice reconciliation are roadmap items, not shipped features.
