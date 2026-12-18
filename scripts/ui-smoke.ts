// 헤드리스 스모크: 번들된 단일 HTML을 DOM에 올려 탭·결제·확정·환불·증거 화면이 실제로 동작하는지 확인한다.
// 실패하면 exit code 1로 끝난다.
import { Window } from "happy-dom";
import { readFileSync } from "node:fs";

type TraceShape = { channelId: string; fundingConfirmMs: number; nowIso: string; payments?: { amountKrw?: number }[]; evidence: { offeredTlcClearedMs: number; scenarios: { lockMs: number; invoiceDeadlineIso?: string; hash?: string }[] } };
const traceJson = JSON.parse(readFileSync(new URL("../trace.json", import.meta.url), "utf8")) as TraceShape;
const html = readFileSync(new URL("../web/dist/hanpun.html", import.meta.url), "utf8");
const win = new Window({ url: "https://hanpun.local/" });
const g = globalThis as Record<string, unknown>;
for (const key of ["document", "window", "location", "navigator", "Event", "MouseEvent", "HTMLElement", "Node", "Element", "CustomEvent", "performance", "requestAnimationFrame", "setTimeout", "clearTimeout", "URL"]) {
  const value = (win as unknown as Record<string, unknown>)[key];
  if (value !== undefined) g[key] = value;
}
win.document.write(html);
for (const script of [...win.document.querySelectorAll("script")]) {
  const code = script.textContent ?? "";
  if (code.trim().length === 0) continue;
  new Function(code)();
}
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const waitFor = async (ok: () => boolean, timeoutMs = 8000) => {
  const until = Date.now() + timeoutMs;
  while (Date.now() < until) {
    if (ok()) return true;
    await wait(40);
  }
  return ok();
};
const failures: string[] = [];
const check = (name: string, ok: boolean) => {
  console.log((ok ? "PASS " : "FAIL ") + name);
  if (!ok) failures.push(name);
};
await wait(400);
const app = win.document.querySelector("#app");
const text = () => app?.textContent ?? "";
const buttons = () => [...(app?.querySelectorAll("button") ?? [])];
const find = (label: string) => buttons().find((b) => (b.textContent ?? "").includes(label));
const click = async (label: string) => {
  const b = find(label);
  if (b === undefined) throw new Error("button not found: " + label);
  if (b.hasAttribute("disabled")) throw new Error("button disabled: " + label);
  b.click();
  await wait(150);
  return b;
};

check("app renders with three tabs", app !== null && ["Pay", "Collect", "Evidence"].every((t) => text().includes(t)));
check("initial state offers Pay with Fiber", find("Pay with Fiber") !== undefined);

// 수납 담당자 탭을 먼저 열어도 결제 전에는 잠겨 있어야 한다(결제 우회 방지).
await click("Collect");
check("Collect before payment shows the waiting state", text().includes("No payment yet"));
check("Collect before payment has no Confirm button", find("Confirm registration") === undefined);
await click("Pay");

await click("Pay with Fiber");
await waitFor(() => (app?.querySelector(".chip")?.textContent ?? "").includes("Received"));
check("Pay flow reaches Received (held)", (app?.querySelector(".chip")?.textContent ?? "").includes("Received"));
check("Focus moves to Review as registrar after payment is received", (win.document.activeElement as unknown as HTMLElement | null)?.dataset.focusKey === "goto-collect");
check("Review as registrar appears after payment", find("Review as registrar") !== undefined);

await click("Review as registrar");
check("Collect shows the matched payment first (1 arrived)", find("Confirm registration") !== undefined && find("Refund") === undefined && text().includes("1 payment arrived"));
await click("Confirm registration");
check("Confirm sets Paid chip", text().includes("Paid"));
check("Second arrival is offered as the next recorded step", find("Record second arrival") !== undefined && text().includes("1 payment arrived"));
await click("Record second arrival");
check("Second (mismatch) payment appears on its recorded arrival", find("Refund") !== undefined && text().includes("2 payments arrived"));
await click("View receipt");
check("Receipt shows Registration confirmed and payment hash", text().includes("Registration confirmed") && text().includes("Payment hash"));

