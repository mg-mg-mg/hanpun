// 데모 영상 조립 (1920x1080): 호스팅 화면 스크린샷(docs/screenshots) + 기록된 실행 로그(docs/video/run.log) + TTS 나레이션(n1..n10.mp3).
// 필요: bun, ffmpeg, ffprobe, Liberation 폰트(/usr/share/fonts/truetype/liberation — 아래 상수에 절대 경로로 박혀 있음). 실행: bun docs/video/assemble.ts
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const ROOT = new URL("./", import.meta.url).pathname;
const FRAMES = join(ROOT, "frames2");
const SEG = join(ROOT, "seg2");
const SHOTS = join(ROOT, "..", "screenshots");
const BOLD = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf";
const REG = "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf";
const MONO = "/usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf";

async function sh(cmd: string[]): Promise<void> {
  const proc = Bun.spawn(cmd, { stdout: "pipe", stderr: "pipe" });
  const code = await proc.exited;
  if (code !== 0) throw new Error(`${cmd[0]} failed: ${await new Response(proc.stderr).text()}`);
}
function dt(textfile: string, size: number, color: string, x: string, y: number, font = BOLD): string {
  return `drawtext=fontfile=${font}:textfile=${textfile}:expansion=none:fontsize=${size}:fontcolor=${color}:x=${x}:y=${y}`;
}

async function cards(): Promise<void> {
  await mkdir(FRAMES, { recursive: true });
  await writeFile(join(FRAMES, "title.txt"), "Hanpun");
  await writeFile(join(FRAMES, "tag.txt"), "Tuition that arrives to the won");
  await writeFile(join(FRAMES, "sub.txt"), "CKB Fiber testnet · recorded 18 Dec 2026");
  await writeFile(join(FRAMES, "end1.txt"), "Hanpun · mg-mg-mg.github.io/hanpun");
  await writeFile(join(FRAMES, "end2.txt"), "Tuition that arrives to the won");
  await writeFile(join(FRAMES, "prob-head.txt"), "The problem, in the universities' own words");
  await writeFile(
    join(FRAMES, "q1.txt"),
    "Seoul National University:\n\"add 7% to the notified amount to cover exchange-rate\nmovement and sending/receiving fees\"",
  );
  await writeFile(
    join(FRAMES, "q2.txt"),
    "\"if the amount the university finally receives falls short\nof the notified amount by even 1 won, the student is\nfinally treated as unregistered\"",
  );
  await writeFile(
    join(FRAMES, "q3.txt"),
    "Kookmin: \"send 3 days before the registration deadline\"\nEwha: \"receipt confirmation can take 3 to 7 days\"",
  );
  await writeFile(
    join(FRAMES, "qsrc.txt"),
    "Sources: SNU 2026-2 registration guide · Kookmin 2026 Spring notice · Ewha 2026 Spring notice (links in README §The problem)",
  );
  await sh([
    "ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "color=c=0x0f5c56:s=1920x1080",
    "-vf", [
      dt(join(FRAMES, "title.txt"), 170, "white", "(w-text_w)/2", 330),
      dt(join(FRAMES, "tag.txt"), 60, "0xd8ece8", "(w-text_w)/2", 560, REG),
      dt(join(FRAMES, "sub.txt"), 38, "0x9fc4bf", "(w-text_w)/2", 660, REG),
    ].join(","), "-frames:v", "1", join(FRAMES, "title.png"),
  ]);
  await sh([
    "ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "color=c=0xf6f9f8:s=1920x1080",
    "-vf", [
      dt(join(FRAMES, "prob-head.txt"), 60, "0x162c2b", "100", 96),
      dt(join(FRAMES, "q1.txt"), 42, "0x0f5c56", "100", 240, REG),
      dt(join(FRAMES, "q2.txt"), 42, "0x0f5c56", "100", 470, REG),
      dt(join(FRAMES, "q3.txt"), 40, "0x596e70", "100", 730, REG),
      dt(join(FRAMES, "qsrc.txt"), 26, "0x596e70", "100", 1000, REG),
    ].join(","), "-frames:v", "1", join(FRAMES, "problem.png"),
  ]);
  const rawLog = await readFile(join(ROOT, "run.log"), "utf8");
  // 긴 경로 줄이 프레임 밖으로 잘리지 않도록 92자에서 줄바꿈한다(로그 내용은 그대로, 공백 위치 우선).
  const wrapLog = (text: string, width = 92): string =>
    text.trimEnd().split("\n").flatMap((line) => {
      const out: string[] = [];
      let rest = line;
      while (rest.length > width) {
        const space = rest.lastIndexOf(" ", width);
        const cut = space > width * 0.5 ? space : width;
        out.push(rest.slice(0, cut));
        rest = rest.slice(cut).replace(/^ /, "");
      }
      out.push(rest);
      return out;
    }).join("\n") + "\n";
  await writeFile(join(FRAMES, "term-head.txt"), "Recorded run — bun run scenario · 18 Dec 2026, 14:18–14:19 KST (docs/video/run.log)");
  await writeFile(join(FRAMES, "term.txt"), wrapLog(rawLog));
  await sh([
    "ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "color=c=0x0d1514:s=1920x1080",
    "-vf", [
      dt(join(FRAMES, "term-head.txt"), 34, "0x7fd1c9", "90", 70),
      dt(join(FRAMES, "term.txt"), 30, "0xd8ece8", "90", 160, MONO),
    ].join(","), "-frames:v", "1", join(FRAMES, "terminal.png"),
  ]);
  await sh([
    "ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "color=c=0x0f5c56:s=1920x1080",
    "-vf", [
      dt(join(FRAMES, "end1.txt"), 56, "white", "(w-text_w)/2", 440),
      dt(join(FRAMES, "end2.txt"), 38, "0xd8ece8", "(w-text_w)/2", 540, REG),
    ].join(","), "-frames:v", "1", join(FRAMES, "end.png"),
  ]);
}

