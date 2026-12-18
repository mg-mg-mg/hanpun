// fnn 바이너리와 테스트넷 설정을 준비한다. 실행: bun run setup
import { existsSync } from "node:fs";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

const VERSION = "v0.11.0-rc2";
const ROOT = new URL("../", import.meta.url).pathname;
const DIR = join(ROOT, ".fnn");

function target(): string {
  const arch = process.arch === "arm64" ? "aarch64" : "x86_64";
  const os = process.platform === "darwin" ? "darwin" : "linux";
  return `fnn_${VERSION}-${arch}-${os}-portable.tar.gz`;
}

async function main(): Promise<void> {
  await mkdir(DIR, { recursive: true });
  const binary = join(DIR, "fnn");
  const config = join(DIR, "config/testnet/config.yml");
  if (existsSync(binary) && existsSync(config)) {
    console.log("fnn already present:", binary);
    return;
  }
  const asset = target();
  const url = `https://github.com/nervosnetwork/fiber/releases/download/${VERSION}/${asset}`;
  console.log("downloading", url);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`download failed: ${response.status}`);
  const archive = join(DIR, asset);
  await writeFile(archive, new Uint8Array(await response.arrayBuffer()));
  const tar = Bun.spawnSync({ cmd: ["tar", "xzf", archive, "-C", DIR] });
  if (tar.exitCode !== 0) throw new Error("extract failed: " + tar.stderr.toString());
  await rm(archive, { force: true });
  await rename(join(DIR, "fnn"), binary);
  await rm(join(DIR, "fnn-cli"), { force: true });
  console.log("ready:", binary);
}

await main();