await click("Collect");
await click("Refund");
check("Refund cancels the mismatched payment", text().includes("Cancelled") && text().includes("Full amount returned"));
check("Refund timeline shows the mismatch payment and exact shortfall", text().includes("Refund timeline") && text().includes("Hold cancelled — funds returned") && text().includes("shortfall 0 shannon"));
const mismatchLock = traceJson.evidence.scenarios[1]?.lockMs ?? 0;
check("Refund timeline shows recorded timings", text().includes(`${mismatchLock / 1000} s after payment`) && text().includes(`${traceJson.evidence.offeredTlcClearedMs / 1000} s`));
const mismatchHash = traceJson.evidence.scenarios[1]?.hash ?? "";
const mismatchKrw = (traceJson.payments?.[1]?.amountKrw ?? 0).toLocaleString("en-US");
const refundReceiptEl = win.document.querySelector("#app .refund-receipt");
const refundReceiptText = refundReceiptEl?.textContent ?? "";
check("Refund shows a dedicated second-payment refund receipt with its hash, amount and shortfall", refundReceiptEl !== null && mismatchHash !== "" && refundReceiptText.includes(mismatchHash) && refundReceiptText.includes(mismatchKrw) && refundReceiptText.includes("Cancelled — full amount returned") && refundReceiptText.includes("Shortfall") && refundReceiptText.includes("0 shannon"));

await click("Evidence");
check("Evidence shows channel id", text().includes(traceJson.channelId));
check("Explorer link carries a focus key for re-render safety", win.document.querySelector('#app a[data-focus-key="explorer-tx"]') !== null);
check("Evidence shows recorded latencies", text().includes(String(traceJson.fundingConfirmMs / 1000)) && text().includes(String(traceJson.evidence.offeredTlcClearedMs / 1000)));
check("Evidence lists what is real and what is mocked", text().includes("What is real") && text().includes("What is mocked") && text().includes("student records (fixtures)"));

// 만료 UI 스모크: 새 창의 시계를 확인 기한(3,600초) 뒤로 돌려 만료 상태를 확인한다.
const win2 = new Window({ url: "https://hanpun.local/" });
for (const key of ["document", "window", "location", "navigator", "Event", "MouseEvent", "HTMLElement", "Node", "Element", "CustomEvent", "performance", "requestAnimationFrame", "setTimeout", "clearTimeout", "URL"]) {
  const value = (win2 as unknown as Record<string, unknown>)[key];
  if (value !== undefined) g[key] = value;
}
win2.performance.now = () => 0;
win2.document.write(html);
for (const script of [...win2.document.querySelectorAll("script")]) {
  const code = script.textContent ?? "";
  if (code.trim().length === 0) continue;
  new Function(code)();
}
win2.performance.now = () => 3_605_000;
await waitFor(() => (win2.document.querySelector("#app")?.textContent ?? "").includes("Expired — window closed"));
const text2 = win2.document.querySelector("#app")?.textContent ?? "";
check("Expiry disables Pay and shows the expired window message", text2.includes("Expired — window closed") && text2.includes("Confirmation window expired"));
check("Expired pay view offers a re-issue recovery instruction", text2.includes("Ask the registrar (university) to issue a new invoice"));
const collectBtn2 = [...(win2.document.querySelectorAll("#app button"))].find((b) => (b.textContent ?? "").includes("Collect")) as HTMLElement | undefined;
collectBtn2?.click();
await wait(100);
const text2c = win2.document.querySelector("#app")?.textContent ?? "";
const labels2c = [...win2.document.querySelectorAll("#app button")].map((b) => b.textContent ?? "");
check("Expired registrar view has no Confirm, Refund or arrival action", text2c.includes("Registrar") && !labels2c.some((l) => l.includes("Confirm registration") || l.includes("Refund") || l.includes("Record second arrival")));
check("Expired registrar view explains the re-issue path", text2c.includes("Ask the registrar to issue a new invoice"));

