// 글 파일에서 AI 티를 찾아 줄 번호와 고치는 법을 알려 준다. 글은 고치지 않는다.
import { readFileSync } from "node:fs";
import { judge, scanVoice } from "../lib/scan.mjs";

const LEVEL = { error: "고침", warn: "확인", info: "참고" };

export function checkText(text) {
  // 소제목이 있는 글은 긴 글로 보아 제목과 굵은 글씨를 티로 치지 않는다
  const situation = /^#{1,4}\s/m.test(text) ? "longform" : undefined;
  const findings = scanVoice(text, { mode: "draft", situation, every: true });
  return { findings, rewrite: judge(findings, { mode: "draft", length: text.length }).rewrite };
}

const oneLine = (s) => s.replace(/\s+/g, " ").trim();

function report(name, { findings }) {
  if (!findings.length) return `${name}: 걸린 곳이 없다`;
  return findings
    .toSorted((a, b) => a.line - b.line)
    .map((f) => {
      const keep = f.except ? `\n    그대로 두는 경우: ${f.except}` : "";
      return `${name}:${f.line} [${LEVEL[f.level]}] 「${oneLine(f.found)}」 ${f.avoid}\n    ${f.fix}${keep}`;
    })
    .join("\n");
}

export function runCheck(args) {
  const isJson = args.includes("--json");
  const files = args.filter((a) => a !== "--json");
  const unknown = files.find((a) => a.startsWith("--"));
  if (unknown || !files.length) {
    console.error(`${unknown ? `알 수 없는 옵션: ${unknown}\n` : ""}사용법: npx github:Power-xc/power-humanizer check <파일 ...|-> [--json]`);
    return 2;
  }
  const results = files.map((file) => ({ file, ...checkText(readFileSync(file === "-" ? 0 : file, "utf8")) }));
  if (isJson) console.log(JSON.stringify(results.map(({ file, findings }) => ({ file, findings })), null, 2));
  else console.log(results.map((r) => report(r.file, r)).join("\n"));
  return results.some((r) => r.rewrite) ? 1 : 0;
}
