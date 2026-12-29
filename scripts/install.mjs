// 스킬을 프로젝트의 .claude/skills 또는 .agents/skills 에 설치한다.
// 설치한 파일의 지문을 남겨, 다음에 실행할 때 직접 고친 스킬은 두고 나머지만 새 버전으로 바꾼다.
import { createHash } from "node:crypto";
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SKILL = "natural-voice";
const SOURCE = join(ROOT, "skills", SKILL);
const RECORD = ".power-humanizer.json";
const { version } = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
const TOOL_DIRS = { claude: [".claude/skills"], agents: [".agents/skills"], both: [".claude/skills", ".agents/skills"] };

export const USAGE = `사용법: npx github:Power-xc/power-humanizer [옵션]

  --tool <claude|agents|both>  설치 위치 (기본 both)
                               claude → .claude/skills
                               agents → .agents/skills (Codex, Cursor, Gemini CLI, Copilot 등)
  --dir <폴더>                 설치할 프로젝트 (기본 현재 폴더)
  --force                      직접 고친 스킬도 새 버전으로 덮어쓴다
  --dry-run                    파일을 쓰지 않고 할 일만 보여 준다`;

export class UsageError extends Error {}

export function parseArgs(argv) {
  const opts = { tool: "both", dir: process.cwd(), force: false, dryRun: false };
  const args = [...argv];
  const valueOf = (flag) => {
    const value = args.shift();
    if (!value || value.startsWith("--")) throw new UsageError(`${flag} 값이 필요하다`);
    return value;
  };
  while (args.length) {
    const arg = args.shift();
    if (arg === "--tool") opts.tool = valueOf(arg);
    else if (arg === "--dir") opts.dir = resolve(valueOf(arg));
    else if (arg === "--force") opts.force = true;
    else if (arg === "--dry-run") opts.dryRun = true;
    else throw new UsageError(`알 수 없는 옵션: ${arg}`);
  }
  if (!Object.hasOwn(TOOL_DIRS, opts.tool)) throw new UsageError("--tool 은 claude, agents, both 중 하나다");
  if (!statSync(opts.dir, { throwIfNoEntry: false })?.isDirectory()) throw new UsageError(`폴더가 없다: ${opts.dir}`);
  return opts;
}

function listFiles(dir, prefix = "") {
  return readdirSync(join(dir, prefix), { withFileTypes: true }).flatMap((entry) => {
    const path = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) return listFiles(dir, path);
    return entry.name.startsWith(".") ? [] : [path];
  });
}

// 줄바꿈만 다른 파일(윈도우에서 받은 저장소)은 같은 파일로 본다
const digest = (path) =>
  createHash("sha256").update(readFileSync(path, "utf8").replaceAll("\r\n", "\n")).digest("hex").slice(0, 16);

// 기록은 프로젝트에 든 파일이라 믿지 않는다. 스킬 폴더 밖을 가리키는 항목은 버린다
function readRecord(path) {
  try {
    const { files } = JSON.parse(readFileSync(path, "utf8"));
    return Object.fromEntries(
      Object.entries(files).filter(([key]) => !key.includes("\\") && key.split("/").every((p) => p && p !== "." && p !== "..")),
    );
  } catch {
    return {};
  }
}

// 링크를 따라가 쓰면 프로젝트 밖의 파일이 바뀐다
function findLink(base, path) {
  const parts = path.split("/");
  return parts.map((_, i) => join(base, ...parts.slice(0, i + 1))).find((p) => lstatSync(p, { throwIfNoEntry: false })?.isSymbolicLink());
}

function planInstall(target, record) {
  const wanted = listFiles(SOURCE);
  const link = lstatSync(target, { throwIfNoEntry: false })?.isSymbolicLink()
    ? target
    : [...wanted, ...Object.keys(record)].map((f) => findLink(target, f)).find(Boolean);
  if (link) return { link };
  const isEdited = (file) => existsSync(join(target, file)) && digest(join(target, file)) !== record[file];
  const write = wanted.filter((f) => !existsSync(join(target, f)) || digest(join(target, f)) !== digest(join(SOURCE, f)));
  const gone = Object.keys(record).filter((f) => !wanted.includes(f) && existsSync(join(target, f)));
  return { wanted, write, remove: gone.filter((f) => !isEdited(f)), edited: write.filter(isEdited) };
}

function installTo(base, opts) {
  const target = join(base, SKILL);
  const recordPath = join(base, RECORD);
  const plan = planInstall(target, readRecord(recordPath));
  if (plan.link) return { status: "skipped", message: `건너뜀 ${target}: ${plan.link} 가 링크다. 설치하려면 링크를 지우고 다시 실행한다` };
  if (plan.edited.length && !opts.force) {
    return { status: "skipped", message: `건너뜀 ${target}: 직접 고친 파일이 있다 (${plan.edited.join(", ")}). 덮어쓰려면 --force` };
  }
  if (!plan.write.length && !plan.remove.length) return { status: "same", message: `최신 ${target}` };
  if (opts.dryRun) return { status: "planned", message: `예정 ${target}: 쓰기 ${plan.write.length}, 지우기 ${plan.remove.length}` };
  for (const file of plan.write) {
    mkdirSync(dirname(join(target, file)), { recursive: true });
    writeFileSync(join(target, file), readFileSync(join(SOURCE, file)));
  }
  for (const file of plan.remove) rmSync(join(target, file));
  const files = Object.fromEntries(plan.wanted.map((f) => [f, digest(join(SOURCE, f))]));
  writeFileSync(recordPath, `${JSON.stringify({ version, files }, null, 2)}\n`);
  return { status: "installed", message: `설치 ${target} (${version})` };
}

export function install(opts) {
  return TOOL_DIRS[opts.tool].map((dir) => installTo(join(opts.dir, dir), opts));
}
