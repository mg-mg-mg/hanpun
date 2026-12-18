// fnn 바이너리와 테스트넷 설정을 준비한다. 실행: bun run setup
import { existsSync } from "node:fs";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

const VERSION = "v0.11.0-rc2";
// 추출된 fnn 바이너리의 sha256 (x86_64-linux portable release v0.11.0-rc2).
const FNN_SHA256: Record<string, string> = {
  "x86_64-linux": "1e2258c2738b496866e1978adec6b2acec46f7dda48e94c160a27a53e60f47fb",
};
// 배포본에 들어 있는 testnet 설정 파일의 sha256 (x86_64-linux portable release v0.11.0-rc2).
const FNN_CONFIG_SHA256: Record<string, string> = {
  "x86_64-linux": "900c814da59fd7b8a8966453297ef9f33cc4f75dc8b3ff56065b5a59a9a27cdc",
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

async function verifyHash(path: string, key: string): Promise<boolean> {
  const expected = FNN_SHA256[key];
  if (expected === undefined) return false;
  const actual = await sha256File(path);
  if (actual !== expected) {
    await rm(path, { force: true });
    throw new Error(`sha256 mismatch for fnn: got ${actual}, expected ${expected}`);
  }
  console.log("fnn extracted-binary sha256 ok (pinned)");
  return true;
}

/** Verify a downloaded archive against the GitHub release asset digest; returns false if the API has no digest. */
async function verifyArchiveDigest(path: string, asset: string): Promise<boolean> {
  const digest = await releaseDigest(asset);
  if (digest === undefined) return false;
  const actual = await sha256File(path);
  if (actual !== digest) {
    await rm(path, { force: true });
    throw new Error(`archive sha256 mismatch: got ${actual}, GitHub release digest is ${digest}`);
  }
  console.log("release archive sha256 ok (GitHub release asset digest)");
  return true;
}

/** No pinned digest for this platform: verify the cached binary byte-for-byte against the release archive. Fails closed. */
async function verifyCachedAgainstRelease(binary: string, asset: string): Promise<void> {
  const digest = await releaseDigest(asset);
  if (digest === undefined) {
    throw new Error(
      `cannot verify existing fnn for this platform: no pinned sha256 and no GitHub release digest available — remove ${binary} and re-run setup with network access`,
    );
  }
  const tmp = join(DIR, ".verify-tmp");
  await rm(tmp, { recursive: true, force: true });
  await mkdir(tmp, { recursive: true });
  try {
    const url = `https://github.com/nervosnetwork/fiber/releases/download/${VERSION}/${asset}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`verify download failed: ${response.status}`);
    const archive = join(tmp, asset);
    await writeFile(archive, new Uint8Array(await response.arrayBuffer()));
    const actual = await sha256File(archive);
    if (actual !== digest) throw new Error(`release archive digest mismatch during cached-binary verification: got ${actual}, expected ${digest}`);
    const tar = Bun.spawnSync({ cmd: ["tar", "xzf", archive, "-C", tmp] });
    if (tar.exitCode !== 0) throw new Error("verify extract failed");
    const extracted = join(tmp, "fnn");
    if (!existsSync(extracted)) throw new Error("verified archive has no fnn binary");
    if ((await sha256File(extracted)) !== (await sha256File(binary))) {
      throw new Error(`existing fnn binary does not match the verified release archive — remove ${binary} and re-run setup`);
    }
    console.log("existing fnn verified against the GitHub release archive (fail-closed)");
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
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
    const { arch, os, asset } = target();
    const pinned = await verifyHash(binary, `${arch}-${os}`);
    if (!pinned) await verifyCachedAgainstRelease(binary, asset);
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
  const archiveVerified = await verifyArchiveDigest(archive, asset);
  if (!archiveVerified && FNN_SHA256[`${arch}-${os}`] === undefined) {
    await rm(archive, { force: true });
    throw new Error(
      `cannot verify downloaded fnn for ${arch}-${os}: GitHub release digest unavailable and no pinned binary sha256 — refusing to run an unverified binary`,
    );
  }
  const extractDir = join(DIR, `.extract-${Date.now()}`);
  await mkdir(extractDir, { recursive: true });
  const tar = Bun.spawnSync({ cmd: ["tar", "xzf", archive, "-C", extractDir] });
  if (tar.exitCode !== 0) {
    await rm(extractDir, { recursive: true, force: true });
    throw new Error("extract failed: " + tar.stderr.toString());
  }
  await rm(archive, { force: true });
  const extracted = join(extractDir, "fnn");
  if (!existsSync(extracted)) {
    await rm(extractDir, { recursive: true, force: true });
    throw new Error("extract finished but fnn binary is missing");
  }
  // 발췌본을 임시 폴더에서 먼저 검증한다 — 아카이브 digest가 없으면 고정된 바이너리 sha256과 일치해야만 설치한다.
  if (!archiveVerified) {
    const extractedPinned = await verifyHash(extracted, `${arch}-${os}`);
    if (!extractedPinned) {
      await rm(extractDir, { recursive: true, force: true });
      throw new Error("could not verify downloaded fnn: archive digest unavailable and the extracted binary does not match the pinned sha256 — refusing to install it");
    }
    // 아카이브 digest가 없을 때는 함께 설치할 testnet 설정도 고정 해시로 검증한다.
    const extractedConfigFile = join(extractDir, "config/testnet/config.yml");
    const expectedConfig = FNN_CONFIG_SHA256[`${arch}-${os}`];
    if (expectedConfig === undefined || !existsSync(extractedConfigFile)) {
      await rm(extractDir, { recursive: true, force: true });
      throw new Error("archive digest unavailable and no pinned testnet config digest for this platform — refusing to install an unverified configuration");
    }
    const actualConfig = await sha256File(extractedConfigFile);
    if (actualConfig !== expectedConfig) {
      await rm(extractDir, { recursive: true, force: true });
      throw new Error(`testnet config sha256 mismatch: got ${actualConfig}, expected ${expectedConfig} — refusing to install it`);
    }
    console.log("testnet config sha256 ok (pinned)");
  }
  await rename(extracted, binary);
  // 배포본의 config 디렉터리도 함께 설치한다(테스트넷 설정은 config/testnet/config.yml에 있어야 scenario가 시작한다).
  const extractedConfig = join(extractDir, "config");
  if (existsSync(extractedConfig)) {
    await rm(join(DIR, "config"), { recursive: true, force: true });
    await rename(extractedConfig, join(DIR, "config"));
  }
  await rm(extractDir, { recursive: true, force: true });
  if (!existsSync(binary)) throw new Error("extract finished but fnn binary is missing");
  if (!existsSync(config)) throw new Error("extract finished but config/testnet/config.yml is missing from the archive");
  verifyVersion(binary);
  await rm(join(DIR, "fnn-cli"), { force: true });
  console.log("ready:", binary);
}

await main();