async function shotFrame(shot: string, out: string, caption: string): Promise<void> {
  const capFile = join(FRAMES, out.replace(".png", ".cap.txt"));
  await writeFile(capFile, caption);
  await sh([
    "ffmpeg", "-y", "-loglevel", "error", "-i", shot,
    "-vf", [
      "scale=1920:945",
      "pad=1920:1080:0:67:color=0xf6f9f8",
      dt(capFile, 24, "0x596e70", "120", 1028, REG),
    ].join(","), "-frames:v", "1", join(FRAMES, out),
  ]);
}

async function segment(name: string, frame: string, audio: string | null, seconds: number): Promise<void> {
  await mkdir(SEG, { recursive: true });
  const out = join(SEG, `${name}.mp4`);
  const args = ["ffmpeg", "-y", "-loglevel", "error", "-loop", "1", "-i", frame];
  if (audio === null) args.push("-f", "lavfi", "-i", "anullsrc=channel_layout=mono:sample_rate=44100");
  else args.push("-i", audio);
  args.push("-map", "0:v", "-map", "1:a");
  args.push("-vf", "scale=1920:1080,fade=t=in:st=0:d=0.4,fade=t=out:st=" + Math.max(0.6, seconds - 0.4).toFixed(2) + ":d=0.4,format=yuv420p");
  args.push("-af", "apad=pad_dur=0.9,aresample=44100");
  args.push("-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-r", "25", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k");
  args.push("-t", String(seconds));
  args.push(out);
  await sh(args);
}

async function dur(file: string): Promise<number> {
  const proc = Bun.spawn(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", file], { stdout: "pipe" });
  return Number((await new Response(proc.stdout).text()).trim());
}

async function main(): Promise<void> {
  await cards();
  const shots: [string, string, string][] = [
    ["pay.png", "pay.png", "Hosted page · Pay tab — testnet run recorded 18 Dec 2026, 14:19 KST (₩ amount is a fixed display fixture; Fiber invoice is 1 CKB)"],
    ["pay-locked.png", "locked.png", "After Pay with Fiber — held payment (Received); timeline shows 0.708 s after payment (live page animates Pending → Locked → Received)"],
    ["registrar.png", "registrar.png", "Collect tab — 1 payment arrived, Student ID 20261234 matches the record fixture; Confirm registration"],
    ["receipt.png", "receipt.png", "Receipt — Paid; full payment hash, channel ID, ≈ settled time (0.705 s after the confirm call), Fiber invoice amount"],
    ["registrar-mismatch.png", "mismatch.png", "Collect tab — the recorded second payment arrived: Student ID 20261324, ID mismatch; Refund available; Refund timeline (second payment)"],
    ["registrar-refunded.png", "refunded.png", "After Refund — Paid row and Cancelled mismatch row; held funds released in 0.703 s, shortfall 0 shannon; Refund timeline completed"],
    ["evidence.png", "evidence.png", "Evidence tab (top) — channel ID, full funding outpoint, funding states, measured latencies, real vs mocked"],
    ["evidence-rpc.png", "evidence-rpc.png", "Evidence tab (scrolled) — RPC calls tagged parent/registrar with latency, hold invoice hashes"],
  ];
  for (const [shot, out, caption] of shots) {
    if (!existsSync(join(SHOTS, shot))) throw new Error("missing screenshot " + shot);
    await shotFrame(join(SHOTS, shot), out, caption);
  }
  const plan: [string, string, string | null, number | null][] = [
    ["01-title", join(FRAMES, "title.png"), join(ROOT, "n1.mp3"), null],
    ["02-problem", join(FRAMES, "problem.png"), join(ROOT, "n2.mp3"), null],
    ["03-pay", join(FRAMES, "pay.png"), join(ROOT, "n3.mp3"), null],
    ["04-locked", join(FRAMES, "locked.png"), join(ROOT, "n4.mp3"), null],
    ["05-registrar", join(FRAMES, "registrar.png"), join(ROOT, "n5.mp3"), null],
    ["06-receipt", join(FRAMES, "receipt.png"), null, 4.5],
    ["07-refund", join(FRAMES, "mismatch.png"), join(ROOT, "n7.mp3"), null],
    ["07b-refunded", join(FRAMES, "refunded.png"), null, 3.5],
    ["08-terminal", join(FRAMES, "terminal.png"), join(ROOT, "n8.mp3"), null],
    ["09-evidence", join(FRAMES, "evidence.png"), join(ROOT, "n9.mp3"), null],
    ["09b-evidence-rpc", join(FRAMES, "evidence-rpc.png"), null, 4.0],
    ["10-end", join(FRAMES, "end.png"), join(ROOT, "n10.mp3"), null],
  ];
  const lines: string[] = [];
  for (const [name, frame, audio, fixed] of plan) {
    const seconds = fixed ?? (audio === null ? 4.5 : (await dur(audio)) + 0.9);
    await segment(name, frame, audio, seconds);
    lines.push(`file '${join(SEG, `${name}.mp4`)}'`);
    console.log(name, seconds.toFixed(1) + "s");
  }
  await writeFile(join(SEG, "list.txt"), lines.join("\n") + "\n");
  await sh(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", join(SEG, "list.txt"), "-c", "copy", join(ROOT, "hanpun-demo.mp4")]);
  console.log("total", (await dur(join(ROOT, "hanpun-demo.mp4"))).toFixed(1) + "s");
}
await main();
