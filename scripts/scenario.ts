// 한푼 시나리오 하네스: 실제 CKB Fiber 테스트넷 노드 두 대를 띄우고
// (1) 정상 등록금 결제 → 수납 담당자 확정(settle) (2) 학번 불일치 → 취소·환불(cancel)을 실행해
// 웹 UI가 재생할 trace.json / web/src/trace.ts를 만든다.
//
// 실행
//   bun run scenario --fund     두 노드의 CKB 주소와 잔액을 보여 주고, 둘 다 충분해질 때까지 기다린다
//   bun run scenario            채널 개통(또는 재사용) 후 두 시나리오를 실행하고 trace를 쓴다
//   bun run scenario --fresh-channel   기존 채널을 쓰지 않고 새 채널을 개통해 그 증거를 trace에 담는다
//   bun run scenario --reset-channel-state --fresh-channel   중단된 개통 등으로 남은 노드 채널 DB를 fiber.bak-*로 보관하고 새 정체성으로 새 채널을 연다(지갑 키는 유지)
//
// 환경 변수: FIBER_SECRET_KEY_PASSWORD (필수, 노드 키 암호)
import { Address, Script } from "@ckb-ccc/core";
import { type Subprocess, spawn } from "bun";
import { existsSync } from "node:fs";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { join } from "node:path";

const ROOT = new URL("../", import.meta.url).pathname;
const FNN = join(ROOT, ".fnn/fnn");
const SECRET = process.env.FIBER_SECRET_KEY_PASSWORD ?? "";
const FUNDING_CKB = 500n;
const INVOICE_CKB = 1n;
// 학부모(개통 측): 500 CKB funding + change cell + 온체인 수수료 + 여유.
const PARENT_RESERVE_CKB = 600n;
// 대학(수락 측): fnn v0.11.0-rc2는 채널 요청을 자동 수락할 때 100 CKB를 낸다
// (V2 commitment lock 점유 99 CKB + shutdown 수수료 1 CKB) — crates/fiber-lib/src/fiber/config.rs
const REGISTRAR_RESERVE_CKB = 120n;
const CONFIRM_WINDOW_SEC = 3_600; // 청구서 확인 기한 = Fiber hold invoice expiry (1시간)
const TERM = "2027 Spring"; // UI·청구서 픽스처(실제 학기 데이터 아님)
// 수납 담당자의 학생 기록 픽스처: 학번이 여기 있으면 일치, 없으면 불일치로 처리한다(실제 학생 데이터 없음).
const STUDENT_RECORDS = new Map<string, { term: string }>([["20261234", { term: TERM }]]);
const SHANNON = 100_000_000n;
type Decision = "settle" | "cancel";
/** 수납 결정은 Student ID와 학기를 학생 기록 픽스처와 대조해 RPC 전에 정한다. */
function decideOutcome(studentId: string): Decision {
  const record = STUDENT_RECORDS.get(studentId);
  return record !== undefined && record.term === TERM ? "settle" : "cancel";
}
type LiveHold = { hash: string | undefined; terminal: "Paid" | "Cancelled" | undefined };
/** 새 청구서 추적을 시작한다 — 이전 청구서의 종료 상태(Paid/Cancelled)를 지워 둔번째 청구서가 물려받지 않게 한다. */
function beginHold(hold: LiveHold, hash: string): void {
  hold.hash = hash;
  hold.terminal = undefined;
}
/** 실패 정리 시 이 청구서에 대해 cancel_invoice를 시도해야 하는지 판단한다. */
function holdCleanup(hold: LiveHold): "none" | "cancel" | "skip-paid" | "skip-cancelled" {
  if (hold.hash === undefined) return "none";
  if (hold.terminal === "Paid") return "skip-paid";
  if (hold.terminal === "Cancelled") return "skip-cancelled";
  return "cancel";
}
/** 검증이 끝난 청구서 추적을 해제한다 — 다음 청구서를 추적할 수 있게 한다. */
function endHold(hold: LiveHold): void {
  hold.hash = undefined;
  hold.terminal = undefined;
}
const CKB_RPC = "https://testnet.ckb.dev/rpc";
const LOCK_CODE_HASH = "0x9bd7e06f3ecf4be0f2fcd2188b23f1b9fcc88e5d4b65a8637b17723bbda3cce8";

type Json = Record<string, unknown>;
type RpcEntry = { node: string; method: string; params: string; result: string; ms: number };

const rpcLog: RpcEntry[] = [];
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const hex = (value: bigint) => "0x" + value.toString(16);
const now = () => new Date().toISOString();

class FiberRpc {
  constructor(
    readonly url: string,
    readonly label: string,
  ) {}

  async call<T = Json>(method: string, params: unknown[]): Promise<T> {
    const started = performance.now();
    let response: Response;
    try {
      response = await fetch(this.url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: 1, jsonrpc: "2.0", method, params }),
        signal: AbortSignal.timeout(30_000),
      });
    } catch (error) {
      throw new Error(`${this.label} ${method} request failed: ${String(error)}`);
    }
    if (!response.ok) throw new Error(`${this.label} ${method} HTTP ${response.status}`);
    const body = (await response.json()) as { result?: T; error?: unknown };
    const ms = Math.round(performance.now() - started);
    rpcLog.push({
      node: this.label,
      method,
      params: summarizeParams(params).replace(/payment_preimage 0x[0-9a-f]+/gu, "payment_preimage 0x…(held off-node)"),
      result: body.error === undefined ? summarizeResult(body.result) : "error: " + JSON.stringify(body.error).slice(0, 120),
      ms,
    });
    if (body.error !== undefined) throw new Error(`${this.label} ${method} failed: ${JSON.stringify(body.error)}`);
    return body.result as T;
  }
}

function summarizeParams(params: unknown[]): string {
  const first = params[0];
  if (typeof first !== "object" || first === null) return String(first ?? "");
  return Object.entries(first as Json)
    .map(([key, value]) => `${key} ${String(value).slice(0, 42)}`)
    .join(", ")
    .slice(0, 320);
}

function summarizeResult(result: unknown): string {
  if (typeof result !== "object" || result === null) return String(result ?? "null");
  const record = result as Json;
  const parts: string[] = [];
  for (const key of ["state", "status", "invoice_address", "channel_id", "temporary_channel_id", "pubkey"]) {
    const value = record[key];
    if (value === undefined) continue;
    if (key === "state" && typeof value === "object" && value !== null) {
      parts.push("state " + String((value as Json).state_name ?? ""));
    } else {
      parts.push(`${key} ${String(value).slice(0, 60)}`);
    }
  }
  return parts.length > 0 ? parts.join(", ") : "ok";
}

type NodeSpec = { dir: string; p2pPort: number; rpcPort: number };
const NODES: NodeSpec[] = [
  { dir: "nodeA", p2pPort: 8228, rpcPort: 8227 },
  { dir: "nodeB", p2pPort: 8238, rpcPort: 8237 },
];

