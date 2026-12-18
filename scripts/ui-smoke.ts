// 헤드리스 스모크: 번들된 단일 HTML을 DOM에 올려 탭·결제·확정·환불·증거 화면이 실제로 동작하는지 확인한다.
// 실패하면 exit code 1로 끝난다.
import { Window } from "happy-dom";
import { readFileSync } from "node:fs";

type TraceShape = { channelId: string; fundingConfirmMs: number; evidence: { offeredTlcClearedMs: number; scenarios: { lockMs: number }[] } };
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
await wait(2600);
check("Pay flow reaches Received (held)", (app?.querySelector(".chip")?.textContent ?? "").includes("Received"));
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

await click("Evidence");
check("Evidence shows channel id", text().includes(traceJson.channelId));
check("Evidence shows recorded latencies", text().includes(String(traceJson.fundingConfirmMs / 1000)) && text().includes(String(traceJson.evidence.offeredTlcClearedMs / 1000)));
check("Evidence lists what is real and what is mocked", text().includes("What is real") && text().includes("What is mocked") && text().includes("student records (fixtures)"));

// 만료 UI 스모크: 새 창의 시계를 확인 기한(3,600초) 뒤로 돌려 만료 상태를 확인한다.
const win2 = new Window({ url: "https://hanpun.local/" });
for (const key of ["document", "window", "location", "navigator", "Event", "MouseEvent", "HTMLElement", "Node", "Element", "CustomEvent", "performance", "requestAnimationFrame", "setTimeout", "clearTimeout", "URL"]) {
  const value = (win2 as unknown as Record<string, unknown>)[key];
  if (value !== undefined) g[key] = value;
}
win2.document.write(html);
for (const script of [...win2.document.querySelectorAll("script")]) {
  const code = script.textContent ?? "";
  if (code.trim().length === 0) continue;
  new Function(code)();
}
win2.performance.now = () => 3_605_000;
await wait(1_300);
const text2 = win2.document.querySelector("#app")?.textContent ?? "";
check("Expiry disables Pay and shows the expired window message", text2.includes("Expired — window closed") && text2.includes("Confirmation window expired"));
const collectBtn2 = [...(win2.document.querySelectorAll("#app button"))].find((b) => (b.textContent ?? "").includes("Collect")) as HTMLElement | undefined;
collectBtn2?.click();
await wait(100);
const text2c = win2.document.querySelector("#app")?.textContent ?? "";
check("Expired registrar view has no Confirm or Refund actions", text2c.includes("Registrar") && !text2c.includes("Confirm registration") && !text2c.includes("Record second arrival"));

if (failures.length > 0) {
  console.error(`SMOKE FAILED (${failures.length}):`, failures.join("; "));
  process.exit(1);
}
console.log("SMOKE OK");
process.exit(0);
