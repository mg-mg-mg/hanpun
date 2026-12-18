// 데모 영상 조립 v2 (1920x1080): 실제 호스팅 화면 스크린샷 + 기록된 실행 터미널 출력 + TTS 나레이션.
// 입력: n1..n10.mp3 (나레이션), 호스팅 화면 스크린샷 6장이 든 디렉터리(HANPUN_SHOTS, 기본 ./shots), ffmpeg·ffprobe.
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const ROOT = new URL("./", import.meta.url).pathname;
const FRAMES = join(ROOT, "frames2");
const SEG = join(ROOT, "seg2");
const SHOTS = process.env.HANPUN_SHOTS ?? join(ROOT, "shots");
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
  await writeFile(join(FRAMES, "term-head.txt"), "Recorded run — bun run scenario · 18 Dec 2026, 12:32–12:33 KST");
  await writeFile(
    join(FRAMES, "term.txt"),
    "$ FIBER_SECRET_KEY_PASSWORD=<pass> bun run scenario\n" +
      "parent node 0374ba14f3e96c3d65e5b1c6c3162ca1ae4b4adb0d214f11d4a81c0a3075ca4f10\n" +
      "registrar node 03332785ae1e2848030c9e16cf7960e4465b12356a56d05d775678ffc0193ecfbb\n" +
      "parent wallet 10000 CKB · registrar wallet 10000 CKB\n" +
      "2026-12-18T03:32:03.071Z channel NegotiatingFunding\n" +
      "2026-12-18T03:32:06.078Z channel CollaboratingFundingTx\n" +
      "2026-12-18T03:32:09.085Z channel AwaitingTxSignatures\n" +
      "2026-12-18T03:33:18.190Z channel ChannelReady\n" +
      "channel ready in 75131 ms\n" +
      "20261234 settle lock 703 ms outcome 705 ms\n" +
      "20261324 cancel lock 703 ms outcome 2 ms\n" +
      "trace written trace.json\n" +
      "lock 703 ms · settle 705 ms · cancel→TLC cleared 702 ms",
  );
  await sh([
    "ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "color=c=0x0d1514:s=1920x1080",
    "-vf", [
      dt(join(FRAMES, "term-head.txt"), 34, "0x7fd1c9", "90", 70),
      dt(join(FRAMES, "term.txt"), 28, "0xd8ece8", "90", 160, MONO),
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
      dt(capFile, 26, "0x596e70", "120", 1028, REG),
    ].join(","), "-frames:v", "1", join(FRAMES, out),
  ]);
}

async function segment(name: string, frame: string, audio: string, seconds: number | null): Promise<void> {
  await mkdir(SEG, { recursive: true });
  const out = join(SEG, `${name}.mp4`);
  const args = ["ffmpeg", "-y", "-loglevel", "error", "-loop", "1", "-i", frame, "-i", audio];
  args.push("-map", "0:v", "-map", "1:a");
  args.push("-vf", "scale=1920:1080,fade=t=in:st=0:d=0.4,fade=t=out:st=" + Math.max(0.6, (seconds ?? 10) - 0.4).toFixed(2) + ":d=0.4,format=yuv420p");
  args.push("-af", "apad=pad_dur=0.9,aresample=44100");
  args.push("-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-r", "25", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k");
  if (seconds !== null) args.push("-t", String(seconds));
  else args.push("-shortest");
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
    ["h20-pay-2026-12-18-123620.png", "pay.png", "Hosted page · Pay tab — testnet run recorded 18 Dec 2026, 12:33 KST (₩ amount is a fixed display fixture)"],
    ["h20-locked-2026-12-18-123755.png", "locked.png", "After pressing Pay with Fiber — held payment (Received); timeline shows 0.703 s after payment"],
    ["h20-registrar-2026-12-18-123801.png", "registrar.png", "Collect tab — registrar matches Student ID 20261234 (matched) and 20261324 (mismatch)"],
    ["h20-receipt-2026-12-18-123812.png", "receipt.png", "Receipt — settled (Paid) in 0.705 s; payment hash, channel ID and timestamps"],
    ["h20-refunded-2026-12-18-123822.png", "refunded.png", "Collect tab — mismatched payment cancelled; held funds released in 0.702 s (payer shortfall 0 shannon)"],
    ["h21-evidence-2026-12-18-124146.png", "evidence.png", "Evidence tab — channel, funding tx, funding states, measured latencies, RPC log, real vs mocked"],
  ];
  for (const [shot, out, caption] of shots) {
    if (!existsSync(join(SHOTS, shot))) throw new Error("missing screenshot " + shot);
    await shotFrame(join(SHOTS, shot), out, caption);
  }
  const plan: [string, string, string][] = [
    ["01-title", join(FRAMES, "title.png"), join(ROOT, "n1.mp3")],
    ["02-problem", join(FRAMES, "problem.png"), join(ROOT, "n2.mp3")],
    ["03-pay", join(FRAMES, "pay.png"), join(ROOT, "n3.mp3")],
    ["04-locked", join(FRAMES, "locked.png"), join(ROOT, "n4.mp3")],
    ["05-registrar", join(FRAMES, "registrar.png"), join(ROOT, "n5.mp3")],
    ["06-receipt", join(FRAMES, "receipt.png"), join(ROOT, "n6.mp3")],
    ["07-refund", join(FRAMES, "refunded.png"), join(ROOT, "n7.mp3")],
    ["08-terminal", join(FRAMES, "terminal.png"), join(ROOT, "n8.mp3")],
    ["09-evidence", join(FRAMES, "evidence.png"), join(ROOT, "n9.mp3")],
    ["10-end", join(FRAMES, "end.png"), join(ROOT, "n10.mp3")],
  ];
  const lines: string[] = [];
  for (const [name, frame, audio] of plan) {
    const seconds = (await dur(audio)) + 0.9;
    await segment(name, frame, audio, seconds);
    lines.push(`file '${join(SEG, `${name}.mp4`)}'`);
    console.log(name, seconds.toFixed(1) + "s");
  }
  await writeFile(join(SEG, "list.txt"), lines.join("\n") + "\n");
  await sh(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", join(SEG, "list.txt"), "-c", "copy", join(ROOT, "hanpun-demo-v2.mp4")]);
  console.log("total", (await dur(join(ROOT, "hanpun-demo-v2.mp4"))).toFixed(1) + "s");
}
await main();
