// web/src/trace.ts
var TRACE = {
  sample: true,
  nowIso: "2026-08-25T10:27:00+09:00",
  deadlineIso: "2026-08-28T16:00:00+09:00",
  deadlineLabel: "Aug 28, 2026 · 16:00 KST",
  university: "Seorae University (서라대학교)",
  term: "2026 Fall",
  parentPubkey: "0x0379be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798",
  registrarPubkey: "0x02c6047f9441ed7d6d3045406e95c07cd85c778e4b8cef3ca7abac09b95c709ee5",
  channelId: "0xdac34f0a9b3e4217070fb58abb73e9535bb749d03c03d7ffc00d7aadf5ca6986",
  fundingOutpoint: "0xa0bbeffdf7858ca55f2d80e6d89278187c8dfbbb307d8d392858170a797fd5c300000000",
  fundingConfirmMs: 76000,
  payments: [
    {
      studentId: "20261234",
      studentIdMatch: true,
      amountKrw: 4860000,
      paymentHash: "0x845835de1033db568e207e04ed775a5340de9d85e41006c1dfcefc243842e01b",
      arrivedIso: "2026-08-25T10:27:01.500+09:00"
    },
    {
      studentId: "20261324",
      studentIdMatch: false,
      amountKrw: 4860000,
      paymentHash: "0xa88ba08eef0d7edc362e42baf58db694b8cca923b25201cdfaec50002faf7e72",
      arrivedIso: "2026-08-25T10:25:08+09:00"
    }
  ],
  steps: [
    { phase: "posting", atMs: 0 },
    { phase: "locked", atMs: 1500 },
    { phase: "waiting", atMs: 1600 },
    { phase: "paid", atMs: 9700 },
    { phase: "cancelled", atMs: 12500 }
  ],
  rpc: [
    { method: "connect_peer", params: "address /ip4/127.0.0.1/tcp/8238, save true", result: "1 peer", ms: 38 },
    { method: "open_channel", params: "funding_amount 0xba43b7400, public false", result: "ChannelReady", ms: 76000 },
    { method: "new_invoice", params: "Fibt, 0x5f5e100, sha256, hash 0x845835de…", result: "fibt1ps9d…", ms: 12 },
    { method: "send_payment", params: "invoice fibt1ps9d…", result: "Created", ms: 29 },
    { method: "get_invoice", params: "payment_hash 0x845835de…", result: "Received", ms: 10 },
    { method: "settle_invoice", params: "payment_hash 0x845835de…, preimage hidden", result: "Paid", ms: 64 },
    { method: "cancel_invoice", params: "payment_hash 0xa88ba08e…", result: "Cancelled", ms: 55 }
  ]
};

// web/src/replay.ts
function replay(trace, phases, onStep) {
  let delay = 0;
  let previous;
  const timers = trace.steps.filter((step) => phases.includes(step.phase)).map((step) => {
    if (previous !== undefined) {
      delay += Math.max(700, Math.min(1500, (step.atMs - previous) / 2));
    }
    previous = step.atMs;
    return setTimeout(() => onStep(step), delay);
  });
  return () => timers.forEach((timer) => clearTimeout(timer));
}

// web/src/main.ts
var trace = TRACE;
var root = document.querySelector("#app");
if (!(root instanceof HTMLElement))
  throw new Error("Missing app container");
