import { scanVoice } from "./lib/scan.mjs";

const $ = (id) => document.getElementById(id);
const SITE = "https://power-xc.github.io/power-humanizer/";
const SAMPLES = {
  meet: `📌 내일 약속 안내

문의하신 내용을 아래와 같이 정리했습니다.
핵심은 세 가지입니다.

1. **시간**: 오후 3시
2. **장소**: 회사 앞 카페
3. **준비물**: 없음

**한 줄 요약**: 3시에 봬요!

더 궁금한 점이 있으면 언제든지 말씀해 주세요 😊`,
  post: `단순히 기록을 넘어, 글쓰기는 나를 표현하는 시간이 됩니다.
결국 중요한 것은 완벽함이 아니라 꾸준함입니다.
핵심은 세 가지입니다. 기록, 습관, 그리고 나.
작은 변화가 만드는 큰 차이를 믿어 보세요.

다음엔 더 꾸준히 써 보겠습니다.

#기록 #습관 #일상`,
};

const el = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
};

/** 줄 번호와 걸린 말로 글 안의 자리를 찾는다. 겹치면 먼저 잡힌 쪽만 남긴다. */
function placesOf(text, findings) {
  const lines = text.split("\n");
  const starts = lines.reduce((acc, line) => [...acc, acc.at(-1) + line.length + 1], [0]);
  const places = [];
  for (const f of findings) {
    const at = (lines[f.line - 1] ?? "").indexOf(f.found);
    if (at < 0) continue;
    const from = starts[f.line - 1] + at;
    const to = from + f.found.length;
    if (places.every((p) => to <= p.from || from >= p.to)) places.push({ from, to, id: f.id });
  }
  return places.sort((a, b) => a.from - b.from);
}

function paint(text, places) {
  const paper = $("paper");
  paper.replaceChildren();
  let at = 0;
  for (const p of places) {
    paper.append(text.slice(at, p.from), el("mark", text.slice(p.from, p.to)));
    at = p.to;
  }
  paper.append(`${text.slice(at)}\n`);
}

function list(findings) {
  const groups = Map.groupBy(findings, (f) => f.id);
  $("list").replaceChildren(
    ...[...groups.values()].map((group) => {
      const item = el("li");
      item.append(el("b", [...new Set(group.map((f) => f.found.replace(/\*\*/g, "")))].slice(0, 4).join("  ")), el("p", group[0].fix));
      if (group[0].except) item.append(el("small", `그대로 둬도 되는 때: ${group[0].except}`));
      return item;
    }),
  );
}

let count = 0;
function run() {
  const text = $("text").value;
  const situation = /^#{1,4}\s/m.test(text) ? "longform" : undefined;
  const findings = scanVoice(text, { mode: "draft", situation, every: true }).sort((a, b) => a.line - b.line);
  const places = placesOf(text, findings);
  count = places.length;
  paint(text, places);
  list(findings);
  $("count").textContent = text.trim() ? `${count}군데` : "0군데";
  $("verdict").textContent = !text.trim()
    ? "글을 붙여 넣어 보세요"
    : count
      ? "빨간 줄 친 곳이 AI가 자주 하는 말버릇이에요"
      : "걸린 곳이 없어요. 글의 전개처럼 규칙으로 못 보는 버릇은 스킬이 봅니다";
}

const copy = async (button, text) => {
  await navigator.clipboard.writeText(text);
  const before = button.textContent;
  button.textContent = "복사했어요";
  setTimeout(() => (button.textContent = before), 1400);
};

$("text").addEventListener("input", run);
$("text").addEventListener("scroll", () => ($("paper").scrollTop = $("text").scrollTop));
document.querySelectorAll("[data-sample]").forEach((b) =>
  b.addEventListener("click", () => {
    $("text").value = SAMPLES[b.dataset.sample] ?? "";
    run();
    if (!b.dataset.sample) $("text").focus();
  }),
);
$("share").addEventListener("click", (e) => copy(e.currentTarget, `이 글, AI 말버릇 ${count}군데 나왔다. 네 글도 넣어 봐 ${SITE}`));
$("install").addEventListener("click", (e) => copy(e.currentTarget, "/plugin marketplace add Power-xc/power-humanizer\n/plugin install power-humanizer@power-humanizer"));
$("text").value = SAMPLES.meet;
run();
