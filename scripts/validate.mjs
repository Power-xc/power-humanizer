#!/usr/bin/env node
// 스킬 형식, 링크, 버전, 남기면 안 되는 값을 검사한다. 규칙은 CONTRIBUTING.md 에 있다.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { fencedLines } from "../lib/markdown.mjs";
import { loadTells, readBlock } from "../lib/scan.mjs";

const ROOT = resolve(process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), ".."));
const SKILL_DIR = join(ROOT, "skills/natural-voice");
const SITUATIONS = ["talk", "social", "longform", "ads", "work", "languages"];
const SECTIONS = ["목적", "늘 지키는 기준", "Trigger", "절차", "Hard Gates", "Constraints"];
const MANIFESTS = [".claude-plugin/plugin.json", ".claude-plugin/marketplace.json", ".codex-plugin/plugin.json"];
const MAX_DESCRIPTION = 160;
const MAX_SKILL_LINES = 200;
const BINARY = /\.(gif|png|jpe?g|mp4|woff2?|zip)$/i;
const ALLOW = "validate-allow";
const SAFE_EMAIL = /@(example\.(com|org|net)|anthropic\.com)$/;
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
const FORBIDDEN = [
  [/(?:\/Users\/|\/home\/|C:\\Users\\)[^/\\\s]+[/\\]/, "사용자 폴더의 절대 경로"], // validate-allow
  [/\b(?:sk-|gh[opusr]_|github_pat_|AKIA|AIza|xox[baprs]-|figd_)[\w-]{12,}/, "키처럼 보이는 값"], // validate-allow
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "개인 키"], // validate-allow
];

const failures = [];
const fail = (where, message) => failures.push(`${where}: ${message}`);
const read = (path) => readFileSync(join(ROOT, path), "utf8");

const files = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: ROOT, encoding: "utf8" })
  .split("\0")
  .filter((f) => f && existsSync(join(ROOT, f)));

function checkSkill() {
  const text = readFileSync(join(SKILL_DIR, "SKILL.md"), "utf8");
  const description = text.match(/^description: "(.+)"$/m)?.[1] ?? "";
  if (!/^name: natural-voice$/m.test(text)) fail("SKILL.md", "name 이 폴더 이름과 다르다");
  if (!description || description.length > MAX_DESCRIPTION) fail("SKILL.md", `description 은 1~${MAX_DESCRIPTION}자다 (${description.length}자)`);
  if (text.split("\n").length > MAX_SKILL_LINES) fail("SKILL.md", `${MAX_SKILL_LINES}줄을 넘는다`);
  const headings = [...text.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
  if (headings.join() !== SECTIONS.join()) fail("SKILL.md", `절은 ${SECTIONS.join(", ")} 순서다`);
  if (!readBlock(text, "core")) fail("SKILL.md", "훅이 읽는 voice:core 구간이 없다");
  for (const name of SITUATIONS) {
    if (!readBlock(readFileSync(join(SKILL_DIR, `references/${name}.md`), "utf8"), "brief")) fail(`${name}.md`, "훅이 읽는 voice:brief 구간이 없다");
  }
  for (const file of readdirSync(join(SKILL_DIR, "references"))) {
    if (!text.includes(`references/${file}`)) fail("SKILL.md", `${file} 로 가는 링크가 없다`);
  }
}

function linksOf(text) {
  const lines = text.split("\n");
  const fenced = fencedLines(lines);
  const plain = lines.filter((_, i) => !fenced[i]).join("\n").replace(/`[^`]*`/g, "");
  return [...plain.matchAll(/\]\(\s*<?([^)\s>]+)/g), ...plain.matchAll(/\b(?:src|srcset)="([^"]+)"/g)].map((m) => m[1]);
}

function checkLinks(file) {
  for (const link of linksOf(read(file))) {
    const local = link.replace(/^https:\/\/raw\.githubusercontent\.com\/Power-xc\/power-humanizer\/main\//, "/");
    if (/^(https?:|mailto:|#)/.test(local)) continue;
    const target = decodeURI(local.split("#")[0]);
    const path = target.startsWith("/") ? join(ROOT, target) : resolve(ROOT, dirname(file), target);
    if (!existsSync(path)) fail(file, `없는 파일로 가는 링크 ${link}`);
  }
}

function checkVersions() {
  const { version } = JSON.parse(read("package.json"));
  for (const file of MANIFESTS) {
    const data = JSON.parse(read(file));
    for (const found of [data.version, ...(data.plugins ?? []).map((p) => p.version)].filter(Boolean)) {
      if (found !== version) fail(file, `version ${found} 이 package.json(${version})과 다르다`);
    }
  }
  if (!read("CHANGELOG.md").includes(`## ${version}`)) fail("CHANGELOG.md", `${version} 항목이 없다`);
}

function checkContents(file) {
  read(file)
    .split("\n")
    .forEach((line, i) => {
      if (line.includes(ALLOW)) return;
      for (const [re, message] of FORBIDDEN) if (re.test(line)) fail(`${file}:${i + 1}`, message);
      for (const [email] of line.matchAll(EMAIL)) if (!SAFE_EMAIL.test(email)) fail(`${file}:${i + 1}`, "이메일 주소");
    });
}

checkSkill();
checkVersions();
for (const file of files.filter((f) => f.endsWith(".md"))) checkLinks(file);
for (const file of files.filter((f) => !BINARY.test(f))) checkContents(relative(ROOT, join(ROOT, file)));
const rules = loadTells(join(ROOT, "lib/tells.json")).entries.length;

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`통과: 파일 ${files.length}개, 규칙 ${rules}개`);