// Held-payment expiry smoke: pay → confirm → second arrival, then advance the clock to between the
// first invoice's deadline and the second invoice's later deadline; Refund must still work.
const win3 = new Window({ url: "https://hanpun.local/" });
for (const key of ["document", "window", "location", "navigator", "Event", "MouseEvent", "HTMLElement", "Node", "Element", "CustomEvent", "performance", "requestAnimationFrame", "setTimeout", "clearTimeout", "URL"]) {
  const value = (win3 as unknown as Record<string, unknown>)[key];
  if (value !== undefined) g[key] = value;
}
let clock3 = 0;
win3.performance.now = () => clock3;
win3.document.write(html);
for (const script of [...win3.document.querySelectorAll("script")]) {
  const code = script.textContent ?? "";
  if (code.trim().length === 0) continue;
  new Function(code)();
}
const b3 = (label: string, exact = false) => [...win3.document.querySelectorAll("#app button")].find((b) => exact ? (b.textContent ?? "").trim() === label : (b.textContent ?? "").includes(label)) as HTMLElement | undefined;
const t3 = () => win3.document.querySelector("#app")?.textContent ?? "";
await wait(200);
b3("Pay with Fiber")?.click();
await waitFor(() => b3("Review as registrar") !== undefined);
b3("Review as registrar")?.click();
await wait(150);
b3("Confirm registration", true)?.click();
await wait(150);
const d1 = Date.parse(traceJson.evidence.scenarios[0]?.invoiceDeadlineIso ?? "1970-01-01T00:00:00Z");
const d2 = Date.parse(traceJson.evidence.scenarios[1]?.invoiceDeadlineIso ?? "1970-01-01T00:00:00Z");
const nowIsoMs = Date.parse(traceJson.nowIso);
clock3 = (d2 - nowIsoMs) - 300;
await wait(150);
b3("Collect")?.click();
await wait(150);
check("Collect lists each invoice's own Confirm by deadline with no single global Due date", t3().includes("Confirm by") && !t3().includes("Due date"));
b3("Record second arrival")?.click();
await wait(150);
const refund3 = [...win3.document.querySelectorAll("#app button")].find((b) => (b.textContent ?? "").trim() === "Refund") as HTMLButtonElement | undefined;
check("Second invoice still offers Refund after first invoice deadline, before its own deadline", d2 > d1 && refund3 !== undefined && !refund3.disabled && nowIsoMs + (d2 - nowIsoMs) - 300 > d1 && nowIsoMs + (d2 - nowIsoMs) - 300 < d2);
refund3?.click();
await wait(150);
check("Refund succeeds inside the second invoice window", t3().includes("Cancelled") && t3().includes("Full amount returned"));
const live3 = win3.document.querySelector("#hanpun-live")?.textContent ?? "";
check("Live region reports visible payments and refunded state", live3.includes("Student 20261234 paid") && live3.includes("Student 20261324 cancelled"));

// Crossing the second invoice's own deadline must refresh the UI: the stale Refund control disappears.
const win4 = new Window({ url: "https://hanpun.local/" });
for (const key of ["document", "window", "location", "navigator", "Event", "MouseEvent", "HTMLElement", "Node", "Element", "CustomEvent", "performance", "requestAnimationFrame", "setTimeout", "clearTimeout", "URL"]) {
  const value = (win4 as unknown as Record<string, unknown>)[key];
  if (value !== undefined) g[key] = value;
}
let clock4 = 0;
win4.performance.now = () => clock4;
win4.document.write(html);
for (const script of [...win4.document.querySelectorAll("script")]) {
  const code = script.textContent ?? "";
  if (code.trim().length === 0) continue;
  new Function(code)();
}
const b4 = (label: string, exact = false) => [...win4.document.querySelectorAll("#app button")].find((b) => exact ? (b.textContent ?? "").trim() === label : (b.textContent ?? "").includes(label)) as HTMLElement | undefined;
const t4 = () => win4.document.querySelector("#app")?.textContent ?? "";
await wait(200);
b4("Pay with Fiber")?.click();
await waitFor(() => b4("Review as registrar") !== undefined);
b4("Review as registrar")?.click();
await wait(150);
b4("Confirm registration", true)?.click();
await wait(150);
b4("Collect")?.click();
await wait(150);
b4("Record second arrival")?.click();
await wait(150);
const between4 = (d2 - nowIsoMs) - 300;
clock4 = between4;
const refundAvailable4 = await waitFor(() => [...win4.document.querySelectorAll("#app button")].some((b) => (b.textContent ?? "").trim() === "Refund") && t4().includes("Record second arrival") === false);
const past4 = (d2 - nowIsoMs) + 600;
clock4 = past4;
const refundGone4 = await waitFor(() => [...win4.document.querySelectorAll("#app button")].some((b) => (b.textContent ?? "").trim() === "Refund") === false && t4().includes("Registrar action closed") && t4().includes("Deadline passed"));
check("Crossing the second invoice deadline removes the stale Refund control and closes the refund timeline", refundAvailable4 && refundGone4);

