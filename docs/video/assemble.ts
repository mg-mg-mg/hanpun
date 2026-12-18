// 데모 영상 조립: 실제 실행에서 찍은 화면 + TTS 나레이션 + 카드 → docs/video/hanpun-demo.mp4
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const ROOT = "/workspace/docs/video";
const FRAMES = join(ROOT, "frames");
const SEG = join(ROOT, "seg");
const SHOTS = "/workspace/browser";
const BOLD = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf";
const REG = "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf";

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
  await writeFile(join(FRAMES, "problem-head.txt"), "The problem, in the universities' own words");
  await writeFile(
    join(FRAMES, "q1.txt"),
    "Seoul National University:\n\"add 7% to the notified amount to cover exchange-rate\nmovement and sending/receiving fees\"",
  );
  await writeFile(join(FRAMES, "q2.txt"), "\"if the amount the university finally receives falls short\nof the notified amount by even 1 won, the student is\nfinally treated as unregistered\"");
  await writeFile(join(FRAMES, "q3.txt"), "Kookmin: \"send 3 days before the registration deadline\"\nEwha: \"receipt confirmation can take 3 to 7 days\"");
  await writeFile(join(FRAMES, "end.txt"), "Hanpun · mg-mg-mg.github.io/hanpun");
  await writeFile(join(FRAMES, "end2.txt"), "Tuition that arrives to the won");
  await sh([
    "ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "color=c=0xf6f9f8:s=1280x720",
    "-vf", [
      dt(join(FRAMES, "problem-head.txt"), 40, "0x162c2b", "70", 70),
      dt(join(FRAMES, "q1.txt"), 26, "0x0f5c56", "70", 170, REG),
      dt(join(FRAMES, "q2.txt"), 26, "0x0f5c56", "70", 320, REG),
      dt(join(FRAMES, "q3.txt"), 26, "0x596e70", "70", 500, REG),
    ].join(","), "-frames:v", "1", join(FRAMES, "problem.png"),
  ]);
  await sh([
    "ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "color=c=0x0f5c56:s=1280x720",
    "-vf", [
      dt(join(FRAMES, "end.txt"), 40, "white", "(w-text_w)/2", 320, BOLD),
      dt(join(FRAMES, "end2.txt"), 26, "0xd8ece8", "(w-text_w)/2", 390, REG),
    ].join(","), "-frames:v", "1", join(FRAMES, "end.png"),
  ]);
}

async function segment(name: string, frame: string, audio: string | null, seconds: number | null): Promise<void> {
  await mkdir(SEG, { recursive: true });
  const out = join(SEG, `${name}.mp4`);
  const args = ["ffmpeg", "-y", "-loglevel", "error", "-loop", "1", "-i", frame];
  if (audio !== null) args.push("-i", audio);
  else args.push("-f", "lavfi", "-i", `anullsrc=channel_layout=mono:sample_rate=44100`);
  const dur = seconds === null ? 0 : seconds;
  args.push("-map", "0:v", "-map", "1:a");
  args.push("-vf", "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2:color=0xf6f9f8,fade=t=in:st=0:d=0.5,fade=t=out:st=" + Math.max(0.6, dur - 0.5).toFixed(2) + ":d=0.5,format=yuv420p");
  args.push("-af", `apad=pad_dur=0.7,aresample=44100`);
  args.push("-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-r", "25", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k");
  if (seconds !== null) args.push("-t", String(seconds));
  else args.push("-shortest");
  args.push(out);
  await sh(args);
}

async function main(): Promise<void> {
  await cards();
  const shots: Record<string, string> = {
    pay: "f3-pay-2026-12-18-110058.png",
    locked: "f2-locked-2026-12-18-105829.png",
    registrar: "f2-collect-2026-12-18-105838.png",
    receipt: "f2-receipt-2026-12-18-105856.png",
    refunded: "f2-refunded-2026-12-18-105848.png",
    evidence: "f2-evidence-2026-12-18-105904.png",
  };
  for (const [name, file] of Object.entries(shots)) {
    if (!existsSync(join(SHOTS, file))) throw new Error("missing screenshot " + file);
    await sh(["cp", join(SHOTS, file), join(FRAMES, `${name}.png`)]);
  }
  const dur = async (file: string): Promise<number> => {
    const proc = Bun.spawn(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", file], { stdout: "pipe" });
    const text = (await new Response(proc.stdout).text()).trim();
    return Number(text);
  };
  const plan: [string, string, string | null, number | null][] = [
    ["01-title", join(FRAMES, "title.png"), join(ROOT, "s1.mp3"), null],
    ["02-problem", join(FRAMES, "problem.png"), join(ROOT, "s2.mp3"), null],
    ["03-pay", join(FRAMES, "pay-crop.png"), join(ROOT, "s3.mp3"), null],
    ["04-locked", join(FRAMES, "locked-crop.png"), join(ROOT, "s4.mp3"), null],
    ["05-registrar", join(FRAMES, "registrar-crop.png"), join(ROOT, "s5.mp3"), null],
    ["06-receipt", join(FRAMES, "receipt-crop.png"), null, 4],
    ["07-refund", join(FRAMES, "refunded-crop.png"), join(ROOT, "s6.mp3"), null],
    ["08-evidence", join(FRAMES, "evidence-crop.png"), join(ROOT, "s7.mp3"), null],
    ["09-end", join(FRAMES, "end.png"), join(ROOT, "s8.mp3"), null],
  ];
  const lines: string[] = [];
  for (const [name, frame, audio, fixed] of plan) {
    const audioLen = audio === null ? 0 : await dur(audio);
    const seconds = fixed ?? audioLen + 1.0;
    await segment(name, frame, audio, seconds);
    lines.push(`file '${join(SEG, `${name}.mp4`)}'`);
    console.log(name, seconds.toFixed(1) + "s");
  }
  await writeFile(join(SEG, "list.txt"), lines.join("\n") + "\n");
  await sh(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", join(SEG, "list.txt"), "-c", "copy", join(ROOT, "hanpun-demo.mp4")]);
  const total = await dur(join(ROOT, "hanpun-demo.mp4"));
  console.log("total", total.toFixed(1) + "s");
}

await main();