var app = root;
var invoice = trace.payments[0];
var tabs = ["Pay", "Collect", "Evidence"];
var tab = "Pay";
var phase = "pending";
var refunds = new Set;
var day = 86400000;
var koreaDay = (ms) => Math.floor((ms + 9 * 3600000) / day);
var start = performance.now();
var deadline = Date.parse(trace.deadlineIso);
var now = () => Date.parse(trace.nowIso) + performance.now() - start;
function elapsed(key) {
  const step = trace.steps.find((item) => item.phase === key);
  if (!step)
    throw new Error(`Missing replay step: ${key}`);
  return step.atMs;
}
if (!invoice.studentIdMatch || elapsed("posting") > elapsed("locked") || elapsed("locked") > elapsed("waiting") || elapsed("waiting") > elapsed("paid")) {
  throw new Error("Expected a matching tuition invoice and chronological settlement steps");
}
var seconds = (ms) => `${ms / 1000} s`;
var money = (p) => `₩ ${p.amountKrw.toLocaleString("en-US")}`;
var time = (ms) => new Date(ms).toLocaleTimeString("en-GB", { timeZone: "Asia/Seoul" }) + " KST";
var short = (id) => escapeText(id.slice(0, 10) + "…" + id.slice(-6));
var escapeText = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
var paths = {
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
  cross: "m6 6 12 12M18 6 6 18"
};
function icon(name) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`;
}
function due() {
  const days = koreaDay(deadline) - koreaDay(now());
  return `<span class="due">${escapeText(trace.deadlineLabel)} <b>${now() >= deadline ? "Expired" : days ? "D-" + days : "D-Day"}</b></span>`;
}
function status(state) {
  const [tone, label] = {
    pending: ["amber", "Pending"],
    posting: ["amber", "Posting"],
    locked: ["blue", "Locked"],
    waiting: ["blue", "Received"],
    paid: ["teal", "Paid"],
    cancelled: ["grey", "Cancelled"]
  }[state];
  return `<span role="status" class="chip ${tone}">${label}</span>`;
}
function row(label, value) {
  return `<div class="row"><dt>${label}</dt><dd>${value}</dd></div>`;
}
function comparison() {
  return `<section class="compare">
    <div><h3>${icon("Collect")}Bank wire today</h3>
    <p>+7% buffer required</p><p>3–7 days to confirm</p><p>1 won short = not registered</p></div>
    <div><h3>${icon("bolt")}Hanpun</h3>
    <p>Exact amount</p><p>Arrives in seconds</p><p>Auto-refund if not confirmed</p></div>
  </section>`;
}
function pay() {
  const paid = phase === "paid";
  const arrived = Date.parse(invoice.arrivedIso);
  const receipt = paid ? `
    ${row("Payment hash", `<code>${short(invoice.paymentHash)}</code> <button id="copy" aria-label="Copy payment hash">${icon("copy")}</button>`)}
    ${row("Channel ID", `<code>${escapeText(trace.channelId)}</code>`)}
    ${row("Received", time(arrived))}
    ${row("Settled", time(arrived + elapsed("paid") - elapsed("locked")))}` : "";
  return `<section class="invoice">
    <div class="campus"><h2>${escapeText(trace.university).replace(" (", " <small>(")}</small></h2>
      <svg viewBox="0 0 220 94" aria-hidden="true">
        <defs><g id="wing"><path d="M0 91V53h54v38M-3 53l8-12h44l5 12M0 57h54M0 75h54"/>
        ${[6, 18, 30, 42].map((x) => `<path d="M${x} 63h5v8h-5z m0 17h5v8h-5z"/>`).join("")}</g></defs>
        <use href="#wing" x="19"/><use href="#wing" x="147"/>
        <path d="M70 49l40-20 40 20zM72 53h76M77 48l33-16 33 16M74 87h72M70 91h80M4 92h212
        M98 35V20h24v15M95 20l15-11 15 11zM110 9V1l10 3-10 2M102 31v-8m16 8v-8
        M104 87V72a6 6 0 0 1 12 0v15M110 71v16"/>
        <circle cx="110" cy="41" r="4"/>
        ${[78, 89, 100, 120, 131, 142].map((x) => `<path d="M${x} 53v34m-3-34v34"/>`).join("")}
      </svg></div>
    <div class="body">
      <div class="amount"><span>Tuition ${paid ? "paid" : "due"}</span><strong>${money(invoice)}</strong></div>
      <dl>${row("Student ID (학번)", escapeText(invoice.studentId))}
      ${row("Term (학기)", escapeText(trace.term))}
      ${paid ? receipt : row("Due date (납기)", due())}</dl>
      ${paid ? `<p class="success">${icon("shield")}Registration confirmed · exact amount received</p>` : phase === "waiting" ? `<button class="primary" data-tab="Collect">Review as registrar ${icon("arrow")}</button>` : `<button class="primary" id="pay" ${phase !== "pending" || now() >= deadline ? "disabled" : ""}>${now() >= deadline ? "Expired" : phase === "pending" ? "Pay with Fiber" : phase === "posting" ? "Posting…" : "Locked · Received"} ${icon("arrow")}</button>`}
    </div></section>${paid ? "" : comparison()}`;
}
function collect() {
  const matches = trace.payments.filter((p) => p.studentIdMatch).length;
  return `<section class="body">
    <h2>${trace.payments.length} payments arrived · ${matches} matched · ${trace.payments.length - matches} mismatch</h2>
    <dl>${row("Due date", due())}</dl>
    ${trace.payments.map((p, index) => {
    const match = p.studentIdMatch;
    const state = match ? phase : refunds.has(p) ? "cancelled" : "waiting";
    return `<article><div class="split"><strong>Student ID ${escapeText(p.studentId)}</strong>${status(state)}</div>
        <dl>${row("Amount", money(p))}${row("Arrival", state === "posting" ? "In transit" : time(Date.parse(p.arrivedIso)))}</dl>
        <p class="${match ? "success" : "warning"}">${icon(match ? "check" : "cross")}${match ? "ID matched" : "ID mismatch"}</p>
        ${state === "cancelled" ? "<p>Full amount returned to the parent in seconds</p>" : state === "paid" ? '<button data-tab="Pay">View receipt</button>' : `<button data-action="${index}" class="${match ? "primary" : ""}" ${state !== "waiting" ? "disabled" : ""}>${match ? "Confirm registration" : "Refund"}</button>`}
        </article>`;
  }).join("")}</section>`;
}
function evidence() {
  return `<section class="body evidence"><h2>Fiber testnet</h2>
    ${trace.sample ? "<p>Sample trace · Placeholder IDs and timings for this replay.</p>" : ""}
    <dl>${row("Parent (학부모) pubkey", escapeText(trace.parentPubkey))}
    ${row("Registrar pubkey", escapeText(trace.registrarPubkey))}
    ${row("Channel ID", escapeText(trace.channelId))}
    ${row("Funding outpoint", escapeText(trace.fundingOutpoint))}
    ${row("Funding tx confirmation", seconds(trace.fundingConfirmMs))}
    ${trace.payments.map((p) => row("Hold invoice hash · " + escapeText(p.studentId), escapeText(p.paymentHash))).join("")}
    ${trace.steps.map((step) => row(step.phase + " · elapsed", seconds(step.atMs))).join("")}</dl>
    </section>
    <section class="body"><h2>RPC calls</h2>
    ${trace.rpc.map((call) => `<article><div class="split"><code>${escapeText(call.method)}</code>${call.ms} ms</div>
    <p>${escapeText(call.params)} → ${escapeText(call.result)}</p></article>`).join("")}</section>`;
}
function aside() {
  if (tab === "Evidence")
    return `<section class="compare scope">
    <div><h3>What is real</h3><p>Fiber testnet channel</p><p>Hold invoice</p><p>Held payment</p><p>Settle / cancel</p><p>Channel and payment IDs</p></div>
    <div><h3>What is mocked</h3><p>KRW ↔ RUSD conversion</p><p>University ERP integration</p><p>Email/SMS delivery</p><p>Mainnet availability</p></div></section>
    <p>Live mode requires the local harness.</p>`;
  const current = ["pending", "posting", "locked", "waiting", "paid"].indexOf(phase);
  function stage(index, glyph, title, detail, key) {
    const done = current > index || current === 4;
    return `<li class="${done ? "done" : index === current ? "active" : ""}">
      <span>${icon(done ? "check" : glyph)}</span>
      <div><strong>${title}</strong><p>${detail}</p></div>
      ${key && current >= index ? `<b>${seconds(elapsed(key))}</b>` : ""}
    </li>`;
  }
  return `<section class="body"><h2>Payment timeline</h2><ol>
    ${stage(0, "Evidence", "Invoice issued", escapeText(trace.term + " · " + invoice.studentId))}
    ${stage(1, "send", current === 1 ? "Posting" : "Fiber payment", current === 0 ? "Ready to send" : "Payment submitted", "posting")}
    ${stage(2, "lock", "Funds locked", current >= 2 ? "Received by the university" : "Held until ID verification", "locked")}
    ${stage(3, "Collect", "Registrar review", current === 3 ? "Waiting for registrar" : current === 4 ? "Student ID matched" : "Student ID check", "waiting")}
    ${stage(4, "shield", current === 4 ? "Registration confirmed" : "Settlement", current === 4 ? "Paid in full" : "Released on confirmation", "paid")}
    </ol></section>
    <section class="body network"><h2>${icon("network")}Fiber network</h2>
    <dl>${row("Network", "CKB Testnet")}${row("Channel ID", `<code>${short(trace.channelId)}</code>`)}</dl>
    <button data-tab="Evidence">View evidence ${icon("arrow")}</button></section>`;
}
function render() {
  const title = tab === "Pay" ? phase === "paid" ? "Receipt (영수증)" : "Tuition invoice (등록금 고지서)" : tab === "Collect" ? "Registrar (수납 담당자)" : "Fiber evidence (결제 기록)";
  app.innerHTML = `<header><div class="wrap">
    <div class="brand"><svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="currentColor"/>
    <path stroke="white" stroke-width="5" d="M12 10v20m16-20v20M12 23l16-6"/></svg>
    <div><strong>Hanpun</strong><p>Exact-amount tuition settlement on CKB Fiber</p></div>
    <span class="badge">Testnet demo · simulated KRW</span></div>
    <nav>${tabs.map((name) => `<button data-tab="${name}" aria-pressed="${tab === name}">${icon(name)}${name}</button>`).join("")}</nav>
    </div></header>
    <main class="wrap"><div><div class="split heading"><h1>${title.replace(" (", " <small>(")}</small></h1>${tab === "Pay" ? status(phase) : ""}</div>
    ${tab === "Pay" ? pay() : tab === "Collect" ? collect() : evidence()}</div>
    <aside>${aside()}</aside></main>`;
}
app.addEventListener("click", async (event) => {
  if (!(event.target instanceof Element))
    return;
  const button = event.target.closest("button");
  if (!button || button.disabled)
    return;
  const next = tabs.find((name) => name === button.dataset.tab);
  if (next) {
    tab = next;
    if (tab === "Collect" && phase === "pending")
      phase = "waiting";
    render();
    app.querySelector("nav [aria-pressed=true]")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  } else if (button.id === "pay" && phase === "pending" && now() < deadline) {
    button.disabled = true;
    replay(trace, ["posting", "locked", "waiting"], (step) => {
      phase = step.phase;
      if (tab !== "Evidence")
        render();
    });
  } else if (button.id === "copy") {
    try {
      await navigator.clipboard.writeText(invoice.paymentHash);
      button.textContent = "Copied";
    } catch {
      window.prompt("Copy payment hash", invoice.paymentHash);
    }
  } else if (button.dataset.action !== undefined) {
    const payment = trace.payments[Number(button.dataset.action)];
    if (!payment)
      return;
    if (payment.studentIdMatch && phase === "waiting")
      phase = "paid";
    else if (!payment.studentIdMatch)
      refunds.add(payment);
    render();
  }
});
render();
setInterval(() => {
  const label = app.querySelector(".due");
  if (label && label.outerHTML !== due())
    render();
}, 1000);