// 연장 중 만료: 결제 클릭 직후 기한이 지나면 재생 콜백을 멈추고 만료 상태로 돌아가야 한다(Posting/Locked와 만료 문구가 겹치지 않음).
const win5 = new Window({ url: "https://hanpun.local/" });
for (const key of ["document", "window", "location", "navigator", "Event", "MouseEvent", "HTMLElement", "Node", "Element", "CustomEvent", "performance", "requestAnimationFrame", "setTimeout", "clearTimeout", "URL"]) {
  const value = (win5 as unknown as Record<string, unknown>)[key];
  if (value !== undefined) g[key] = value;
}
let clock5 = 0;
win5.performance.now = () => clock5;
win5.document.write(html);
for (const script of [...win5.document.querySelectorAll("script")]) {
  const code = script.textContent ?? "";
  if (code.trim().length === 0) continue;
  new Function(code)();
}
const b5 = (label: string) => [...win5.document.querySelectorAll("#app button")].find((b) => (b.textContent ?? "").includes(label)) as HTMLElement | undefined;
const t5 = () => win5.document.querySelector("#app")?.textContent ?? "";
await wait(200);
b5("Pay with Fiber")?.click();
await wait(100);
clock5 = 3_605_000;
await waitFor(() => (win5.document.querySelector("#app .chip")?.textContent ?? "").includes("Expired"), 4000);
const chip5 = win5.document.querySelector("#app .chip")?.textContent ?? "";
const labels5 = [...win5.document.querySelectorAll("#app button")].map((b) => (b.textContent ?? "").trim()).join(" | ");
check("Deadline during payment replay stops the replay and shows the expired state", chip5.includes("Expired") && t5().includes("Expired — window closed") && !t5().includes("Posting") && !labels5.includes("Locked"));

// 유입 콜백은 사용자가 옴긴 포커스를 가로채지 않아야 한다.
const win6 = new Window({ url: "https://hanpun.local/" });
for (const key of ["document", "window", "location", "navigator", "Event", "MouseEvent", "HTMLElement", "Node", "Element", "CustomEvent", "performance", "requestAnimationFrame", "setTimeout", "clearTimeout", "URL"]) {
  const value = (win6 as unknown as Record<string, unknown>)[key];
  if (value !== undefined) g[key] = value;
}
win6.performance.now = () => 0;
win6.document.write(html);
for (const script of [...win6.document.querySelectorAll("script")]) {
  const code = script.textContent ?? "";
  if (code.trim().length === 0) continue;
  new Function(code)();
}
const b6 = (label: string) => [...win6.document.querySelectorAll("#app button")].find((b) => (b.textContent ?? "").includes(label)) as HTMLElement | undefined;
await wait(200);
b6("Pay with Fiber")?.click();
const evidenceTab6 = [...win6.document.querySelectorAll("nav button")].find((b) => (b.textContent ?? "").includes("Evidence")) as HTMLElement | undefined;
evidenceTab6?.focus();
await waitFor(() => (win6.document.querySelector("#app .chip")?.textContent ?? "").includes("Received"));
check("Received callback does not steal focus the user moved elsewhere", (win6.document.querySelector("#app .chip")?.textContent ?? "").includes("Received") && (win6.document.activeElement as unknown as HTMLElement | null)?.dataset.focusKey === "tab-Evidence");

if (failures.length > 0) {
  console.error(`SMOKE FAILED (${failures.length}):`, failures.join("; "));
  process.exit(1);
}
console.log("SMOKE OK");
process.exit(0);
