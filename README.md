# Hanpun (한푼) — exact-amount tuition settlement on CKB Fiber

Hanpun is a user-facing payment product for one specific job: **an overseas parent paying a Korean university's tuition bill, at the exact amount the invoice asks for, confirmed by the registrar in seconds instead of days.**

It is an entry for *Show Me the Use Case — Fiber Network Product Hackathon* (Nervos Community Catalyst, CKBoost), deadline 2026-12-19 08:59 KST.

## Verify it in 60 seconds

1. Open **https://mg-mg-mg.github.io/hanpun/** (any browser, no sign-in).
2. Press **Pay with Fiber** and watch the timeline: the funds lock at the university node in ~0.7 s.
3. Open **Collect**, press **Confirm registration** (the matched student ID) and **Refund** (the mismatch); then open **Evidence** for the channel, the funding transaction, the latencies and the real-vs-mocked list.
4. To reproduce the run itself: `bun install && bun run setup`, then `FIBER_SECRET_KEY_PASSWORD=<pass> bun run scenario --fund`, fund **both** printed addresses from the [Nervos Pudge Faucet](https://faucet.nervos.org/) (parent needs ≥ 600 CKB, registrar ≥ 120 CKB; one 10,000 CKB claim each is plenty), then `FIBER_SECRET_KEY_PASSWORD=<pass> bun run scenario`. Use `--fresh-channel` to open and record a new channel.

## The problem, in the universities' own words

| Source | What the university tells parents today |
|---|---|
| Seoul National University, 2026-2 registration guide | "When remitting from abroad … **add 7% to the notified amount** to cover exchange-rate movement and sending/receiving fees" and "if the amount Seoul National University finally receives, after all fees, **falls short of the notified amount by even 1 won, the student is finally treated as unregistered**" |
| Kookmin University, 2026 Spring international admission | "When paying by foreign remittance, **send 3 days before the registration deadline** … if the deposited amount is short, **registration is not processed**" |
| Ewha Womans University, 2026 Spring international | "Actual receipt confirmation can take **3 to 7 days**"; "the virtual account **accepts one deposit only**" |
| Yonsei University, 2026-2 | Introduced **Flywire** for international students from 2026-2; "Flywire payments are receipted **2–3 days later**" |

So the parent over-sends 7% and waits; the university waits for a correspondent-banking chain to prove an exact number; and a rounding error cancels a registration.

## What Hanpun does

1. **The university issues the invoice** — term, student ID, exact amount, confirmation deadline. The invoice is a Fiber **hold invoice**: the payment can arrive, but nobody can take the money until the registrar settles it.
2. **The parent pays the invoice.** The amount that leaves is the amount the university receives, because the network fee is a known routing fee, not a correspondent-bank deduction.
3. **The registrar matches the student ID and confirms.** `settle_invoice` releases the held payment; the parent's screen turns into a receipt with the payment hash, channel and timestamps.
4. **If it does not match, it is refunded in seconds** — `cancel_invoice` returns the held funds to the parent, instead of the parent waiting on the university's manual refund process.

## What is real and what is mocked

| Part | Status |
|---|---|
| CKB Fiber channel between two nodes, opened on testnet | **Real** — channel `0x76020760c2168550949bc61affccb67d961c85ece71696fa29a34c94ff0ed1ab`, funding outpoint `0xcaee37f8a7f0dd43c8dd3a19633b0b7fabdd075f6208d9b66869d39e965b82a100000000` |
| Hold invoice created by the university node, paid by the parent node | **Real** — `new_invoice` → `send_payment` → invoice state `Received` in **703 ms** (0.7 s poll) |
| Registrar confirmation (`settle_invoice` → `Paid`) | **Real** — **705 ms** after the confirmation call |
| Mismatch refund (`cancel_invoice` → `Cancelled`, held TLC cleared) | **Real** — cancel returned in 2 ms; held TLC cleared in **702 ms**; payer balance restored (shortfall 0 shannon) |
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

- `scripts/setup.ts` — downloads fnn v0.11.0-rc2 for the host platform and the testnet config.
- `scripts/scenario.ts` — checks the ports are free, starts both nodes, verifies their identities, checks both wallets, connects the peers, reuses a single ready channel or opens a new one (recording every funding state), runs the two flows (settle, cancel), verifies that each payment is carried by the recorded channel, that the held TLC clears and that the refund returns to the payer, and writes `trace.json` plus `web/src/trace.ts`.
- `scripts/build-web.ts` — bundles the TypeScript UI into one self-contained `web/dist/hanpun.html` (no network, no external assets).
- `scripts/ui-smoke.ts` — headless check of the built page: tabs render, Pay → Received, Collect → Confirm → Paid.

## Hosted page

**https://mg-mg-mg.github.io/hanpun/** — the product page, served from this repository's `index.html` (GitHub Pages, `main` branch root). Source: https://github.com/mg-mg-mg/hanpun

## Run it

```sh
bun install
bun run setup                       # fnn binary + testnet config
FIBER_SECRET_KEY_PASSWORD=<pass> bun run scenario --fund   # prints both node addresses and waits until both are funded
# fund the parent address (≥ 600 CKB) and the registrar address (≥ 120 CKB) from https://faucet.nervos.org/
FIBER_SECRET_KEY_PASSWORD=<pass> bun run scenario           # opens (or reuses) the channel, runs settle + cancel, writes trace.json
FIBER_SECRET_KEY_PASSWORD=<pass> bun run scenario --fresh-channel   # optional: record a new channel opening
bun run build                       # → web/dist/hanpun.html and root index.html
bun run smoke                       # headless UI check (exits non-zero on failure)
```

Funding: two testnet CKB wallets are needed. The parent (channel opener) needs ≈ 600 CKB for a 500 CKB channel plus reserve; the registrar (accepting side) needs ≈ 120 CKB because fnn v0.11.0-rc2 contributes 100 CKB when it auto-accepts (99 CKB occupied capacity + 1 CKB shutdown fee allowance). Claim 10,000 CKB per address from the [Nervos Pudge Faucet](https://faucet.nervos.org/) using the addresses printed by `--fund`. Each address comes from the node's funding lock script (`node_info.default_funding_lock_script`); the harness refuses to run if another process holds its ports, if a node's pubkey does not match `.fnn/identity.json`, or if payment routing lands on a channel other than the recorded one.

Private keys stay in `.fnn/nodeA|nodeB/ckb/key` (git-ignored) and are encrypted with `FIBER_SECRET_KEY_PASSWORD`. Nothing in this repository or its published git history contains a private key, a faucet address, or a payment preimage.

## Screens

| Screen | What it shows |
|---|---|
| ![Pay](docs/screenshots/pay-locked.png) | Parent view after the payment is held (`Received`), timeline shows 0.703 s |
| ![Registrar](docs/screenshots/registrar.png) | Registrar view: two payments, one ID match, one mismatch |
| ![Receipt](docs/screenshots/receipt.png) | Receipt with payment hash, channel and timestamps |
| ![Evidence](docs/screenshots/evidence.png) | Fiber evidence: channel, funding tx, latencies, RPC calls, real vs mocked |

## Evidence

| Item | Value (the run stored in `trace.json`) |
|---|---|
| Nodes | fnn v0.11.0-rc2 (b6f722f), chain `testnet`, two fresh wallets |
| Parent node pubkey | `0374ba14f3e96c3d65e5b1c6c3162ca1ae4b4adb0d214f11d4a81c0a3075ca4f10` |
| Registrar node pubkey | `03332785ae1e2848030c9e16cf7960e4465b12356a56d05d775678ffc0193ecfbb` |
| Channel | `0x76020760c2168550949bc61affccb67d961c85ece71696fa29a34c94ff0ed1ab` |
| Funding outpoint | `0xcaee37f8a7f0dd43c8dd3a19633b0b7fabdd075f6208d9b66869d39e965b82a100000000` |
| Channel ready | 75.1 s after `open_channel` (opened 12:32:03 KST, ready 12:33:18 KST); recorded states: NegotiatingFunding @ 6 ms → CollaboratingFundingTx @ 3.0 s → AwaitingTxSignatures @ 6.0 s → ChannelReady @ 75.1 s (3 s poll, so AwaitingChannelReady between the last two can be skipped in the trace) |
| Lock latency | 703 ms (payment submitted → invoice `Received`) |
| Settle latency | 705 ms (`settle_invoice` → `Paid`) |
| Cancel latency | 2 ms (`cancel_invoice` → `Cancelled`); held TLC cleared 702 ms after cancellation; payer balance shortfall 0 shannon |
| Payment hashes | `0x1269d3486cfdc4e6ce8236bcb10ded7b9973121b17a974f61cf65b9f6d8a889d` (settled), `0x9194da10d696d32b8bf8036a306fab1aaf2b4914c96a894a0d35e8ddd8eae7bf` (cancelled) |

RPC call log: `trace.json` `rpc[]` (each entry tagged `parent` or `registrar`, with summarised params/result and latency; 8 money/channel calls and 46 state polls in this run). Channel snapshots: `evidence.channelStates`, `evidence.scenarios`. The full run is also replayed in the video.

## Limitations we state rather than hide

- Two nodes run on one host for the demo; production would put the university node behind a public address or an LSP, and browsers would reach it over WSS.
- The KRW leg is simulated: Hanpun does not yet integrate a licensed fiat on-ramp, so "exact amount" is proven in the network asset, not in KRW settlement at a bank.
- Channel funding is the slow part (75 s on testnet in this run, including on-chain confirmation). A real deployment keeps a standing channel and only the payment path is on the critical 1-second path.
- The recorded latencies come from a 0.7 s state-poll loop, so they carry ±0.7 s resolution against the true protocol time; the numbers shown are the measured poll-to-poll values.
- The hosted page replays the recorded run; step animation is paced for readability, while every displayed latency, hash, channel id and outpoint is the recorded value from `trace.json`.
- Observability, dispute handling beyond ID mismatch, and multi-invoice reconciliation are roadmap items, not shipped features.