/** 스폰 전에 포트가 비어 있는지 확인한다. 다른 노드가 같은 포트를 잡고 있으면 곧바로 중단한다. */
async function assertPortFree(port: number): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const server = createServer();
    server.once("error", (error: NodeJS.ErrnoException) => {
      reject(new Error(`port ${port} is already in use (${error.code ?? error.message}) — stop the other process and run again`));
    });
    server.once("listening", () => server.close(() => resolve()));
    server.listen(port, "127.0.0.1");
  });
}

async function waitRpc(node: FiberRpc, proc: Subprocess, timeoutMs = 45_000): Promise<void> {
  const until = Date.now() + timeoutMs;
  while (Date.now() < until) {
    if (proc.exitCode !== null) {
      throw new Error(`node process exited with code ${proc.exitCode} before RPC was ready (${node.url})`);
    }
    try {
      await node.call("node_info", []);
      return;
    } catch {
      await sleep(500);
    }
  }
  throw new Error("RPC did not come up: " + node.url);
}

async function prepareConfig(spec: NodeSpec): Promise<void> {
  const dir = join(ROOT, ".fnn", spec.dir);
  await mkdir(join(dir, "ckb"), { recursive: true });
  const keyPath = join(dir, "ckb/key");
  if (!existsSync(keyPath)) {
    const key = crypto.getRandomValues(new Uint8Array(32));
    await writeFile(keyPath, Buffer.from(key).toString("hex") + "\n", { mode: 0o600 });
  }
  const template = await readFile(join(ROOT, ".fnn/config/testnet/config.yml"), "utf8");
  const config = template
    .replace('"/ip4/0.0.0.0/tcp/8228"', `"/ip4/127.0.0.1/tcp/${spec.p2pPort}"`)
    .replace(/  bootnode_addrs:\n(?:    - .*\n)+/, "  bootnode_addrs: []\n")
    .replace("announce_listening_addr: true", "announce_listening_addr: false")
    .replace('listening_addr: "127.0.0.1:8227"', `listening_addr: "127.0.0.1:${spec.rpcPort}"`);
  await writeFile(join(dir, "config.yml"), config);
}

/** fnn을 셸 없이 환경변수만 주고 띄운다. 로그는 매 실행 새로 쓴다. */
async function startNode(spec: NodeSpec): Promise<Subprocess> {
  const dir = join(ROOT, ".fnn", spec.dir);
  const log = Bun.file(join(dir, "node.log")).writer();
  const proc = spawn({
    cmd: [FNN, "-c", join(dir, "config.yml"), "-d", dir],
    env: { ...process.env, FIBER_SECRET_KEY_PASSWORD: SECRET, RUST_LOG: "info" },
    stdout: "pipe",
    stderr: "pipe",
  });
  const writeAll = async (stream: ReadableStream<Uint8Array>) => {
    const reader = stream.getReader();
    const decoder = new TextDecoder();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return;
      log.write(decoder.decode(value));
      await log.flush();
    }
  };
  if (proc.stdout !== undefined && typeof proc.stdout !== "number") void writeAll(proc.stdout as ReadableStream<Uint8Array>);
  if (proc.stderr !== undefined && typeof proc.stderr !== "number") void writeAll(proc.stderr as ReadableStream<Uint8Array>);
  return proc;
}

type NodeInfo = { pubkey: string; default_funding_lock_script?: { args?: string } };
type ChannelView = {
  channel_id: string;
  channel_outpoint: string;
  pubkey: string;
  state: { state_name: string };
  local_balance: string;
  remote_balance: string;
  offered_tlc_balance: string;
};
type InvoiceView = { status: string; invoice_address?: string };

async function ckbBalance(args: string | undefined, label: string): Promise<bigint> {
  if (args === undefined) throw new Error(`${label}: node_info returned no default_funding_lock_script`);
  const response = await fetch(CKB_RPC, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      id: 1,
      jsonrpc: "2.0",
      method: "get_cells_capacity",
      params: [{ script: { code_hash: LOCK_CODE_HASH, hash_type: "type", args }, script_type: "lock" }],
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`CKB RPC HTTP ${response.status} (${label})`);
  const body = (await response.json()) as { result?: { capacity?: string }; error?: unknown };
  if (body.error !== undefined || body.result?.capacity === undefined) {
    throw new Error(`CKB RPC get_cells_capacity failed for ${label}: ${JSON.stringify(body.error ?? "no result")}`);
  }
  return BigInt(body.result.capacity);
}

async function waitChannelReady(
  node: FiberRpc,
  peerPubkey: string,
  timeoutMs: number,
  knownIds: string[] = [],
  startedAt = Date.now(),
): Promise<{ channel: ChannelView; states: { state: string; atMs: number }[] }> {
  const states: { state: string; atMs: number }[] = [];
  let last = "";
  while (Date.now() - startedAt < timeoutMs) {
    const list = await node.call<{ channels: ChannelView[] }>("list_channels", [{}]);
    const channel = list.channels.find((item) => item.pubkey === peerPubkey && !knownIds.includes(item.channel_id));
    if (channel !== undefined) {
      const state = channel.state.state_name;
      if (state !== last) {
        states.push({ state, atMs: Date.now() - startedAt });
        last = state;
        console.log(now(), "channel", state);
      }
      if (state === "ChannelReady") return { channel, states };
      if (state === "Closed" || state === "Abandoned") throw new Error(`channel ended in ${state}`);
    }
    await sleep(3000);
  }
  throw new Error("channel not ready in time");
}

/** 예약어 주소(ckt1…)로 바꾼다. 지갑 인수는 20바이트 blake160이다. */
function addressOf(args: string | undefined): string {
  if (args === undefined) return "(unknown)";
  return new Address(Script.from({ codeHash: LOCK_CODE_HASH, hashType: "type", args }), "ckt").toString();
}

async function channelSnapshot(node: FiberRpc, peerPubkey: string): Promise<ChannelView[]> {
  const list = await node.call<{ channels: ChannelView[] }>("list_channels", [{}]);
  return list.channels.filter((item) => item.pubkey === peerPubkey);
}

/** 새 채널 개통 뒤 수취자 노드도 같은 채널 ID·outpoint로 ChannelReady인지 기다린다(개통도 양방향 확인). */
async function waitRegistrarChannelReady(
  node: FiberRpc,
  peerPubkey: string,
  channelId: string,
  outpoint: string,
  timeoutMs: number,
): Promise<void> {
  const until = Date.now() + timeoutMs;
  for (;;) {
    const found = (await channelSnapshot(node, peerPubkey)).find((item) => item.channel_id === channelId);
    if (found !== undefined) {
      const state = found.state.state_name;
      if (state === "ChannelReady" && found.channel_outpoint === outpoint) return;
      if (state === "Closed" || state === "Abandoned") throw new Error(`registrar channel ended in ${state}`);
      if (Date.now() > until) throw new Error(`registrar channel ${channelId.slice(0, 10)}… did not reach ChannelReady with the same outpoint in time (state ${state})`);
    } else if (Date.now() > until) {
      throw new Error(`registrar node never listed channel ${channelId.slice(0, 10)}… after the payer reported ChannelReady`);
    }
    await sleep(1000);
  }
}

