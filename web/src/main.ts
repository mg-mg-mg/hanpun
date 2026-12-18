import { TRACE } from "./trace";
import { replay } from "./replay";
import type { Payment, Phase, Trace } from "./types";

const trace: Trace = TRACE;
const root = document.querySelector("#app");
if (!(root instanceof HTMLElement)) throw new Error("Missing app container");
const app = root;
// 화면 전체를 다시 그려도 스크린리더 알림이 유지되도록 #app 밖에 상시 live region을 둔다.
document.querySelector("#hanpun-live")?.remove();
const liveRegion = document.createElement("div");
liveRegion.id = "hanpun-live";
liveRegion.setAttribute("aria-live", "polite");
liveRegion.className = "sr-only";
document.body.appendChild(liveRegion);
const firstPayment = trace.payments[0];
if (firstPayment === undefined) throw new Error("trace has no payments");
const invoice: Payment = firstPayment;
const settleOutcomeMs = trace.evidence.scenarios[0]?.outcomeMs ?? 0;
const invoiceShannons = BigInt(trace.evidence.invoiceAmountShannons);
const invoiceCkb = Number(invoiceShannons) / 1e8;
const tabs = ["Pay", "Collect", "Evidence"] as const;
let tab: typeof tabs[number] = "Pay";
let phase: Phase | "pending" = "pending";
const refunds = new Set<Payment>();
let secondShown = false;
let cancelReplay: (() => void) | undefined;
const day = 86400000;
const koreaDay = (ms: number) => Math.floor((ms + 9 * 3600000) / day);
const start = performance.now();
const deadline = Date.parse(trace.deadlineIso);
/** 청구서별 만료 시각: trace.evidence.scenarios[i].invoiceDeadlineIso (없으면 첫 청구서 기한). */
const deadlineOf = (index: number) => {
  const scenario = trace.evidence.scenarios[index];
  return scenario?.invoiceDeadlineIso ? Date.parse(scenario.invoiceDeadlineIso) : deadline;
};
const now = () => Date.parse(trace.nowIso) + performance.now() - start;
const expiredOf = (index: number) => now() >= deadlineOf(index);
function elapsed(key: Phase) {
  const step = trace.steps.find(item => item.phase === key);
  if (!step) throw new Error(`Missing replay step: ${key}`);
  return step.atMs;
}
if (!invoice.studentIdMatch || elapsed("posting") > elapsed("locked") ||
    elapsed("locked") > elapsed("waiting") || elapsed("waiting") > elapsed("paid")) {
  throw new Error("Expected a matching tuition invoice and chronological settlement steps");
}
const seconds = (ms: number) => `${ms / 1000} s`;
const money = (p: Payment) => `₩ ${p.amountKrw.toLocaleString("en-US")}`;
const time = (ms: number) => new Date(ms).toLocaleTimeString("en-GB", { timeZone: "Asia/Seoul" }) + " KST";
const short = (id: string) => escapeText(id.slice(0, 10) + "…" + id.slice(-6));
const escapeText = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const paths = {
  Pay: "M2 5h20v14H2z M2 10h20 M6 15h4",
  Collect: "M3 9l9-6 9 6H3z M5 12v6m5-6v6m4-6v6m5-6v6M2 21h20",
  Evidence: "M5 3h10l4 4v14H5z M14 3v5h5 M9 12h6m-6 4h6",
  check: "m5 12 4 4L19 6",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l3 2",
  send: "M3 11 21 3l-7 18-3-8zM11 13 21 3",
  lock: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3",
  shield: "M12 2 3 6v5q0 7 9 11 9-4 9-11V6z M8 12l3 3 5-6",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  network: "M15 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0m14 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 18h8M6 15l4-7m4 0 4 7",
  copy: "M9 9h12v12H9zM15 6V3H3v12h3",
  bolt: "M14 2 4 14h7l-1 8 10-13h-7z",
  cross: "m6 6 12 12M18 6 6 18",
};
function icon(name: keyof typeof paths) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`;
}

function due() {
  const days = koreaDay(deadline) - koreaDay(now());
  const date = new Date(deadline).toLocaleDateString("en-GB", { timeZone: "Asia/Seoul", day: "numeric", month: "short", year: "numeric" });
  return `<span class="due">${escapeText(`${date}, ${time(deadline)}`)} <b>${now() >= deadline ? "Expired" : days ? "D-" + days : "D-Day"}</b></span>`;
}
type StatusState = "pending" | Phase | "expired";
const expiredNow = () => expiredOf(0);
let lastExpirySig = "";
const stateLabel = (state: StatusState): string => ({ pending: "pending", posting: "posting", locked: "locked", waiting: "received", paid: "paid", cancelled: "cancelled", expired: "expired" })[state];
/** Collect 화면에 실제로 보이는 결제와 그 상태(만료는 청구서별 기한 기준). */
function collectVisible(): { p: Payment; index: number; state: StatusState }[] {
  const inTransit = phase === "posting" || phase === "locked";
  if (inTransit || phase === "pending") return [];
  const showMismatch = secondShown || refunds.size > 0;
  return trace.payments
    .map((p, index) => ({ p, index }))
    .filter(({ p, index }) => index === 0 || showMismatch || refunds.has(p))
    .map(({ p, index }) => {
      const base: StatusState = p.studentIdMatch ? phase : refunds.has(p) ? "cancelled" : "waiting";
      const state: StatusState = base === "waiting" && now() >= deadlineOf(index) ? "expired" : base;
      return { p, index, state };
    });
}
function status(state: StatusState) {
  const [tone, label] = {
    pending: ["amber", "Pending"], posting: ["amber", "Posting"],
    locked: ["blue", "Locked"], waiting: ["blue", "Received"],
    paid: ["teal", "Paid"], cancelled: ["grey", "Cancelled"], expired: ["grey", "Expired"],
  }[state];
  return `<span role="status" class="chip ${tone}">${label}</span>`;
}
function row(label: string, value: string) {
  return `<div class="row"><dt>${label}</dt><dd>${value}</dd></div>`;
}
function comparison() {
  return `<section class="compare">
    <div><h3>${icon("Collect")}Bank-wire notices (examples)</h3>
    <p>+7% buffer requested (SNU)</p><p>3–7 days to confirm (Ewha)</p><p>1 won short = not registered (SNU)</p></div>
    <div><h3>${icon("bolt")}Hanpun (testnet run)</h3>
    <p>Exact amount in CKB (KRW display fixture)</p><p>Held in ${seconds(trace.evidence.scenarios[0]?.lockMs ?? 0)} (recorded)</p><p>Cancelled &amp; funds released in ${seconds(trace.evidence.offeredTlcClearedMs)}</p></div>
    <p class="note">Bank-wire lines quote the universities' own registration notices: SNU (add 7%; 1 won short = not registered; SNU also refunds excess and allows timely correction), Ewha (3–7 day receipt confirmation; Ewha notes that some transfers such as PayPal confirm in real time), Kookmin (send 3 days early). Sources in README · SUBMISSION.md. These are different measurements: Hanpun's seconds are the recorded off-chain hold/confirm calls on testnet (KRW is a display fixture); the 3–7 day figure is a university's bank-wire receipt-confirmation window and is not a like-for-like comparison.</p>
  </section>`;
}
function pay() {
  const paid = phase === "paid";
  const arrived = Date.parse(invoice.arrivedIso);
  const receipt = paid ? `
    ${row("Payment hash", `<code class="hash">${escapeText(invoice.paymentHash)}</code>`)}
    ${row("Channel ID", `<code>${escapeText(trace.channelId)}</code>`)}
    ${row("Received", time(arrived))}
    ${row("Settled", `≈ ${time(arrived + elapsed("paid") - elapsed("locked"))} (${seconds(settleOutcomeMs)} after the confirm call)`)}` : "";
  return `<section class="invoice">
    <div class="campus"><h2>${escapeText(trace.university).replace(" (", " <small>(")}</small></h2>
      <svg viewBox="0 0 220 94" aria-hidden="true">
        <defs><g id="wing"><path d="M0 91V53h54v38M-3 53l8-12h44l5 12M0 57h54M0 75h54"/>
        ${[6,18,30,42].map(x => `<path d="M${x} 63h5v8h-5z m0 17h5v8h-5z"/>`).join("")}</g></defs>
        <use href="#wing" x="19"/><use href="#wing" x="147"/>
        <path d="M70 49l40-20 40 20zM72 53h76M77 48l33-16 33 16M74 87h72M70 91h80M4 92h212
        M98 35V20h24v15M95 20l15-11 15 11zM110 9V1l10 3-10 2M102 31v-8m16 8v-8
        M104 87V72a6 6 0 0 1 12 0v15M110 71v16"/>
        <circle cx="110" cy="41" r="4"/>
        ${[78,89,100,120,131,142].map(x => `<path d="M${x} 53v34m-3-34v34"/>`).join("")}
      </svg></div>
    <div class="body">
      <div class="amount"><span>Tuition ${paid ? "paid" : "due"}</span><strong>${money(invoice)}</strong></div>
      <dl>${row("Student ID (학번)", escapeText(invoice.studentId))}
      ${row("Term (학기)", escapeText(trace.term))}
      ${row("Fiber invoice amount", `${invoiceCkb} CKB · ${invoiceShannons.toString()} shannons`)}
      ${paid ? receipt : row("Due date (납기)", due())}</dl>
      ${paid ? `<p class="success">${icon("shield")}Registration confirmed · exact amount received</p>` :
        expiredNow() ? `<button class="primary" disabled data-focus-key="pay">Expired — window closed</button>
        <p class="hint">The 3,600 s confirmation window has passed. Under Fiber's hold-invoice rule an expired invoice cannot be settled. Ask the registrar (university) to issue a new invoice for this term and pay that one; re-issuing is not exercised in this recorded run. Before paying a new invoice, ask the registrar to confirm that the old invoice is closed (Cancelled or Expired) and that no hold remains on the channel (this hosted replay cannot show live status).</p>` :
        phase === "waiting" ? `<button class="primary" data-tab="Collect" data-focus-key="goto-collect">Review as registrar ${icon("arrow")}</button>
        <p class="hint">Demo: opens the university's view of this same payment.</p>` :
        `<p class="hint">When you press Pay with Fiber, 1 CKB is locked (held, not taken) in a Fiber hold invoice until the registrar confirms Student ID ${escapeText(invoice.studentId)}. If it is declined, the registrar cancels the hold; if the invoice expires, Fiber's hold-invoice rule says no one can settle it (expiry itself is not exercised in this recorded run).</p>
        <button class="primary" id="pay" data-focus-key="pay" ${phase !== "pending" ? "disabled" : ""}>${
          phase === "pending" ? "Pay with Fiber" : phase === "posting" ? "Posting…" : "Locked…"
        } ${icon("arrow")}</button>`}
    </div></section>${paid ? "" : comparison()}`;
}
function collect() {
  const inTransit = phase === "posting" || phase === "locked";
  // 기록된 실행 순서(첫 결제 확정 → 두 번째 결제 도착)와 화면을 맞춘다.
  const showMismatch = secondShown || refunds.size > 0;
  const states = collectVisible();
  const visible = states.map((item) => item.p);
  const visibleState = new Map(states.map((item) => [item.p, item.state]));
  const matches = visible.filter(p => p.studentIdMatch).length;
  let body: string;
  if (phase === "pending") {
    body = expiredNow()
      ? `<p class="hint">No payment arrived before this invoice's confirmation window expired. Ask the registrar to issue a new invoice for this term and pay that one; re-issuing is not exercised in this recorded run.</p>`
      : `<p class="hint">No payment yet. Open <button data-tab="Pay" data-focus-key="goto-pay">Pay</button> and press Pay with Fiber first — this view unlocks when the payment is held.</p>`;
  } else if (inTransit) {
    body = `<p class="hint">Payment is in transit (posting / locking). The registrar view opens when the payment is received.</p>`;
  } else {
    body = visible.map((p) => {
      const index = trace.payments.indexOf(p);
      const match = p.studentIdMatch;
      const rowDeadline = deadlineOf(index);
      const base: StatusState = match ? phase : refunds.has(p) ? "cancelled" : "waiting";
      const state: StatusState = visibleState.get(p) ?? base;
      return `<article><div class="split"><strong>Student ID ${escapeText(p.studentId)}</strong>${status(state)}</div>
        <dl>${row("Amount", money(p))}${row("Fiber amount", `${invoiceCkb} CKB`)}${row("Arrival", time(Date.parse(p.arrivedIso)))}${row("Confirm by", time(rowDeadline))}</dl>
        <p class="${match ? "success" : "warning"}">${icon(match ? "check" : "cross")}${match ? "ID matched (test record fixture)" : "ID mismatch (not in registrar's record fixture)"}</p>
        ${state === "cancelled" ? "<p>Full amount returned to the parent in seconds</p>" :
          state === "paid" ? '<button data-tab="Pay" data-focus-key="goto-receipt">View receipt</button>' :
          state === "expired" ? "<p>Deadline passed — this invoice expired, so confirmation is closed. The registrar can ask the parent to pay a newly issued invoice for this term (re-issuing is not exercised in this recorded run). Before the parent pays again, the registrar must confirm both that the old invoice shows Cancelled or Expired and that the channel's offered TLC is back to baseline (checked with `list_channels`; this replay cannot show live status).</p>" :
          `<button data-action="${index}" data-focus-key="action-${index}" class="${match ? "primary" : ""}" ${base !== "waiting" ? "disabled" : ""}>${match ? "Confirm registration" : "Refund"}</button>`}
        </article>`;
    }).join("");
    const next = trace.payments[1];
    if (phase === "paid" && !showMismatch && next !== undefined && !expiredOf(1)) {
      body += `<p class="hint">Next in the recorded run: a second payment (Student ID ${escapeText(next.studentId)}) arrives and does not match the record. <button data-arrive="1" data-focus-key="arrive">Record second arrival</button></p>`;
    }
  }
  const heading = phase === "pending" ? "Waiting for a payment"
    : inTransit ? "Payment in transit"
    : `${visible.length} payment${visible.length === 1 ? "" : "s"} arrived · ${matches} matched · ${visible.length - matches} mismatch`;
  return `<section class="body">
    <h2>${heading}</h2>
    ${body}</section>`;
}
function evidence() {
  const txHash = trace.fundingOutpoint.slice(0, 66);
  const meaningful = trace.rpc.filter((call) =>
    ["connect_peer", "open_channel", "new_invoice", "send_payment", "settle_invoice", "cancel_invoice"].includes(call.method),
  );
  const hidden = trace.rpc.length - meaningful.length;
  const settleRun = trace.evidence.scenarios[0];
  const states = trace.evidence.channelStates
    .map((state) => `${escapeText(state.state)} @ ${seconds(state.atMs)}`)
    .join(" → ");
  return `<section class="body evidence"><h2>Fiber testnet</h2>
    ${trace.sample ? "<p>Sample trace · Placeholder IDs and timings for this replay.</p>" : `<p>Recorded ${time(Date.parse(trace.nowIso))} from a live testnet run.</p>`}
    <dl>${row("Parent (학부모) pubkey", escapeText(trace.parentPubkey))}
    ${row("Registrar pubkey", escapeText(trace.registrarPubkey))}
    ${row("Channel ID", `<code class="hash">${escapeText(trace.channelId)}</code>`)}
    ${row("Funding outpoint", `<code class="hash">${escapeText(trace.fundingOutpoint)}</code>`)}
    ${row("Channel funding tx", `<a data-focus-key="explorer-tx" href="https://pudge.explorer.nervos.org/transaction/${txHash}" target="_blank" rel="noreferrer">${txHash} (explorer)</a>`)}
    ${row("Channel ready after", `${seconds(trace.fundingConfirmMs)}${trace.fundingReadyAt ? ` (ready at ${time(Date.parse(trace.fundingReadyAt))})` : ""}`)}
    ${trace.evidence.startBalancesCkb ? row("Wallets at start", `parent ${trace.evidence.startBalancesCkb.parent} CKB · registrar ${trace.evidence.startBalancesCkb.registrar} CKB`) : ""}
    ${states === "" ? "" : row("Funding states", states)}
    ${row("Payment → held", seconds(settleRun?.lockMs ?? 0))}
    ${row("Registrar confirm → settled", seconds(settleRun?.outcomeMs ?? 0))}
    ${row("Refund → held funds released", seconds(trace.evidence.offeredTlcClearedMs))}
    </dl>
    <p class="foot">Latencies measured over JSON-RPC: payment, settle, cancel and TLC checks poll every 0.7 s (resolution 0.7 s); channel funding states poll every 3 s (resolution 3 s). The hosted page replays this recorded run; the step animation is paced, not to scale — the exact latencies are the values above.</p>
    <dl>${trace.payments.map((p) => row("Hold invoice · " + escapeText(p.studentId), `<code>${escapeText(p.paymentHash)}</code>`)).join("")}</dl>
    </section>
    <section class="body"><h2>RPC calls</h2>
    <p>${meaningful.length} Fiber calls that move money or the channel; ${hidden} routine state polls hidden (summarised parameters and results).</p>
    ${meaningful.map((call) => `<article><div class="split"><code>${escapeText(call.method)}${call.node ? ` · ${escapeText(call.node)}` : ""}</code>${call.ms} ms</div>
    <p>${escapeText(call.params)} → ${escapeText(call.result === "null" ? "ok" : call.result)}</p></article>`).join("")}</section>`;
}
function aside() {
  if (tab === "Evidence") return `<section class="compare scope">
    <div><h3>What is real</h3><p>Fiber testnet channel</p><p>Hold invoice</p><p>Held payment</p><p>Settle / cancel</p><p>Channel and payment IDs</p></div>
    <div><h3>What is mocked</h3><p>KRW ↔ CKB conversion (fixed rate)</p><p>University name, term, student records (fixtures)</p><p>University ERP integration</p><p>Email/SMS delivery (not sent)</p><p>Consumer wallet</p><p>Mainnet availability</p></div></section>
    <p>Live mode requires the local harness.</p>`;
  const current = ["pending", "posting", "locked", "waiting", "paid"].indexOf(phase);
  const expiredWaiting = expiredNow() && phase !== "paid" && phase !== "cancelled";
  const secondExpired = expiredOf(1);
  const settleRun = trace.evidence.scenarios[0];
  const mismatchRun = trace.evidence.scenarios[1];
  const lockedLabel = `${seconds(settleRun?.lockMs ?? elapsed("locked"))} after payment`;
  const settledLabel = `${seconds(settleRun?.outcomeMs ?? 0)} after confirm`;
  function stage(index: number, glyph: keyof typeof paths, title: string, detail: string, note?: string) {
    const stopped = expiredWaiting ? 2 : current;
    const done = !expiredWaiting && (stopped > index || stopped === 4);
    return `<li class="${done ? "done" : !expiredWaiting && index === stopped ? "active" : ""}">
      <span>${icon(done ? "check" : glyph)}</span>
      <div><strong>${title}</strong><p>${detail}</p></div>
      ${note === undefined ? "" : `<b>${note}</b>`}
    </li>`;
  }
  const refunded = refunds.size > 0;
  const mismatchPayment = trace.payments[1];
  const refundShortfall = mismatchRun === undefined ? 0n : BigInt(mismatchRun.payerLocalBefore ?? "0") - BigInt(mismatchRun.payerLocalAfter ?? "0");
  const refundReceipt = refunded && mismatchRun !== undefined && mismatchPayment !== undefined
    ? `<div class="refund-receipt"><h3>${icon("shield")}Refund receipt <small>second payment</small></h3><dl>${row("Payment hash", `<code class="hash">${escapeText(mismatchRun.hash)}</code>`)}${row("Student ID", escapeText(mismatchRun.studentId))}${row("Amount", money(mismatchPayment))}${row("Fiber amount", `${invoiceCkb} CKB`)}${row("Result", "Cancelled — full amount returned")}${row("Cancelled", `${seconds(mismatchRun.outcomeMs)} after the cancel call`)}${row("TLC back to baseline", `${seconds(trace.evidence.offeredTlcClearedMs)} after the cancel call`)}${row("Shortfall", `${escapeText(refundShortfall.toString())} shannon`)}</dl></div>`
    : "";
  const refundTimeline = tab === "Collect" && (secondShown || refunded) && mismatchRun !== undefined ? `<section class="body"><h2>Refund timeline <small>second payment</small></h2><ol>
    <li class="done"><span>${icon("check")}</span><div><strong>Invoice issued</strong><p>${escapeText(trace.term + " · " + mismatchRun.studentId)}</p></div></li>
    <li class="done"><span>${icon("check")}</span><div><strong>Fiber payment</strong><p>Payment submitted</p></div></li>
    <li class="done"><span>${icon("check")}</span><div><strong>Funds locked</strong><p>Received by the university</p></div><b>${seconds(mismatchRun.lockMs)} after payment</b></li>
    <li class="done"><span>${icon("check")}</span><div><strong>Registrar review</strong><p>ID mismatch — not in record fixture</p></div></li>
    <li class="${refunded ? "done" : secondExpired ? "" : "active"}"><span>${icon(refunded ? "check" : "shield")}</span><div><strong>${refunded ? "Hold cancelled — funds returned" : secondExpired ? "Registrar action closed" : "Refund pending"}</strong><p>${refunded ? `Cancelled in ${seconds(mismatchRun.outcomeMs)}; held TLC back to baseline ${seconds(trace.evidence.offeredTlcClearedMs)} after the cancel call` : secondExpired ? "Invoice expired — the hold cannot be settled by the registrar (expiry/return path not exercised in the recorded run)" : "Registrar can refund the held payment"}</p></div>${refunded ? `<b>shortfall ${escapeText((BigInt(mismatchRun.payerLocalBefore ?? "0") - BigInt(mismatchRun.payerLocalAfter ?? "0")).toString())} shannon</b>` : ""}</li>
    </ol>${refundReceipt}</section>` : "";
  return `<section class="body"><h2>Payment timeline <small>replay pacing</small></h2><ol>
    ${stage(0, "Evidence", "Invoice issued", escapeText(trace.term + " · " + invoice.studentId))}
    ${stage(1, "send", current === 1 ? "Posting" : "Fiber payment", current === 0 ? "Ready to send" : "Payment submitted")}
    ${stage(2, "lock", "Funds locked", current >= 3 ? "Received by the university" : current === 2 ? "Locked on the payment channel — awaiting receipt confirmation" : "Held until ID verification", current >= 3 ? lockedLabel : undefined)}
    ${stage(3, "Collect", "Registrar review", expiredWaiting ? "Window expired — no registrar action accepted" : current === 3 ? "Waiting for registrar" : current === 4 ? "Student ID matched" : "Student ID check")}
    ${stage(4, "shield", current === 4 ? "Registration confirmed" : "Settlement", expiredWaiting ? "Closed — invoice expired" : current === 4 ? "Paid in full" : "Released on confirmation", current === 4 ? settledLabel : undefined)}
    </ol>${expiredWaiting ? `<p class="hint">Confirmation window expired: the invoice cannot be settled and registrar actions are closed. ${tab === "Pay" ? "Ask the registrar to confirm that the old invoice is closed (Cancelled or Expired) and that no hold remains on the channel before paying a new invoice (this replay cannot show live status)." : "Ask the registrar to issue a new invoice for this term and pay that one (re-issuing is not exercised in the recorded run). Before repaying, the registrar must confirm both that the old invoice shows Cancelled or Expired and that the channel's offered TLC is back to baseline (this replay cannot show live status)."}</p>` : ""}</section>${refundTimeline}
    <section class="body network"><h2>${icon("network")}Fiber network</h2>
    <dl>${row("Network", "CKB Testnet")}${row("Channel ID", `<code>${short(trace.channelId)}</code>`)}</dl>
    <button data-tab="Evidence" data-focus-key="goto-evidence">View evidence ${icon("arrow")}</button></section>`;
}
function render() {
  const activeKey = document.activeElement instanceof HTMLElement ? document.activeElement.dataset.focusKey : undefined;
  const issuedLabel = [...new Set(trace.evidence.scenarios.map((s) => s.invoiceIssuedAt).filter((v): v is string => typeof v === "string"))].map((v) => time(Date.parse(v))).join(" and ");
  const title = tab === "Pay" ? phase === "paid" ? "Receipt (영수증)" : "Tuition invoice (등록금 고지서)" :
    tab === "Collect" ? "Registrar (수납 담당자)" : "Fiber evidence (결제 기록)";
  const headingStatus = expiredNow() && phase !== "paid" && phase !== "cancelled" ? "expired" : phase;
  app.innerHTML = `<header><div class="wrap">
    <div class="brand"><svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="currentColor"/>
    <path stroke="white" stroke-width="5" d="M12 10v20m16-20v20M12 23l16-6"/></svg>
    <div><strong>Hanpun</strong><p>Exact-amount tuition settlement on CKB Fiber</p></div>
    <span class="badge">Recorded replay · testnet · simulated KRW</span></div>
    <nav>${tabs.map(name => `<button data-tab="${name}" data-focus-key="tab-${name}" aria-pressed="${tab === name}">${icon(name)}${name}</button>`).join("")}</nav>
    </div></header>
    <main class="wrap"><p class="replay">Recorded testnet replay${trace.fundingOpenedAt ? ` (channel opened ${time(Date.parse(trace.fundingOpenedAt))}` : " ("}${issuedLabel !== "" ? `, invoices issued ${issuedLabel})` : ")"} — this page replays recorded data and is not a live payment page. Fiber invoice amount: ${invoiceCkb} CKB.</p><div><div class="split heading"><h1 tabindex="-1" data-focus-key="${tab}-heading" data-focus-fallback>${title.replace(" (", " <small>(")}</small></h1>${tab === "Pay" ? status(headingStatus) : ""}</div>
    ${tab === "Pay" ? pay() : tab === "Collect" ? collect() : evidence()}</div>
    <aside>${aside()}</aside></main>
    <footer class="wrap"><p>Hanpun · testnet demo · <a data-focus-key="footer-github" href="https://github.com/mg-mg-mg/hanpun">source on GitHub</a> · <a data-focus-key="footer-brief" href="https://talk.nervos.org/t/show-me-the-use-case-fiber-network-product-hackathon-announcement/11371">hackathon brief</a> · see the Evidence tab for what is real and what is mocked.</p></footer>`;
  let liveText: string;
  if (tab === "Collect") {
    const states = collectVisible();
    liveText = states.length === 0 ? "Registrar — no payment arrived" : `Registrar — ${states.map((item) => `Student ${item.p.studentId} ${stateLabel(item.state)}`).join(", ")}`;
  } else if (tab === "Pay") {
    liveText = `${title} — ${phase === "paid" ? "paid" : expiredNow() && (phase === "pending" || phase === "waiting") ? "expired" : stateLabel(phase)}`;
  } else {
    liveText = "Fiber evidence";
  }
  liveRegion.textContent = liveText; 
  lastExpirySig = `${due()}|${expiredOf(0)}|${expiredOf(1)}|${phase}|${secondShown}|${refunds.size}`;
  if (activeKey !== undefined) {
    const restored = app.querySelector<HTMLElement>(`[data-focus-key="${activeKey}"]`);
    if (restored !== null && !restored.hasAttribute("disabled")) restored.focus({ preventScroll: true });
    else app.querySelector<HTMLElement>("[data-focus-fallback]")?.focus({ preventScroll: true });
  }
}
app.addEventListener("click", async event => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest("button");
  if (!button || button.disabled) return;
  const next = tabs.find(name => name === button.dataset.tab);
  if (next) {
    tab = next;
    render();
    app.querySelector<HTMLElement>("nav [aria-pressed=true]")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  } else if (button.id === "pay" && phase === "pending" && !expiredNow()) {
    // 비활성화로 포커스가 body로 떨어지지 않도록 먼저 고정 포커스 키가 있는 제목으로 옴긴다.
    app.querySelector<HTMLElement>("[data-focus-fallback]")?.focus({ preventScroll: true });
    button.disabled = true;
    cancelReplay = replay(trace, ["posting", "locked", "waiting"], step => {
      if (expiredNow()) {
        // 기한이 지나면 진행 중인 재생을 멈추고 만료 상태로 돌린다(Posting/Locked와 만료 문구가 꼽이지 않게).
        cancelReplay?.();
        cancelReplay = undefined;
        phase = "pending";
        if (tab !== "Evidence") render();
        return;
      }
      const activeBefore = document.activeElement instanceof HTMLElement ? document.activeElement.dataset.focusKey : undefined;
      phase = step.phase;
      if (tab !== "Evidence") render();
      // 유입 후 다음 동작(Review as registrar)으로 키보드 포커스를 옴긴다 — 단, 사용자가 다른 곳으로 옴겼으면 가로채지 않는다.
      if (step.phase === "waiting" && tab === "Pay" && activeBefore === "Pay-heading") app.querySelector<HTMLElement>('[data-focus-key="goto-collect"]')?.focus({ preventScroll: true });
    });
  } else if (button.dataset.arrive !== undefined && phase === "paid" && !expiredOf(1)) {
    secondShown = true;
    render();
  } else if (button.dataset.action !== undefined) {
    const actionIndex = Number(button.dataset.action);
    const payment = trace.payments[actionIndex];
    if (!payment) return;
    if (now() >= deadlineOf(actionIndex)) { render(); return; }
    if (payment.studentIdMatch && phase === "waiting") phase = "paid";
    else if (!payment.studentIdMatch && (phase === "waiting" || phase === "paid")) refunds.add(payment);
    render();
  }
});
render();
setInterval(() => {
  if (expiredNow() && (phase === "posting" || phase === "locked")) {
    cancelReplay?.();
    cancelReplay = undefined;
    phase = "pending";
  }
  const sig = `${due()}|${expiredOf(0)}|${expiredOf(1)}|${phase}|${secondShown}|${refunds.size}`;
  if (sig !== lastExpirySig) render();
}, 500);

