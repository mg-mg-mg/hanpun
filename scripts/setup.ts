// fnn 바이너리와 테스트넷 설정을 준비한다. 실행: bun run setup
import { existsSync } from "node:fs";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

const VERSION = "v0.11.0-rc2";
// 추출된 fnn 바이너리의 sha256 (x86_64-linux portable release v0.11.0-rc2).
const FNN_SHA256: Record<string, string> = {
  "x86_64-linux": "1e2258c2738b496866e1978adec6b2acec46f7dda48e94c160a27a53e60f47fb",
};
const ROOT = new URL("../", import.meta.url).pathname;
const DIR = join(ROOT, ".fnn");

function target(): { arch: string; os: string; asset: string } {
  const arch = process.arch === "arm64" ? "aarch64" : "x86_64";
  const os = process.platform === "darwin" ? "darwin" : "linux";
  return { arch, os, asset: `fnn_${VERSION}-${arch}-${os}-portable.tar.gz` };
}

function verifyVersion(binary: string): void {
  const proc = Bun.spawnSync({ cmd: [binary, "--version"] });
  const out = (proc.stdout.toString() + proc.stderr.toString()).trim();
  if (proc.exitCode !== 0 || !out.includes(VERSION)) {
    throw new Error(`unexpected fnn version: "${out.split("\n")[0]}" (expected ${VERSION}). Remove ${binary} and re-run setup.`);
  }
  console.log("fnn version ok:", out.split("\n")[0]);
}

async function verifyHash(path: string, key: string): Promise<void> {
  const expected = FNN_SHA256[key];
  if (expected === undefined) {
    console.warn(`no pinned extracted-binary sha256 for ${key}; version check only`);
    return;
  }
  const hasher = new Bun.CryptoHasher("sha256");
  hasher.update(await Bun.file(path).arrayBuffer());
  const actual = Buffer.from(hasher.digest()).toString("hex");
  if (actual !== expected) {
    await rm(path, { force: true });
    throw new Error(`sha256 mismatch for fnn: got ${actual}, expected ${expected}`);
  }
  console.log("fnn extracted-binary sha256 ok");
}

/** GitHub release asset digest (sha256) — same for every platform, verified before extracting. */
async function releaseDigest(asset: string): Promise<string | undefined> {
  try {
    const response = await fetch(`https://api.github.com/repos/nervosnetwork/fiber/releases/tags/${VERSION}`, {
      headers: { "User-Agent": "hanpun-setup" },
    });
    if (!response.ok) return undefined;
    const data = (await response.json()) as { assets?: { name: string; digest?: string | null }[] };
    const digest = data.assets?.find((item) => item.name === asset)?.digest;
    return digest?.startsWith("sha256:") ? digest.slice(7) : undefined;
  } catch {
    return undefined;
  }
}

async function sha256File(path: string): Promise<string> {
  const hasher = new Bun.CryptoHasher("sha256");
  hasher.update(await Bun.file(path).arrayBuffer());
  return Buffer.from(hasher.digest()).toString("hex");
}

async function main(): Promise<void> {
  await mkdir(DIR, { recursive: true });
  const binary = join(DIR, "fnn");
  const config = join(DIR, "config/testnet/config.yml");
  if (existsSync(binary) && existsSync(config)) {
    const { arch, os } = target();
    await verifyHash(binary, `${arch}-${os}`);
    verifyVersion(binary);
    console.log("fnn already present:", binary);
    return;
  }
  const { arch, os, asset } = target();
  const url = `https://github.com/nervosnetwork/fiber/releases/download/${VERSION}/${asset}`;
  console.log("downloading", url);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`download failed: ${response.status}`);
  const archive = join(DIR, asset);
  await writeFile(archive, new Uint8Array(await response.arrayBuffer()));
  const digest = await releaseDigest(asset);
  if (digest !== undefined) {
    const actual = await sha256File(archive);
    if (actual !== digest) {
      await rm(archive, { force: true });
      throw new Error(`archive sha256 mismatch: got ${actual}, GitHub release digest is ${digest}`);
    }
    console.log("release archive sha256 ok (GitHub release asset digest)");
  } else {
    console.warn(`GitHub release digest unavailable for ${asset}; checking pinned extracted-binary sha256 instead`);
  }
  const tar = Bun.spawnSync({ cmd: ["tar", "xzf", archive, "-C", DIR] });
  if (tar.exitCode !== 0) throw new Error("extract failed: " + tar.stderr.toString());
  await rm(archive, { force: true });
  if (existsSync(join(DIR, "fnn")) && join(DIR, "fnn") !== binary) await rename(join(DIR, "fnn"), binary);
  if (!existsSync(binary)) throw new Error("extract finished but fnn binary is missing");
  await verifyHash(binary, `${arch}-${os}`);
  verifyVersion(binary);
  await rm(join(DIR, "fnn-cli"), { force: true });
  console.log("ready:", binary);
}

await main();