async function payerChannel(node: FiberRpc, channelId: string): Promise<ChannelView> {
  const list = await node.call<{ channels: ChannelView[] }>("list_channels", [{}]);
  const found = list.channels.find((item) => item.channel_id === channelId);
  if (found === undefined) throw new Error(`channel ${channelId} not found on the payer node`);
  return found;
}

/** 우리가 띄운 노드가 맞는지 확인한다: 처음 본 pubkey를 저장하고 이후 실행과 대조. */
async function assertIdentity(path: string, label: string, pubkey: string): Promise<void> {
  if (!existsSync(path)) {
    await writeFile(path, JSON.stringify({ [label]: pubkey }, null, 2));
    return;
  }
  const stored = JSON.parse(await readFile(path, "utf8")) as Record<string, string>;
  const known = stored[label];
  if (known !== undefined && known !== pubkey) {
    throw new Error(`${label} on this port is not the node this repo created (expected ${known.slice(0, 12)}…, got ${pubkey.slice(0, 12)}…) — another process may hold the port`);
  }
  if (known === undefined) {
    stored[label] = pubkey;
    await writeFile(path, JSON.stringify(stored, null, 2));
  }
}

async function waitInvoiceStatus(node: FiberRpc, hash: string, wanted: string, timeoutMs: number): Promise<number> {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const invoice = await node.call<InvoiceView>("get_invoice", [{ payment_hash: hash }]);
    if (invoice.status === wanted) return Date.now() - started;
    await sleep(700);
  }
  throw new Error(`invoice ${hash} never reached ${wanted}`);
}

function sha256Hex(bytes: Uint8Array): string {
  const hasher = new Bun.CryptoHasher("sha256");
  hasher.update(bytes);
  return "0x" + Buffer.from(hasher.digest()).toString("hex");
}

function random32(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(32));
}

function toHex(bytes: Uint8Array): string {
  return "0x" + Buffer.from(bytes).toString("hex");
}

type Funding = {
  channelId: string;
  outpoint: string;
  confirmMs: number;
  openedAt: string;
  readyAt: string;
  states: { state: string; atMs: number }[];
};

async function readFunding(path: string): Promise<Funding | undefined> {
  if (!existsSync(path)) return undefined;
  try {
    const parsed = JSON.parse(await readFile(path, "utf8")) as Partial<Funding>;
    if (typeof parsed.channelId !== "string" || typeof parsed.confirmMs !== "number") return undefined;
    return {
      channelId: parsed.channelId,
      outpoint: typeof parsed.outpoint === "string" ? parsed.outpoint : "",
      confirmMs: parsed.confirmMs,
      openedAt: typeof parsed.openedAt === "string" ? parsed.openedAt : "",
      readyAt: typeof parsed.readyAt === "string" ? parsed.readyAt : typeof parsed.openedAt === "string" ? parsed.openedAt : "",
      states: Array.isArray(parsed.states) ? parsed.states : [],
    };
  } catch {
    return undefined;
  }
}

