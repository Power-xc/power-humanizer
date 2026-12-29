#!/usr/bin/env node
// 사용: node demos/render.mjs [hero|habits|cards|social] [--at 2.5,6]
// hero 와 habits 는 GIF를(habits 는 밝은 화면과 어두운 화면), cards 는 README 그림의 한국어·영어 PNG를, social 은 공유 이미지를 만든다.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import puppeteer from "puppeteer-core";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, "../assets/demos");
const FRAMES = join(HERE, ".frames");
const FPS = 12;
const SCALE = 1.5;
const COLORS = 96;
const FFMPEG = process.env.FFMPEG_PATH ?? "ffmpeg";
const CHROME =
  process.env.CHROME_PATH ??
  join(
    homedir(),
    ".cache/puppeteer/chrome/mac_arm-155.0.8059.84/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing",
  );

const args = process.argv.slice(2);
const at = args.includes("--at") ? args[args.indexOf("--at") + 1].split(",").map(Number) : null;
const ALL = ["hero", "habits", "cards", "social"];
const CARDS = [
  ["bingo", "ko"],
  ...["anatomy", "counts", "results"].flatMap((card) => [
    [card, "ko"],
    [card, "en"],
  ]),
];
const wanted = args.filter((a) => ALL.includes(a));
const scenes = wanted.length ? wanted : ALL;
if (!existsSync(CHROME)) throw new Error(`Chrome이 없다: ${CHROME} (CHROME_PATH로 지정)`);

async function open(browser, scene, theme, scale, query = "") {
  const page = await browser.newPage();
  await page.goto(`${pathToFileURL(join(HERE, "scenes", `${scene}.html`)).href}?theme=${theme}${query}`, { waitUntil: "networkidle0" });
  const { width, height } = await page.evaluate(() => ({ width: DEMO.width, height: DEMO.height }));
  await page.setViewport({ width, height, deviceScaleFactor: scale });
  await page.evaluate(() => document.fonts.ready);
  return page;
}

async function shoot(page, ms, path) {
  await page.evaluate((t) => DEMO.render(t), ms);
  await page.screenshot({ path });
}

function encode(dir, gif) {
  const ffmpeg = (...rest) => execFileSync(FFMPEG, ["-y", "-v", "error", "-framerate", String(FPS), "-i", join(dir, "f%04d.png"), ...rest]);
  const palette = join(dir, "palette.png");
  ffmpeg("-vf", `palettegen=stats_mode=diff:max_colors=${COLORS}`, palette);
  ffmpeg("-i", palette, "-lavfi", "paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle", "-loop", "0", gif);
  console.log(`${gif} ${Math.round(statSync(gif).size / 1024)}KB`);
}

async function renderGif(browser, scene, theme, name) {
  const page = await open(browser, scene, theme, SCALE);
  const dir = join(FRAMES, name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  if (at) {
    for (const s of at) await shoot(page, s * 1000, join(dir, `at-${s}.png`));
    return;
  }
  // 움직이지 않는 첫 화면에서도 내용이 보이게 poster(없으면 끝 상태)에서 시작한다
  const { duration, first } = await page.evaluate(() => ({ duration: DEMO.duration, first: DEMO.poster ?? DEMO.end }));
  const total = Math.round((duration / 1000) * FPS);
  for (let i = 0; i < total; i++) {
    await shoot(page, (first + (i * 1000) / FPS) % duration, join(dir, `f${String(i).padStart(4, "0")}.png`));
  }
  encode(dir, join(OUT, `${name}.gif`));
}

mkdirSync(OUT, { recursive: true });
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
try {
  if (scenes.includes("habits")) await Promise.all(["light", "dark"].map((theme) => renderGif(browser, "habits", theme, `habits-${theme}`)));
  if (scenes.includes("hero")) await renderGif(browser, "hero", "dark", "hero");
  if (scenes.includes("cards")) {
    for (const [card, lang] of CARDS) {
      const page = await open(browser, "cards", "dark", 2, `&card=${card}&lang=${lang}`);
      await shoot(page, 0, join(OUT, `${card}${lang === "en" ? "-en" : ""}.png`));
      await page.close();
    }
  }
  if (scenes.includes("social")) await shoot(await open(browser, "social", "dark", 1), 0, join(OUT, "social-preview.png"));
} finally {
  await browser.close();
}
