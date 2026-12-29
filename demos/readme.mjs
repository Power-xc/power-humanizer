#!/usr/bin/env node
// 사용: node demos/readme.mjs → README 그림을 밝은 화면과 어두운 화면용 SVG 로 만든다.
// 배경을 칠하지 않아 GitHub 화면에 바로 얹힌다. 빨강은 AI 가 쓴 쪽에만 쓴다.
import { mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { outline, wave } from "./text.mjs";

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), "../assets/demos");
const THEMES = {
  light: { ink: "#1f2328", soft: "#59636e", faint: "#b7bec6", line: "#d1d9e0", red: "#e8351a" },
  dark: { ink: "#f0f6fc", soft: "#9198a1", faint: "#484f58", line: "#30363d", red: "#ff5c40" },
};
const W = 1000;
const MOTION = (css) => `@media (prefers-reduced-motion:no-preference){${css}}`;

const svg = (height, body, css = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${height}" width="${W}" height="${height}">${css ? `<style>${css}</style>` : ""}${body}</svg>\n`;
const path = (d, fill, more = "") => `<path d="${d}" fill="${fill}"${more}/>`;
const line = (d, color, width = 3, more = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
const text = (s, x, y, size, fill, opts) => path(outline(s, x, y, size, opts).d, fill);
const width = (s, size, opts) => outline(s, 0, 0, size, opts).w;
const textEnd = (s, x, y, size, fill, opts) => text(s, x - width(s, size, opts), y, size, fill, opts);

/** 「*별표*」로 싼 말에 물결줄을 긋는다. 별표는 띄어쓰기 안쪽에 붙인다. */
function marked(s, x, y, size, ink, red, opts, markMore = () => "") {
  const plain = s.replaceAll("*", "");
  const upTo = (n) => x + (n ? width(plain.slice(0, n), size, opts) + (opts.track ?? -0.035) * size : 0);
  let seen = 0;
  let n = 0;
  const waves = s.split("*").map((part, i) => {
    const from = upTo(seen);
    seen += part.length;
    return i % 2 ? line(wave(from, y + size * 0.3, width(part, size, opts), size * 0.075, size * 0.24), red, size * 0.075, markMore(n++)) : "";
  });
  return text(plain, x, y, size, ink, opts) + waves.join("");
}

// 짧은 물음에 돌아온 긴 답장. 마지막에는 물어본 것만 남아 커진다.
function hero(c, en) {
  const H = 640;
  const LINES = [
    ["내일 약속 안내", 172, 56, "ExtraBold"],
    ["문의하신 내용을 *아래와 같이 정리했습니다*.", 252, 44],
    ["*핵심은 세 가지입니다*.", 322, 44],
    ["*1. 시간*: 오후", 404, 44],
    ["*2. 장소*: 회사 앞 카페", 470, 44],
    ["*3. 준비물*: 없음", 536, 44],
    ["*한 줄 요약*: 3시에 봬요!", 616, 44],
  ];
  const LABEL = { weight: "Bold" };
  const T = 9;
  const pct = (s) => `${((s / T) * 100).toFixed(1)}%`;
  let n = 0;
  const body = LINES.map(([s, y, size, weight = "Bold"]) => marked(s, 0, y, size, c.ink, c.red, { weight }, () => ` pathLength="1" class="w w${n++}"`)).join("");
  const from = { x: width("1. 시간: 오후 ", 44), y: 404, size: 44 };
  const to = { x: -16, y: 560, size: 470 };
  const three = outline("3시", 0, 0, 100, { weight: "ExtraBold", track: -0.05 });
  const place = (p) => `translate(${p.x.toFixed(1)}px,${p.y}px) scale(${p.size / 100})`;
  const waves = Array.from({ length: n }, (_, i) => {
    const at = 1.1 + i * 0.28;
    return `.w${i}{animation-name:w${i}}@keyframes w${i}{0%,${pct(at)}{stroke-dashoffset:1;opacity:0}${pct(at + 0.02)}{stroke-dashoffset:1;opacity:1}${pct(at + 0.4)},100%{stroke-dashoffset:0;opacity:1}}`;
  }).join("");
  const css =
    `.s{opacity:0}.t{transform:${place(from)}}` +
    MOTION(
      `.w{stroke-dasharray:1;animation:${T}s linear infinite}${waves}` +
        `.r{animation:r ${T}s linear infinite}@keyframes r{0%{opacity:0}${pct(0.35)},${pct(4.6)}{opacity:1}${pct(5)},100%{opacity:0}}` +
        `.s{animation:s ${T}s linear infinite}@keyframes s{0%,${pct(5)}{opacity:0}${pct(5.5)},${pct(8.6)}{opacity:1}100%{opacity:0}}` +
        `.t{animation:t ${T}s linear infinite}@keyframes t{0%{opacity:0;transform:${place(from)}}${pct(0.35)}{opacity:1}${pct(4.8)}{transform:${place(from)};animation-timing-function:cubic-bezier(.7,0,.15,1)}${pct(5.7)},${pct(8.6)}{opacity:1;transform:${place(to)}}100%{opacity:0;transform:${place(to)}}}`,
    );
  return svg(H, `${text("내일 몇 시에 봐?", 0, 48, 36, c.soft, { weight: "SemiBold" })}${line(`M0 86H${W}`, c.line, 1.5)}<g class="r">${textEnd(en ? "AI reply" : "AI 답장", W, 48, 36, c.red, LABEL)}${body}</g><g class="s">${textEnd(en ? "With skill" : "스킬 켬", W, 48, 36, c.ink, LABEL)}</g><path class="t" d="${three.d}" fill="${c.ink}"/>`, css);
}

// 어디서 본 듯한 말들. 하나씩 켜지며 물결줄이 지나간다.
function phrases(c) {
  const ROWS = [
    ["핵심은 세 가지입니다", "좋은 질문이에요!"],
    ["단순히 기록을 넘어", "결론부터 말씀드리면"],
    ["한 줄 요약", "완벽함이 아니라 꾸준함"],
    ["시작해 보는 건 어떨까요?", "직접 센 값입니다"],
    ["충분히 이해돼요", "작은 변화가 만드는 큰 차이"],
    ["더 궁금한 점이 있으면", "다음엔 꼭"],
  ];
  const LIT = new Set([0, 5, 7, 8]);
  const flat = ROWS.flat();
  const SIZE = 58;
  const STEP = 0.75;
  const T = flat.length * STEP;
  let i = 0;
  const body = ROWS.map((row, r) => {
    let x = 0;
    return row
      .map((s) => {
        const k = i++;
        const y = 58 + r * 100;
        const { d, w } = outline(s, x, y, SIZE, { weight: "ExtraBold", track: -0.045 });
        const out =
          path(d, c.faint) +
          `<g class="p${LIT.has(k) ? " on" : ""}" style="animation-delay:${(k * STEP - T).toFixed(2)}s">${path(d, c.ink)}${line(wave(x, y + 18, w, 4.2, 14), c.red, 4.2)}</g>`;
        x += w + 48;
        return out;
      })
      .join("");
  }).join("");
  const on = (s) => `${((s / T) * 100).toFixed(1)}%`;
  const css = `.p{opacity:0}.on{opacity:1}` + MOTION(`.p{opacity:0;animation:p ${T}s linear infinite}@keyframes p{0%{opacity:0}${on(0.25)},${on(1.5)}{opacity:1}${on(2.6)},100%{opacity:0}}`);
  return svg(590, body, css);
}

// 일상에서 한 부탁과 답. 위가 AI 가 그냥 낸 답, 아래가 스킬을 켠 답이다. 모두 Claude Sonnet 5.6 이 실제로 낸 글이다.
const TALKS = {
  excel: {
    ask: ["오늘 회사에서 하루종일 엑셀만 했다 눈 빠지는 줄"],
    before: [
      ["하루 종일 엑셀이라니, 눈 진짜 고생했겠다", "", "😵"],
      ["셀 테두리가 눈 감아도 보이는 거 아니야?"],
      ["*따뜻한 수건 눈에 올리고* 좀 쉬어. 오늘 저녁은 화면 좀 덜 보고."],
      ["근데 뭘 그렇게 했어? 마감이었어, 아니면 그냥 노가다성 작업?"],
      ["혹시 반복 작업이면 *함수나 피벗으로 줄일 수 있는지 봐줄게*."],
    ],
    after: ["하루 종일 엑셀이면 눈 빠질 만하지.", "무슨 작업이었길래 그렇게 붙들고 있었어?"],
  },
  meeting: {
    ask: ["팀원들한테 내일 회의 10시에서 11시로 바뀌었다고", "메신저로 알려줄 말 써줘. 회의실은 그대로 3층"],
    before: [["*내일 회의 시간 변경 안내드려요!*", "📢"], ["내일 회의가 10시 → 11시로 변경됐습니다."], ["장소는 그대로 3층 회의실이에요."], ["*일정 확인 부탁드립니다*", "", "🙏"]],
    after: ["내일 회의 시간이 10시에서 11시로 바뀌었어요.", "회의실은 그대로 3층이에요."],
  },
  farewell: {
    ask: ["퇴사하는 팀장님께 롤링페이퍼에 쓸 말 써줘.", "신입 때 내가 실수했을 때 같이 야근해 주셨어"],
    before: [
      ["팀장님, 신입 때 제가 실수하고 *어쩔 줄 몰라 할 때* 같이 남아"],
      ["야근해 주셨던 거 아직도 기억해요. 그때 정말 든든했고, *덕분에*"],
      ["*다시 해볼 용기가 났어요*. 저도 *후배가 실수하면 팀장님처럼*"],
      ["*옆에 있어 주는 선배가 될게요*. 그동안 정말 감사했습니다."],
      ["어디서든 건강하시고 좋은 일만 가득하세요!"],
    ],
    after: ["팀장님, 신입 때 제가 실수한 날 같이 야근해", "주셨던 거 기억하고 있어요. 그때 정말 감사했습니다."],
  },
};

/** 휴대폰에서도 읽히게 이름표를 위에 두고 글자가 폭을 다 쓰게 한다. */
function talk({ ask, before, after }) {
  return (c, en) => {
    const PLAIN = { weight: "Medium" };
    const label = (ko, e, y, fill) => text(en ? e : ko, 0, y, 30, fill, { weight: "Bold", track: -0.02 });
    // 이모지는 윤곽선으로 바꿀 수 없어 보는 컴퓨터의 글꼴로 그린다
    const emoji = (e, x, y) => (e ? `<text x="${x}" y="${y}" font-size="38">${e}</text>` : "");
    let y = 36;
    let body = label("부탁", "Asked", y, c.soft);
    y += 58;
    for (const s of ask) {
      body += text(s, 0, y, 40, c.soft, PLAIN);
      y += 56;
    }
    body += line(`M0 ${y - 14}H${W}`, c.line, 1.5);
    y += 42;
    body += label("그냥 AI", "AI as is", y, c.red);
    y += 60;
    for (const [s, pre, post] of before) {
      const x = pre ? 54 : 0;
      body += emoji(pre, 0, y) + marked(s, x, y, 40, c.ink, c.red, PLAIN) + emoji(post, x + width(s.replaceAll("*", ""), 40, PLAIN) + 12, y);
      y += 66;
    }
    body += line(`M0 ${y - 22}H${W}`, c.ink, 2.5);
    y += 34;
    body += label("스킬 켬", "With skill", y, c.ink);
    y += 68;
    for (const s of after) {
      body += text(s, 0, y, 50, c.ink, { weight: "ExtraBold", track: -0.045 });
      y += 70;
    }
    return svg(y - 44, body);
  };
}

// 세 모델이 실제로 낸 답의 끝 문장과, 스킬을 켠 뒤의 끝 문장.
function endings(c, en) {
  const L = en
    ? { ask: "Same note about a fishing trip, three models. How each one ended:", skill: "With skill" }
    : { ask: "같은 낚시 메모를 AI 셋에게 주고 받은 글의 끝부분", skill: "스킬 켬" };
  const ROWS = [
    ["AI 1", "*다음엔* 꼭 잡아 오겠습니다."],
    ["AI 2", "*다음엔* 진짜 잡는다"],
    ["AI 3", "*다음엔* 꼭 한 마리는 잡아 오겠다고"],
  ];
  const X = 150;
  const rows = ROWS.map(([name, s], i) => {
    const y = 128 + i * 100;
    return line(`M0 ${y - 62}H${W}`, c.line, 1.5) + text(name, 0, y - 4, 24, c.soft, { weight: "SemiBold", track: -0.02 }) + marked(s, X, y, 46, c.ink, c.red, { weight: "ExtraBold", track: -0.045 });
  }).join("");
  const y = 128 + 3 * 100 + 6;
  return svg(
    470,
    text(L.ask, 0, 26, 24, c.soft, { weight: "Medium", track: -0.02 }) +
      rows +
      line(`M0 ${y - 68}H${W}`, c.ink, 2.5) +
      text(L.skill, 0, y - 4, 24, c.ink, { weight: "Bold", track: -0.02 }) +
      text("낚시를 간 건지 라면을 먹으러 간 건지", X, y, 46, c.ink, { weight: "ExtraBold", track: -0.045 }),
  );
}

// 줄마다 두 값을 점으로 찍고 이은 비교. a 는 빨강(AI), b 는 먹색(사람 글, 스킬).
function pairs(c, { a, b, rows, max, unit = "" }) {
  const [X0, X1] = [372, 900];
  const at = (v) => X0 + ((X1 - X0) * v) / max;
  const key = (label, x, color) => `<circle cx="${x + 8}" cy="20" r="8" fill="${color}"/>${text(label, x + 28, 28, 24, c.soft, { weight: "Medium", track: -0.02 })}`;
  const num = { weight: "Bold", track: -0.02 };
  const body = rows
    .map(([name, va, vb], i) => {
      const y = 104 + i * 76;
      const [lo, hi] = va < vb ? [va, vb] : [vb, va];
      return (
        line(`M0 ${y - 38}H${W}`, c.line, 1.5) +
        text(name, 0, y + 10, 28, c.ink, num) +
        line(`M${at(lo).toFixed(1)} ${y}H${at(hi).toFixed(1)}`, c.faint, 3) +
        `<circle cx="${at(va).toFixed(1)}" cy="${y}" r="10" fill="${c.red}"/><circle cx="${at(vb).toFixed(1)}" cy="${y}" r="10" fill="${c.ink}"/>` +
        textEnd(`${lo}${unit}`, at(lo) - 20, y + 9, 25, c.soft, num) +
        text(`${hi}${unit}`, at(hi) + 20, y + 9, 25, c.ink, num)
      );
    })
    .join("");
  return svg(66 + rows.length * 76, key(a, 0, c.red) + key(b, 44 + width(a, 24, { weight: "Medium", track: -0.02 }) + 28, c.ink) + body);
}

const counts = (c, en) =>
  pairs(c, {
    a: en ? "5,642 Claude replies" : "Claude 답 5,642개",
    b: en ? "2,181 human texts" : "사람 글 2,181편",
    max: 43,
    unit: "%",
    rows: [
      [en ? "3+ parentheses" : "괄호 셋 이상", 43, 5],
      [en ? "Arrows" : "화살표", 24, 0.6],
      [en ? "Lines ending in :" : "콜론으로 끝난 줄", 10, 0],
      ["「세 가지」", 7, 0.6],
      ["「정리했습니다」", 6, 0],
    ],
  });

const results = (c, en) =>
  pairs(c, {
    a: en ? "Without the skill" : "스킬 없음",
    b: en ? "With the skill" : "스킬 있음",
    max: 44,
    rows: [
      [en ? "Picked as better" : "더 나은 답으로 뽑힘", 14, 44],
      [en ? "Made things up" : "없던 일을 지어냄", 31, 0],
      [en ? "Needlessly long" : "필요 없이 길어짐", 33, 0],
      [en ? "Unasked extras" : "안 시킨 것을 붙임", 22, 1],
      [en ? "Too thin" : "내용이 얇음", 0, 22],
    ],
  });

// 지은 예문 한 편과 여백에 적은 교정.
function anatomy(c, en) {
  const pick = (ko, e) => (en ? e : ko);
  const PARTS = [
    [["*기록이 나를 바꾼 이유*"], pick("부탁하지 않은 제목", "A title nobody asked for"), pick("짧은 글은 제목 없이 시작한다", "Short text needs none")],
    [["*단순히 기록을 넘어*, 글쓰기는", "나를 표현하는 시간이 됩니다."], pick("앞세우는 표현", "Wind-up phrase"), pick("하려던 말부터 쓴다", "Start with the point")],
    [["중요한 것은 *완벽함이 아니라*", "꾸준함입니다."], pick("A가 아니라 B", "Not A but B"), pick("아무도 A라고 안 했으면 B만", "Nobody said A? Just say B")],
    [["*핵심은 세 가지입니다*.", "기록, 습관, 그리고 나."], pick("셋으로 묶기", "Everything in threes"), pick("개수 말고 내용을 쓴다", "Write the content, not the count")],
    [["가끔은 *쉬어 가도 괜찮아요*."], pick("번역투 위로", "Translated comfort"), pick("상대가 한 말을 받는다", "Answer what was said")],
    [["*다음엔* 더 꾸준히 써 보겠습니다."], pick("다짐으로 맺기", "Ending on a vow"), pick("있었던 일에서 끝낸다", "Stop at what happened")],
    [["*#기록 #습관 #일상*"], pick("시키지 않은 해시태그", "Unasked hashtags"), pick("부탁받았을 때만 붙인다", "Only when asked")],
  ];
  const [SIZE, LEAD, CX] = [30, 46, 640];
  let y = 34;
  const body = PARTS.map(([lines, name, fix], i) => {
    const top = y;
    const weight = i ? "Medium" : "ExtraBold";
    const out =
      lines.map((s, k) => marked(s, 0, top + k * LEAD, SIZE, c.ink, c.red, { weight })).join("") +
      line(`M${CX - 90} ${top - 9}H${CX - 24}`, c.red, 1.8) +
      text(name, CX, top, 26, c.ink, { weight: "Bold" }) +
      text(fix, CX, top + 36, 23, c.soft, { weight: "Regular", track: -0.025 });
    y += lines.length > 1 ? 138 : 104;
    return out;
  }).join("");
  return svg(y - 34, body);
}

// 링크를 공유할 때 뜨는 그림. 여기만 바탕을 칠한다.
function social(c) {
  const opts = { weight: "ExtraBold", track: -0.055 };
  const first = outline("핵심은", 0, 0, 210, opts).d;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 640" width="1280" height="640"><rect width="1280" height="640" fill="#fff"/><g transform="translate(72 0)">` +
    `<path d="${first}" transform="translate(-8 232)" fill="${c.ink}"/>` +
    text("세 가지입니다", -8, 462, 210, c.ink, opts) +
    line(wave(0, 516, width("세 가지입니다", 210, opts) - 12, 13, 46), c.red, 13) +
    text("AI 말버릇을 찾아 고치는 한국어 글쓰기 스킬", 0, 598, 32, c.soft, { weight: "SemiBold", track: -0.025 }) +
    textEnd("power-humanizer", 1136, 598, 32, c.ink, { weight: "Bold", track: -0.025 }) +
    "</g></svg>"
  );
}

mkdirSync(OUT, { recursive: true });
const JOBS = { hero, phrases, excel: talk(TALKS.excel), meeting: talk(TALKS.meeting), farewell: talk(TALKS.farewell), endings, counts, results, anatomy };
const BILINGUAL = new Set(["hero", "excel", "meeting", "farewell", "endings", "counts", "results", "anatomy"]);
for (const [name, draw] of Object.entries(JOBS)) {
  for (const [theme, colors] of Object.entries(THEMES)) {
    for (const en of BILINGUAL.has(name) ? [false, true] : [false]) {
      writeFileSync(join(OUT, `${name}${en ? "-en" : ""}-${theme}.svg`), draw(colors, en));
    }
  }
}

// 공유 이미지는 GitHub 이 SVG 를 받지 않아 PNG 로 찍는다
const CHROME =
  process.env.CHROME_PATH ??
  join(homedir(), ".cache/puppeteer/chrome/mac_arm-155.0.8059.84/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing");
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 640 });
  await page.setContent(`<body style="margin:0">${social(THEMES.light)}`);
  await page.screenshot({ path: join(OUT, "social-preview.png") });
} finally {
  await browser.close();
}