async function main(): Promise<void> {
  if (!existsSync(FNN)) throw new Error("fnn binary missing — run `bun run setup` first");
  if (SECRET === "") throw new Error("FIBER_SECRET_KEY_PASSWORD is required (it decrypts .fnn/nodeA|B/ckb/key)");
  // 학생 기록 픽스처 음성/양성 자체 검사 — 어느 RPC보다 먼저 돈다.
  const fixtureCases: [string, Decision][] = [["20261234", "settle"], ["20261324", "cancel"], ["20000000", "cancel"]];
  for (const [studentId, expected] of fixtureCases) {
    const actual = decideOutcome(studentId);
    if (actual !== expected) throw new Error(`student-record fixture self-check failed for ${studentId}: got ${actual}, expected ${expected}`);
  }
  // 정리 상태 회귀 검사: 첫 청구서가 Paid여도 새 청구서를 시작하면 종료 상태가 지워지고, 실패 시 cancel 경로가 선택돼야 한다.
  const holdProbe: LiveHold = { hash: undefined, terminal: undefined };
  beginHold(holdProbe, "0xfirst");
  holdProbe.terminal = "Paid";
  beginHold(holdProbe, "0xsecond");
  if (holdCleanup(holdProbe) !== "cancel") throw new Error("live-hold self-check failed: a new invoice after a Paid one must be cleaned up via cancel_invoice, not skipped");
  holdProbe.terminal = "Cancelled";
  if (holdCleanup(holdProbe) !== "skip-cancelled") throw new Error("live-hold self-check failed: a Cancelled terminal state must skip cancel_invoice");
  holdProbe.terminal = "Paid";
  if (holdCleanup(holdProbe) !== "skip-paid") throw new Error("live-hold self-check failed: a Paid terminal state must skip cancel_invoice");
  // 수명주기 검사: 해제 뒤에는 다음 청구서를 추적할 수 있고, 남은 기록은 cancel 경로를 탄다.
  endHold(holdProbe);
  if (holdCleanup(holdProbe) !== "none") throw new Error("live-hold self-check failed: endHold must clear the tracker");
  beginHold(holdProbe, "0xthird");
  if (holdCleanup(holdProbe) !== "cancel") throw new Error("live-hold self-check failed: a new hold after endHold must take the cancel path");
  for (const spec of NODES) await prepareConfig(spec);
  for (const spec of NODES) {
    await assertPortFree(spec.rpcPort);
    await assertPortFree(spec.p2pPort);
  }
  const resetState = process.argv.includes("--reset-channel-state");
  const freshChannelFlag = process.argv.includes("--fresh-channel");
  if (resetState) {
    if (!freshChannelFlag) throw new Error("--reset-channel-state must be paired with --fresh-channel (it archives channel state so a new channel can be opened)");
    const fundingFile = join(ROOT, ".fnn/funding.json");
    const fundedRecord = existsSync(fundingFile);
    const channelDirs = ["nodeA", "nodeB"].map((name) => join(ROOT, ".fnn", name, "fiber")).filter((dir) => existsSync(dir));
    if (fundedRecord && !process.argv.includes("--force-reset-state")) {
      throw new Error(
        ".fnn/funding.json records an existing channel (normally a completed opening) — reset is for interrupted/missing-record state only. Pass --force-reset-state as well if you really want to archive it.",
      );
    }
    if (channelDirs.length > 0 && !process.argv.includes("--ack-funds-stranded")) {
      throw new Error(
        "WARNING: archiving existing channel databases does NOT recover any CKB still locked in them (an interrupted opening can already have locked funds before .fnn/funding.json is written). The funds stay in the archived node state (fiber.bak-*) and need that old state to close or recover. Re-run with --ack-funds-stranded (and --force-reset-state when .fnn/funding.json exists) to confirm you accept that stranded capacity.",
      );
    }
    const stamp = Date.now();
    for (const name of ["nodeA", "nodeB"]) {
      const dir = join(ROOT, ".fnn", name, "fiber");
      if (existsSync(dir)) {
        const backup = join(ROOT, ".fnn", name, `fiber.bak-${stamp}`);
        await rename(dir, backup);
        console.log("archived", dir, "→", backup);
      }
    }
    if (fundedRecord) {
      // 자금이 걸린 채널 기록은 지우지 않고 보관한다(나중에 archive된 노드 상태로 복구할 수 있도록).
      const fundingBackup = join(ROOT, ".fnn", `funding.bak-${stamp}.json`);
      await rename(fundingFile, fundingBackup);
      console.log("archived funding record", fundingFile, "→", fundingBackup);
      console.log("WARNING: CKB locked in the previous channel is not recovered by this reset — it remains in the archived node state (fiber.bak-*) and needs that old state to close or recover");
    } else {
      await rm(fundingFile, { force: true });
    }
    await rm(join(ROOT, ".fnn/identity.json"), { force: true });
    console.log("channel state reset — new node identity, wallet keys in ckb/ kept");
  }

  const a = new FiberRpc("http://127.0.0.1:8227", "parent");
  const b = new FiberRpc("http://127.0.0.1:8237", "registrar");
  const fundingPath = join(ROOT, ".fnn/funding.json");
  const pendingPaymentPath = join(ROOT, ".fnn/pending-payment.json");
  if (existsSync(pendingPaymentPath)) {
    let detail = "(unreadable file)";
    try {
      const pending = JSON.parse(await readFile(pendingPaymentPath, "utf8")) as { paymentHash?: string; channelId?: string; studentId?: string };
      detail = JSON.stringify(pending);
    } catch {
      // 읽을 수 없어도 아래에서 중단한다.
    }
    throw new Error(`.fnn/pending-payment.json holds an unresolved payment record from a previous run: ${detail} — if get_invoice shows Open or Received, cancel it with cancel_invoice (payment_hash above); otherwise confirm Cancelled/Expired and offered TLC back to baseline, then delete the file before running again`);
  }
  const clearPendingRecord = async (hash: string): Promise<void> => {
    try {
      const parsed = JSON.parse(await readFile(pendingPaymentPath, "utf8")) as { paymentHash?: string };
      if (parsed.paymentHash === hash) await rm(pendingPaymentPath, { force: true });
    } catch {
      // 파일이 없거나 읽을 수 없으면 그대로 둔다.
    }
  };
  const previous = await readFunding(fundingPath);

  const procs: Subprocess[] = [];
  const liveHold: LiveHold = { hash: undefined, terminal: undefined };
  let liveChannelId: string | undefined;
  const stopAll = async () => {
    for (const proc of procs) {
      proc.kill();
      await proc.exited;
    }
  };

  try {
    let procA: Subprocess | undefined;
    let procB: Subprocess | undefined;
    for (const spec of NODES.slice().reverse()) {
      const proc = await startNode(spec);
      if (spec.dir === "nodeA") procA = proc;
      else procB = proc;
      procs.push(proc);
    }
    if (procA === undefined || procB === undefined) throw new Error("failed to spawn both nodes");
    await waitRpc(a, procA);
    await waitRpc(b, procB);
    const identityPath = join(ROOT, ".fnn/identity.json");
    const infoA = await a.call<NodeInfo>("node_info", []);
    const infoB = await b.call<NodeInfo>("node_info", []);
    await assertIdentity(identityPath, "parent", infoA.pubkey);
    await assertIdentity(identityPath, "registrar", infoB.pubkey);
    console.log("parent node", infoA.pubkey);
    console.log("registrar node", infoB.pubkey);

    const parentArgs = infoA.default_funding_lock_script?.args;
    const registrarArgs = infoB.default_funding_lock_script?.args;
    const balance = await ckbBalance(parentArgs, "parent");
    const registrarBalance = await ckbBalance(registrarArgs, "registrar");
    console.log(
      "parent wallet",
      Number(balance / SHANNON),
      "CKB · registrar wallet",
      Number(registrarBalance / SHANNON),
      "CKB",
    );

    if (process.argv.includes("--fund")) {
      console.log("parent address   ", addressOf(parentArgs));
      console.log("registrar address", addressOf(registrarArgs));
      console.log(
        `fund BOTH addresses from https://faucet.nervos.org/ (10,000 CKB each is plenty). Required: parent ≥ ${Number(PARENT_RESERVE_CKB)} CKB (500 CKB channel + fee/reserve), registrar ≥ ${Number(REGISTRAR_RESERVE_CKB)} CKB (100 CKB channel contribution + fee). Waiting for both balances…`,
      );
      const until = Date.now() + 15 * 60_000;
      for (;;) {
        const currentParent = await ckbBalance(parentArgs, "parent");
        const currentRegistrar = await ckbBalance(registrarArgs, "registrar");
        console.log(now(), "parent balance", Number(currentParent / SHANNON), "CKB · registrar balance", Number(currentRegistrar / SHANNON), "CKB");
        if (currentParent >= PARENT_RESERVE_CKB * SHANNON && currentRegistrar >= REGISTRAR_RESERVE_CKB * SHANNON) {
          console.log("both wallets funded — run `bun run scenario` to open the channel and record the run");
          return;
        }
        if (Date.now() > until) {
          throw new Error(
            `funding not complete within 15 minutes: parent needs ≥ ${Number(PARENT_RESERVE_CKB)} CKB (has ${Number(currentParent / SHANNON)}), registrar needs ≥ ${Number(REGISTRAR_RESERVE_CKB)} CKB (has ${Number(currentRegistrar / SHANNON)})`,
          );
        }
        await sleep(15_000);
      }
    }

    // 피어 연결: 재시작한 노드는 스스로 다시 붙지 않으므로 매번 연결한다.
    const peerId = await peerIdFromLog(join(ROOT, ".fnn/nodeB/node.log"));
    await a.call("connect_peer", [{ address: `/ip4/127.0.0.1/tcp/8238/p2p/${peerId}`, save: true }]);
    await sleep(1500);

    const fresh = process.argv.includes("--fresh-channel");
    const payerAllChannels = (await a.call<{ channels: ChannelView[] }>("list_channels", [{}])).channels;
    const registrarAllChannels = (await b.call<{ channels: ChannelView[] }>("list_channels", [{}])).channels;
    const describe = (node: string, list: ChannelView[]) =>
      `${node}: ${list.map((item) => `${item.channel_id.slice(0, 10)}… ${item.state.state_name}`).join(", ")}`;
    const unfinishedPayer = payerAllChannels.filter((item) => item.state.state_name !== "ChannelReady");
    const unfinishedRegistrar = registrarAllChannels.filter((item) => item.state.state_name !== "ChannelReady");
    if (unfinishedPayer.length > 0 || unfinishedRegistrar.length > 0) {
      throw new Error(
        `unfinished channel(s) from an interrupted attempt — ${describe("parent", unfinishedPayer)}; ${describe("registrar", unfinishedRegistrar)}. Wait for completion, or run \`bun run scenario --reset-channel-state --fresh-channel\` to archive both node channel databases (fiber.bak-*) and open a new channel from the same wallet keys (if .fnn/funding.json records a channel, add --force-reset-state --ack-funds-stranded; archived channel funds are not recovered).`,
      );
    }
    const readyChannels = payerAllChannels.filter(
      (item) => item.pubkey === infoB.pubkey && item.state.state_name === "ChannelReady",
    );
    const registrarReady = registrarAllChannels.filter(
      (item) => item.pubkey === infoA.pubkey && item.state.state_name === "ChannelReady",
    );
    if (fresh && (payerAllChannels.length > 0 || registrarAllChannels.length > 0)) {
      throw new Error(
        `--fresh-channel needs nodes with no channels (parent has ${payerAllChannels.length}, registrar has ${registrarAllChannels.length}). Run without it to reuse the existing channel, or add --reset-channel-state to archive the channel databases first (with --force-reset-state --ack-funds-stranded if .fnn/funding.json records a channel).`,
      );
    }
    const reuse = !fresh && readyChannels.length > 0;
    if (!fresh && !reuse && (payerAllChannels.length > 0 || registrarAllChannels.length > 0)) {
      throw new Error(
        `channel(s) exist but none is a ready channel with the registrar peer (${describe("parent", payerAllChannels)}; ${describe("registrar", registrarAllChannels)}) — run --reset-channel-state --fresh-channel to start from archived channel databases (with --force-reset-state --ack-funds-stranded if .fnn/funding.json records a channel).`,
      );
    }
    if (reuse) {
      const p = readyChannels[0];
      const r = registrarReady[0];
      if (readyChannels.length !== 1 || registrarReady.length !== 1 || p === undefined || r === undefined ||
          r.channel_id !== p.channel_id || r.channel_outpoint !== p.channel_outpoint) {
        throw new Error(
          `bilateral channel check failed: ready channel(s) parent=[${readyChannels.map((item) => `${item.channel_id.slice(0, 10)}…`).join(", ")}] registrar=[${registrarReady.map((item) => `${item.channel_id.slice(0, 10)}…`).join(", ")}]; both peers must have exactly one ChannelReady channel with the same channel ID and outpoint`,
        );
      }
      const parentHeld = BigInt(p.offered_tlc_balance);
      const registrarHeld = BigInt(r.offered_tlc_balance);
      if (parentHeld !== 0n || registrarHeld !== 0n) {
        throw new Error(
          `channel ${p.channel_id.slice(0, 10)}… already has unresolved offered TLC (parent ${parentHeld.toString()} shannons, registrar ${registrarHeld.toString()} shannons) from an earlier hold that was neither settled nor cancelled. Cancel that invoice with cancel_invoice (payment_hash from the earlier run) or wait for its 3,600 s expiry before reusing this channel; to open a fresh channel instead run --reset-channel-state --fresh-channel --force-reset-state --ack-funds-stranded (CKB locked in the old channel is not recovered).`,
        );
      }
    }
    if (!reuse) {
      if (balance < PARENT_RESERVE_CKB * SHANNON) {
        throw new Error(
          `parent wallet holds ${Number(balance / SHANNON)} CKB; opening a 500 CKB channel needs about ${Number(PARENT_RESERVE_CKB)} CKB. Run \`bun run scenario --fund\` and fund both printed addresses first.`,
        );
      }
      if (registrarBalance < REGISTRAR_RESERVE_CKB * SHANNON) {
        throw new Error(
          `registrar wallet holds ${Number(registrarBalance / SHANNON)} CKB; accepting a 500 CKB channel needs about ${Number(REGISTRAR_RESERVE_CKB)} CKB (100 CKB contribution + fee). Run \`bun run scenario --fund\` and fund both printed addresses first.`,
        );
      }
    }

    let channelStates: { state: string; atMs: number }[] = [];
    let channel: ChannelView;
    let openedNow = false;
    let fundingOpenedAt: string;
    let fundingReadyAt: string;
    if (reuse) {
      channel = readyChannels[0] as ChannelView;
      if (previous === undefined || previous.channelId !== channel.channel_id || previous.outpoint !== channel.channel_outpoint) {
        throw new Error(
          `a ChannelReady channel ${channel.channel_id.slice(0, 10)}… exists on both nodes but .fnn/funding.json has no matching opening record (an opening was interrupted before the record was written) — run \`bun run scenario --reset-channel-state --fresh-channel --force-reset-state --ack-funds-stranded\` to archive the channel databases and record a new opening`,
        );
      }
      channelStates = previous.states;
      fundingOpenedAt = previous.openedAt;
      fundingReadyAt = previous.readyAt;
      console.log("reusing ready channel", channel.channel_id);
    } else {
      const known = (await channelSnapshot(a, infoB.pubkey)).map((item) => item.channel_id);
      const openStartedMs = Date.now();
      const openStartedIso = now();
      await a.call("open_channel", [{ pubkey: infoB.pubkey, funding_amount: hex(FUNDING_CKB * SHANNON), public: false }]);
      const opened = await waitChannelReady(a, infoB.pubkey, 240_000, known, openStartedMs);
      channel = opened.channel;
      channelStates = opened.states;
      openedNow = true;
      // 개통도 재사용과 같이 양쪽 노드가 같은 채널 ID·outpoint로 ChannelReady인지 확인한 뒤 기록한다.
      await waitRegistrarChannelReady(b, infoA.pubkey, channel.channel_id, channel.channel_outpoint, 180_000);
      fundingOpenedAt = openStartedIso;
      fundingReadyAt = now();
      console.log("channel ready in", Date.now() - openStartedMs, "ms");
    }

    const channelId = channel.channel_id;
    liveChannelId = channelId;
    const fundingOutpoint = channel.channel_outpoint;
    let fundingConfirmMs: number;
    if (openedNow) {
      fundingConfirmMs = channelStates.at(-1)?.atMs ?? Date.now() - Date.parse(fundingOpenedAt);
      const record: Funding = {
        channelId,
        outpoint: fundingOutpoint,
        confirmMs: fundingConfirmMs,
        openedAt: fundingOpenedAt,
        readyAt: fundingReadyAt,
        states: channelStates,
      };
      await writeFile(fundingPath, JSON.stringify(record, null, 2));
    } else {
      if (previous === undefined || previous.channelId !== channelId || previous.outpoint !== fundingOutpoint) {
        throw new Error(
          `reusing channel ${channelId.slice(0, 10)}… but .fnn/funding.json has no matching funding record and outpoint — run \`bun run scenario --reset-channel-state --fresh-channel --force-reset-state --ack-funds-stranded\` to archive the channel databases and record a new opening`,
        );
      }
      fundingConfirmMs = previous.confirmMs;
    }

    type Scenario = {
      studentId: string;
      matched: boolean;
      hash: string;
      invoiceAddress: string;
      invoiceIssuedAt: string;
      invoiceDeadlineIso: string;
      arrivedIso: string;
      lockMs: number;
      outcome: "Paid" | "Cancelled";
      outcomeMs: number;
      offeredTlcBefore: string;
      offeredTlcHeld: string;
      offeredTlcAfter: string;
      payerLocalBefore: string;
      payerLocalAfter: string;
      registrarLocalBefore: string;
      registrarLocalAfter: string;
    };
    type ChannelSnap = {
      node: "parent" | "registrar";
      phase: "before" | "held" | "after";
      studentId: string;
      channelId: string;
      state: string;
      localBalance: string;
      remoteBalance: string;
      offeredTlcBalance: string;
    };
    const channelSnapshots: ChannelSnap[] = [];
    const snap = (node: ChannelSnap["node"], phase: ChannelSnap["phase"], studentId: string, item: ChannelView): ChannelSnap => ({
      node,
      phase,
      studentId,
      channelId: item.channel_id,
      state: item.state.state_name,
      localBalance: BigInt(item.local_balance).toString(),
      remoteBalance: BigInt(item.remote_balance).toString(),
      offeredTlcBalance: BigInt(item.offered_tlc_balance).toString(),
    });
    const scenarios: Scenario[] = [];
    const plans: { studentId: string }[] = [{ studentId: "20261234" }, { studentId: "20261324" }];
    const t0 = Date.now();
    let offeredBeforeCancel = 0n;
    let offeredBeforeRegCancel = 0n;
    let payerLocalBeforeCancel = 0n;
    let registrarLocalBeforeCancel = 0n;
    let cancelStartedAt = 0;
    let cancelledAtMs: number | null = null;
    let firstInvoiceIssuedAt = 0;
    for (const plan of plans) {
      const outcome = decideOutcome(plan.studentId); // 청구서 발행 전에 학생 기록 대조로 결과를 정한다(채널 준비 RPC 이후)
      const matched = outcome === "settle";
      const preimage = toHex(random32());
      const hash = sha256Hex(Buffer.from(preimage.slice(2), "hex"));
      const invoice = await b.call<InvoiceView>("new_invoice", [
        {
          amount: hex(INVOICE_CKB * SHANNON),
          currency: "Fibt",
          description: `Tuition ${plan.studentId} ${TERM}`,
          payment_hash: hash,
          hash_algorithm: "sha256",
          expiry: hex(BigInt(CONFIRM_WINDOW_SEC)),
          final_expiry_delta: "0xdbba00",
        },
      ]);
      const invoiceIssuedAtMs = Date.now();
      if (firstInvoiceIssuedAt === 0) firstInvoiceIssuedAt = invoiceIssuedAtMs;
      const invoiceAddress = invoice.invoice_address ?? "";
      if (invoiceAddress === "") throw new Error("new_invoice returned no invoice_address");
      // 결제 전 송금자 노드의 모든 채널 offered TLC 기준값을 남긴다. 결제가 이 채널에만 정확히 걸렸는지 전체 채널로 확인한다.
      const payerChannelsBefore = (await a.call<{ channels: ChannelView[] }>("list_channels", [{}])).channels;
      const baselines = new Map(payerChannelsBefore.map((item) => [item.channel_id, BigInt(item.offered_tlc_balance)]));
      const before = payerChannelsBefore.find((item) => item.channel_id === channelId);
      if (before === undefined) throw new Error(`channel ${channelId.slice(0, 10)}… missing before payment`);
      const regBefore = (await channelSnapshot(b, infoA.pubkey)).find((item) => item.channel_id === channelId);
      if (regBefore === undefined) throw new Error(`channel ${channelId.slice(0, 10)}… missing on the registrar node before payment`);
      const payerLocalBefore = BigInt(before.local_balance);
      const baselineThis = BigInt(before.offered_tlc_balance);
      const regLocalBefore = BigInt(regBefore.local_balance);
      const regOfferedBefore = BigInt(regBefore.offered_tlc_balance);
      if (baselineThis !== 0n || regOfferedBefore !== 0n) {
        throw new Error(`channel ${channelId.slice(0, 10)}… has unresolved offered TLC before payment ${plan.studentId} (parent ${baselineThis.toString()}, registrar ${regOfferedBefore.toString()}) — an earlier hold was not resolved; cancel it or wait for expiry before re-running`);
      }
      channelSnapshots.push(snap("parent", "before", plan.studentId, before), snap("registrar", "before", plan.studentId, regBefore));
      if (outcome === "cancel") {
        payerLocalBeforeCancel = payerLocalBefore;
        offeredBeforeCancel = baselineThis;
        registrarLocalBeforeCancel = regLocalBefore;
        offeredBeforeRegCancel = regOfferedBefore;
      }
      beginHold(liveHold, hash); // 송금 전에 먼저 적는다 — send_payment 응답이 유실되어도 정리 단계가 이 해시를 안다.
      // 프로세스가 강제 종료되어도 해시를 찾을 수 있도록 발급 직후 파일로 남긴다(검증 끝나면 지운다).
      await writeFile(pendingPaymentPath, JSON.stringify({ paymentHash: hash, channelId, studentId: plan.studentId, issuedAt: new Date(invoiceIssuedAtMs).toISOString() }, null, 2));
      const sendStarted = Date.now();
      await a.call("send_payment", [{ invoice: invoiceAddress }]);
      await waitInvoiceStatus(b, hash, "Received", 30_000);
      const lockMs = Date.now() - sendStarted; // send_payment 호출 직전 → Received 관측까지
      const arrivedIso = now();
      const afterSend = (await a.call<{ channels: ChannelView[] }>("list_channels", [{}])).channels;
      const thisChannel = afterSend.find((item) => item.channel_id === channelId);
      if (thisChannel === undefined) throw new Error(`channel ${channelId.slice(0, 10)}… missing after payment`);
      const regHeld = (await channelSnapshot(b, infoA.pubkey)).find((item) => item.channel_id === channelId);
      if (regHeld === undefined) throw new Error(`channel ${channelId.slice(0, 10)}… missing on the registrar node after payment`);
      channelSnapshots.push(snap("parent", "held", plan.studentId, thisChannel), snap("registrar", "held", plan.studentId, regHeld));
      const heldDelta = BigInt(thisChannel.offered_tlc_balance) - baselineThis;
      const otherChanged = afterSend.filter(
        (item) => item.channel_id !== channelId && BigInt(item.offered_tlc_balance) !== (baselines.get(item.channel_id) ?? 0n),
      );
      const unseenChannel = afterSend.find((item) => !baselines.has(item.channel_id));
      if (unseenChannel !== undefined) throw new Error(`a new channel ${unseenChannel.channel_id.slice(0, 10)}… appeared during payment — attribution unclear`);
      const afterIds = new Set(afterSend.map((item) => item.channel_id));
      const disappeared = [...baselines.keys()].filter((id) => !afterIds.has(id));
      if (disappeared.length > 0) {
        throw new Error(`channel(s) present before payment disappeared during payment: ${disappeared.map((id) => id.slice(0, 10) + "…").join(", ")} — attribution unclear`);
      }
      if (heldDelta !== INVOICE_CKB * SHANNON || otherChanged.length > 0) {
        throw new Error(
          `payment for ${plan.studentId} did not add exactly ${INVOICE_CKB} CKB of offered TLC on channel ${channelId.slice(0, 10)}… (delta ${heldDelta.toString()} shannons; other channels changed: ${otherChanged.map((item) => item.channel_id.slice(0, 10) + "…").join(", ") || "none"}) — evidence would not be attributable to this channel`,
        );
      }
      const outcomeStarted = Date.now();
      if (outcome === "settle") {
        await b.call("settle_invoice", [{ payment_hash: hash, payment_preimage: preimage }]);
        await waitInvoiceStatus(b, hash, "Paid", 20_000);
        liveHold.terminal = "Paid";
      } else {
        cancelStartedAt = Date.now();
        await b.call("cancel_invoice", [{ payment_hash: hash }]);
        await waitInvoiceStatus(b, hash, "Cancelled", 20_000);
        liveHold.terminal = "Cancelled";
      }
      // 계약 결과 관측(Paid/Cancelled)까지만 잰다. 채널 TLC 해소 확인은 이 뒤에 따로 한다.
      const outcomeMs = Date.now() - outcomeStarted;
      console.log(plan.studentId, outcome, "lock", lockMs, "ms", "outcome", outcomeMs, "ms");
      const scenario: Scenario = {
        studentId: plan.studentId,
        matched,
        hash,
        invoiceAddress,
        invoiceIssuedAt: new Date(invoiceIssuedAtMs).toISOString(),
        invoiceDeadlineIso: new Date(invoiceIssuedAtMs + CONFIRM_WINDOW_SEC * 1000).toISOString(),
        arrivedIso,
        lockMs,
        outcome: outcome === "settle" ? "Paid" : "Cancelled",
        outcomeMs,
        offeredTlcBefore: baselineThis.toString(),
        offeredTlcHeld: BigInt(thisChannel.offered_tlc_balance).toString(),
        offeredTlcAfter: "",
        payerLocalBefore: payerLocalBefore.toString(),
        payerLocalAfter: "",
        registrarLocalBefore: regLocalBefore.toString(),
        registrarLocalAfter: "",
      };
      scenarios.push(scenario);
      if (outcome === "settle") {
        // 정산 뒤 held TLC가 결제 전 기준값으로 정확히 돌아오고, 송금자 잔액이 정확히 1 CKB 줄고 수취자 잔액이 정확히 1 CKB 늘었는지 확인한다(결과 시간에는 포함하지 않음).
        const settleClearStart = Date.now();
        for (;;) {
          const current = await payerChannel(a, channelId);
          if (BigInt(current.offered_tlc_balance) === baselineThis) {
            const afterReg = (await channelSnapshot(b, infoA.pubkey)).find((item) => item.channel_id === channelId);
            if (afterReg === undefined) throw new Error(`channel ${channelId.slice(0, 10)}… missing on the registrar node after settle`);
            const debit = payerLocalBefore - BigInt(current.local_balance);
            const credit = BigInt(afterReg.local_balance) - regLocalBefore;
            if (debit !== INVOICE_CKB * SHANNON) throw new Error(`settle debit mismatch: ${debit.toString()} shannons, expected ${(INVOICE_CKB * SHANNON).toString()}`);
            if (credit !== INVOICE_CKB * SHANNON) throw new Error(`settle credit mismatch: registrar gained ${credit.toString()} shannons, expected ${(INVOICE_CKB * SHANNON).toString()}`);
            if (BigInt(afterReg.offered_tlc_balance) !== regOfferedBefore) throw new Error("registrar offered TLC did not return to baseline after settle");
            scenario.offeredTlcAfter = BigInt(current.offered_tlc_balance).toString();
            scenario.payerLocalAfter = BigInt(current.local_balance).toString();
            scenario.registrarLocalAfter = BigInt(afterReg.local_balance).toString();
            channelSnapshots.push(snap("parent", "after", plan.studentId, current), snap("registrar", "after", plan.studentId, afterReg));
            break;
          }
          if (Date.now() - settleClearStart > 10_000) throw new Error("held TLC did not return to its baseline after settle_invoice");
          await sleep(700);
        }
        // 정산 검증까지 끝났다 — 이 청구서의 추적과 대기 기록을 해제해 다음 청구서를 추적할 수 있게 한다.
        endHold(liveHold);
        await rm(pendingPaymentPath, { force: true });
      }
    }

    // 취소가 기록 대상 채널에 반영되어 미결 TLC가 사라지는지 확인한다(전액 반환 증거).
    // 측정 구간: cancel_invoice 호출 직전 → offered TLC가 결제 전 기준값으로 돌아온 관측까지.
    // 0 ms도 즉시 해소된 유효한 값이므로 null만 실패로 본다.
    let tlcClearedMs: number | null = null;
    const tlcStart = cancelStartedAt > 0 ? cancelStartedAt : Date.now();
    for (;;) {
      const current = await payerChannel(a, channelId);
      if (BigInt(current.offered_tlc_balance) === offeredBeforeCancel) {
        tlcClearedMs = Date.now() - tlcStart;
        cancelledAtMs = Date.now() - t0;
        break;
      }
      if (Date.now() - tlcStart > 25_000) break;
      await sleep(700);
    }
    if (tlcClearedMs === null || cancelledAtMs === null) throw new Error("held TLC did not clear after cancel_invoice — refund path unverified");

    // 취소한 금액이 같은 채널의 송금자 잔액으로 정확히 돌아왔는지 대조한다(허용 오차 없음).
    const afterCancel = await payerChannel(a, channelId);
    const afterCancelReg = (await channelSnapshot(b, infoA.pubkey)).find((item) => item.channel_id === channelId);
    if (afterCancelReg === undefined) throw new Error(`channel ${channelId.slice(0, 10)}… missing on the registrar node after cancel`);
    const cancelScenario = scenarios.find((item) => item.outcome === "Cancelled");
    if (cancelScenario === undefined) throw new Error("cancel scenario missing");
    cancelScenario.offeredTlcAfter = BigInt(afterCancel.offered_tlc_balance).toString();
    cancelScenario.payerLocalAfter = BigInt(afterCancel.local_balance).toString();
    cancelScenario.registrarLocalAfter = BigInt(afterCancelReg.local_balance).toString();
    channelSnapshots.push(snap("parent", "after", cancelScenario.studentId, afterCancel), snap("registrar", "after", cancelScenario.studentId, afterCancelReg));
    if (BigInt(cancelScenario.offeredTlcAfter) !== offeredBeforeCancel) {
      throw new Error(`cancel TLC did not return to baseline: ${cancelScenario.offeredTlcAfter} vs ${offeredBeforeCancel.toString()}`);
    }
    if (BigInt(afterCancelReg.offered_tlc_balance) !== offeredBeforeRegCancel) {
      throw new Error("registrar offered TLC did not return to baseline after cancel");
    }
    const refundShortfall = payerLocalBeforeCancel - BigInt(afterCancel.local_balance);
    if (refundShortfall !== 0n) {
      throw new Error(`refund not returned exactly to the payer on channel ${channelId.slice(0, 10)}…: shortfall ${refundShortfall.toString()} shannons`);
    }
    if (BigInt(afterCancelReg.local_balance) !== registrarLocalBeforeCancel) {
      throw new Error(`registrar balance changed on cancelled payment: ${afterCancelReg.local_balance} vs ${registrarLocalBeforeCancel.toString()}`);
    }
    // 결과 관측·TLC·잔액 검증이 모두 끝났으므로 정리 추적을 해제한다.
    endHold(liveHold);
    await rm(pendingPaymentPath, { force: true });

    const finalView = await payerChannel(a, channelId);

    const elapsed = (iso: string) => Date.parse(iso) - t0;
    const match = scenarios[0];
    const mismatch = scenarios[1];
    const deadlineMs = (firstInvoiceIssuedAt > 0 ? firstInvoiceIssuedAt : Date.now()) + CONFIRM_WINDOW_SEC * 1000;
    const trace = {
      sample: false,
      nowIso: new Date().toISOString(),
      deadlineIso: new Date(deadlineMs).toISOString(),
      deadlineLabel:
        new Date(deadlineMs).toLocaleString("en-GB", {
          timeZone: "Asia/Seoul",
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }) + " KST",
      university: "Seorae University (서라대학교)", // UI 픽스처(실존 대학 아님)
      term: TERM, // UI·청구서 픽스처
      parentPubkey: infoA.pubkey,
      registrarPubkey: infoB.pubkey,
      channelId,
      fundingOutpoint,
      fundingConfirmMs,
      fundingOpenedAt,
      fundingReadyAt,
      payments: scenarios.map((item) => ({
        studentId: item.studentId,
        studentIdMatch: item.matched,
        amountKrw: 4_860_000, // 화면 표시용 고정 환율(목업) — 1 CKB 청구서를 원화로 보여 준다
        paymentHash: item.hash,
        arrivedIso: item.arrivedIso,
      })),
      // steps: 실제 도착 시각에서 계산한 경과 시간(ms). UI는 이 값만 표시한다.
      steps: [
        { phase: "posting" as const, atMs: 0 },
        { phase: "locked" as const, atMs: match === undefined ? 0 : elapsed(match.arrivedIso) },
        { phase: "waiting" as const, atMs: match === undefined ? 0 : elapsed(match.arrivedIso) + (match.outcomeMs ?? 0) },
        { phase: "paid" as const, atMs: match === undefined ? 0 : elapsed(match.arrivedIso) + match.outcomeMs },
        {
          phase: "cancelled" as const,
          atMs: mismatch === undefined ? 0 : cancelledAtMs ?? 0,
        },
      ],
      rpc: rpcLog,
      evidence: {
        channelStates,
        finalLocalBalance: BigInt(finalView.local_balance).toString(),
        finalRemoteBalance: BigInt(finalView.remote_balance).toString(),
        offeredTlcClearedMs: tlcClearedMs,
        refundShortfallShannons: refundShortfall.toString(),
        invoiceAmountShannons: hex(INVOICE_CKB * SHANNON),
        fundingCkb: Number(FUNDING_CKB),
        invoiceExpirySec: CONFIRM_WINDOW_SEC,
        invoiceIssuedAt: new Date(firstInvoiceIssuedAt).toISOString(),
        startBalancesCkb: { parent: Number(balance / SHANNON), registrar: Number(registrarBalance / SHANNON) },
        peerId,
        scenarios,
        channelSnapshots,
        studentRecordFixture: { records: [...STUDENT_RECORDS.keys()], note: "test fixture — not real student data" },
      },
    };
    const json = JSON.stringify(trace, null, 2);
    await writeFile(join(ROOT, "trace.json"), json + "\n");
    await writeFile(
      join(ROOT, "web/src/trace.ts"),
      `// 자동 생성: scripts/scenario.ts (실제 테스트넷 실행 결과)\nimport type { Trace } from "./types";\n\nexport const TRACE = ${json} as const satisfies Trace;\n`,
    );
    console.log("trace written", "trace.json");
    console.log("lock", match?.lockMs, "ms · settle", match?.outcomeMs, "ms · cancel→TLC cleared", tlcClearedMs, "ms");
  } catch (error) {
    const cleanupAction = holdCleanup(liveHold);
    const hash = liveHold.hash;
    if (hash !== undefined && cleanupAction === "skip-paid") {
      console.log("cleanup: invoice", hash, "was already Paid before this later failure — no cancel attempted; pending record kept at .fnn/pending-payment.json — check list_channels and remove the file after the later verification failure is resolved");
    } else if (hash !== undefined && cleanupAction === "skip-cancelled") {
      console.log("cleanup: invoice", hash, "was already Cancelled before this later failure — no cancel attempted; confirm offered TLC is back to baseline (list_channels) and remove .fnn/pending-payment.json before reusing this channel");
    } else if (hash !== undefined && cleanupAction === "cancel") {
      try {
        await b.call("cancel_invoice", [{ payment_hash: hash }]);
        await waitInvoiceStatus(b, hash, "Cancelled", 20_000);
        // 취소 호출 성공만으로 반환됐다고 말하지 않고, 양쪽 채널의 offered TLC가 0으로 돌아오는지 확인한다.
        let cleared = false;
        let parentTlc = "unknown";
        let registrarTlc = "unknown";
        const until = Date.now() + 15_000;
        while (Date.now() < until && liveChannelId !== undefined) {
          const parentView = (await a.call<{ channels: ChannelView[] }>("list_channels", [{}])).channels.find((item) => item.channel_id === liveChannelId);
          const registrarView = (await b.call<{ channels: ChannelView[] }>("list_channels", [{}])).channels.find((item) => item.channel_id === liveChannelId);
          parentTlc = parentView?.offered_tlc_balance ?? "missing";
          registrarTlc = registrarView?.offered_tlc_balance ?? "missing";
          if (parentTlc !== "missing" && registrarTlc !== "missing" && BigInt(parentTlc) === 0n && BigInt(registrarTlc) === 0n) {
            cleared = true;
            break;
          }
          await sleep(700);
        }
        if (cleared) {
          console.log("cleanup: cancelled held invoice", hash, "after failure — offered TLC verified back to 0 on both peers");
          await clearPendingRecord(hash);
        } else {
          console.log("cleanup: cancel_invoice reported Cancelled for", hash, "but offered TLC was not verified back to 0 within 15 s (parent", parentTlc, ", registrar", registrarTlc, ") — check list_channels before reusing this channel; pending record kept at .fnn/pending-payment.json");
        }
      } catch (cleanupError) {
        let status = "unknown";
        try {
          const invoice = await b.call<InvoiceView>("get_invoice", [{ payment_hash: hash }]);
          status = invoice.status;
        } catch {
          // 상태 조회도 실패하면 unknown 그대로 안내한다.
        }
        console.log(
          "cleanup FAILED for invoice",
          hash,
          "(get_invoice status:",
          status + ") — pending record kept at .fnn/pending-payment.json. If Open or Received, cancel it with cancel_invoice (payment_hash above); if Paid it is already settled; if Cancelled or Expired the invoice is closed but confirm offered TLC is back to baseline with list_channels before reusing this channel; otherwise wait for its expiry before reusing:",
          String(cleanupError),
        );
      }
    }
    throw error;
  } finally {
    await stopAll();
  }
}

async function peerIdFromLog(path: string): Promise<string> {
  const until = Date.now() + 30_000;
  while (Date.now() < until) {
    if (existsSync(path)) {
      const text = await readFile(path, "utf8");
      const matches = [...text.matchAll(/\/ip4\/127\.0\.0\.1\/tcp\/8238\/p2p\/([A-Za-z0-9]+)/gu)];
      const last = matches.at(-1)?.[1];
      if (last !== undefined) return last;
    }
    await sleep(500);
  }
  throw new Error("peer id not found in nodeB log");
}

await main();
