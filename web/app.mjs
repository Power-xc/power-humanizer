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
  mail: `제목: [납품 일정 변경 안내] 납품일 12일로 조정 요청드립니다

안녕하세요, 김 과장입니다.

항상 저희를 믿고 거래해 주셔서 감사합니다.
다름이 아니라 부품 입고가 지연되어 납품이 이틀 늦어지게 되었습니다.

- **기존 납품일**: 10일
- **변경 납품일**: 12일
- **변경 사유**: 부품 입고 지연

12일에는 차질 없이 납품할 수 있도록 최선을 다하겠습니다.
추가로 궁금한 점이 있으시면 언제든지 말씀해 주세요.`,
  report: `**이번 달 고객 문의 현황 보고**

결론부터 말씀드리면, 문의는 줄었지만 환불은 늘었습니다.
핵심은 세 가지입니다.

1. **전체 문의**: 410건 → 320건
2. **환불 문의**: 40건 → 55건
3. **FAQ 개편**: 완료

이는 단순한 감소를 넘어 고객 경험이 좋아졌다는 신호로 읽힙니다.

**한 줄 요약**: 문의는 줄고 환불은 늘었다.

필요하시면 더 자세히 정리해 드릴게요.`,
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
      item.append(el("b", [...new Set(group.map((f) => f.found.replace(/^\s*(?:\d+\.|-)\s+|\*\*/g, "")))].slice(0, 4).join(", ")), el("p", group[0].fix));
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
    document.querySelectorAll("[data-sample]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    $("text").value = SAMPLES[b.dataset.sample] ?? "";
    run();
    if (!b.dataset.sample) $("text").focus();
  }),
);
$("share").addEventListener("click", (e) => copy(e.currentTarget, `이 글, AI 말버릇 ${count}군데 나왔다. 네 글도 넣어 봐 ${SITE}`));
$("install").addEventListener("click", (e) => copy(e.currentTarget, "npx skills add Power-xc/power-humanizer"));
$("text").value = SAMPLES.meet;
run();
