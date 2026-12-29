import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const CLI = fileURLToPath(new URL("../scripts/cli.mjs", import.meta.url));
const SKILL = ".claude/skills/natural-voice";
const RECORD = ".claude/skills/.power-humanizer.json";

function project(t) {
  const dir = mkdtempSync(join(tmpdir(), "humanizer-install-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const run = (...args) => spawnSync(process.execPath, [CLI, "--dir", dir, "--tool", "claude", ...args], { encoding: "utf8" });
  return { dir, run, at: (path) => join(dir, path) };
}

test("기본값은 두 위치에 모두 설치한다", (t) => {
  const { dir, at } = project(t);
  assert.equal(spawnSync(process.execPath, [CLI, "--dir", dir]).status, 0);
  assert.ok(existsSync(at(`${SKILL}/SKILL.md`)) && existsSync(at(".agents/skills/natural-voice/references/tells.md")));
});

test("그대로 둔 파일은 새 버전으로 바꾸고 빠진 파일은 지운다", (t) => {
  const { run, at } = project(t);
  run();
  const record = JSON.parse(readFileSync(at(RECORD), "utf8"));
  writeFileSync(at(`${SKILL}/references/gone.md`), readFileSync(at(`${SKILL}/references/talk.md`)));
  record.files["references/gone.md"] = record.files["references/talk.md"];
  writeFileSync(at(`${SKILL}/SKILL.md`), readFileSync(at(`${SKILL}/references/talk.md`)));
  record.files["SKILL.md"] = record.files["references/talk.md"];
  writeFileSync(at(RECORD), JSON.stringify(record));
  assert.equal(run().status, 0);
  assert.match(readFileSync(at(`${SKILL}/SKILL.md`), "utf8"), /^name: natural-voice$/m);
  assert.ok(!existsSync(at(`${SKILL}/references/gone.md`)));
  assert.match(run().stdout, /최신/);
});

test("직접 고친 스킬은 --force 없이는 덮어쓰지 않는다", (t) => {
  const { run, at } = project(t);
  run();
  writeFileSync(at(`${SKILL}/SKILL.md`), "내가 고침");
  const kept = run();
  assert.equal(kept.status, 1);
  assert.match(kept.stdout, /직접 고친 파일이 있다 \(SKILL\.md\)/);
  assert.equal(readFileSync(at(`${SKILL}/SKILL.md`), "utf8"), "내가 고침");
  assert.equal(run("--force").status, 0);
  assert.notEqual(readFileSync(at(`${SKILL}/SKILL.md`), "utf8"), "내가 고침");
});

test("--dry-run 은 파일을 쓰지 않는다", (t) => {
  const { run, at } = project(t);
  assert.match(run("--dry-run").stdout, /예정/);
  assert.ok(!existsSync(at(".claude")));
});

test("링크를 따라가 프로젝트 밖의 파일을 바꾸지 않는다", { skip: process.platform === "win32" }, (t) => {
  const { run, at } = project(t);
  mkdirSync(at("mine"));
  writeFileSync(at("mine/SKILL.md"), "내 스킬");
  mkdirSync(at(".claude/skills"), { recursive: true });
  symlinkSync(at("mine"), at(SKILL));
  assert.equal(run("--force").status, 1);
  assert.equal(readFileSync(at("mine/SKILL.md"), "utf8"), "내 스킬");
});

test("기록이 스킬 폴더 밖을 가리켜도 지우지 않는다", (t) => {
  const { run, at } = project(t);
  run();
  writeFileSync(at("keep.txt"), "x");
  const record = JSON.parse(readFileSync(at(RECORD), "utf8"));
  record.files["../../../keep.txt"] = "2d711642b726b044";
  writeFileSync(at(RECORD), JSON.stringify(record));
  writeFileSync(at(`${SKILL}/SKILL.md`), "x");
  run("--force");
  assert.ok(existsSync(at("keep.txt")));
});

test("틀린 옵션은 사용법을 보여 주고 2로 끝난다", (t) => {
  const { run } = project(t);
  for (const args of [["--nope"], ["--tool", "toString"], ["--dir", "/없는/폴더"], ["--tool"]]) {
    const result = run(...args);
    assert.equal(result.status, 2, args.join(" "));
    assert.match(result.stderr, /사용법/);
  }
});
