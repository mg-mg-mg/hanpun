// 한푼 웹 빌드: TS/TSX 소스를 단일 HTML로 인라인한다(미니앱·정적 호스팅·미리보기 공용).
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../", import.meta.url).pathname;
const web = join(root, "web");

const result = await Bun.build({
  entrypoints: [join(web, "src/main.ts")],
  target: "browser",
  minify: true,
  format: "esm",
});

const first = result.outputs[0];
if (result.success === false || first === undefined) {
  console.error("build failed", result.logs.join("\n"));
  process.exit(1);
}

const js = await first.text();
const css = readFileSync(join(web, "styles.css"), "utf8");
const html = readFileSync(join(web, "index.html"), "utf8");

const inlined = html
  .replace('<link rel="stylesheet" href="./styles.css">', `<style>\n${css}\n</style>`)
  .replace('<script type="module" src="./src/main.ts"></script>', `<script type="module">\n${js}\n</script>`);

if (inlined.includes("./src/main.ts") || inlined.includes("./styles.css")) {
  console.error("inline failed: external reference still present");
  process.exit(1);
}

const out = join(web, "dist/hanpun.html");
await Bun.write(out, inlined);
// GitHub Pages: 저장소 루트 index.html 이 그대로 서빙된다.
await Bun.write(join(root, "index.html"), inlined);
console.log(`wrote ${out} (${(inlined.length / 1024).toFixed(1)} KB, js ${(js.length / 1024).toFixed(1)} KB)`);
