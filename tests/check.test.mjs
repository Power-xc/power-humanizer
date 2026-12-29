import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const CLI = fileURLToPath(new URL("../scripts/cli.mjs", import.meta.url));
const check = (input, ...args) => spawnSync(process.execPath, [CLI, "check", "-", ...args], { input, encoding: "utf8" });

test("걸린 줄과 고치는 법을 알려 주고 1로 끝난다", () => {
  const { status, stdout } = check("국물이 미지근했군요.\n소중한 의견 감사합니다. 앞으로 더 노력하겠습니다.\n");
  assert.equal(status, 1);
  assert.match(stdout, /-:2 \[/);
});

test("사람이 쓴 글은 조용히 통과한다", () => {
  const { status, stdout } = check("버스를 놓쳐서 두 정거장을 걸었다. 지각은 했다.\n");
  assert.equal(status, 0);
  assert.match(stdout, /걸린 곳이 없다/);
});

test("소제목이 있는 글의 제목은 티로 치지 않는다", () => {
  assert.equal(check("# 필터 청소\n\n전원을 끄고 필터를 뺍니다.\n\n## 말리기\n\n그늘에서 말립니다.\n").status, 0);
});

test("--json 은 읽을 수 있는 JSON 을 낸다", () => {
  const [{ findings }] = JSON.parse(check("도움이 되셨길 바랍니다.\n", "--json").stdout);
  assert.ok(findings[0].fix && findings[0].line === 1);
});

test("파일을 주지 않으면 사용법을 보여 준다", () => {
  assert.equal(spawnSync(process.execPath, [CLI, "check"]).status, 2);
});
