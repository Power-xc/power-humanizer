// 글자를 윤곽선으로 바꾼다. SVG 안에서는 웹 글꼴을 불러올 수 없어서 어느 컴퓨터에서나 같은 모양이 나오게 한다.
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import opentype from "opentype.js";

const DIR = process.env.PRETENDARD_DIR ?? join(homedir(), "Library/Fonts");
const cache = {};
const load = (weight) => {
  if (!cache[weight]) {
    const file = readFileSync(join(DIR, `Pretendard-${weight}.otf`));
    cache[weight] = opentype.parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));
  }
  return cache[weight];
};

/** 왼쪽 끝 x, 기준선 y 에 놓은 글자. d 는 윤곽선, w 는 폭이다. */
export function outline(text, x, y, size, { weight = "Bold", track = -0.035 } = {}) {
  const font = load(weight);
  const options = { letterSpacing: track, kerning: true };
  return { d: font.getPath(text, x, y, size, options).toPathData(1), w: font.getAdvanceWidth(text, size, options) - track * size };
}

/** 맞춤법 검사기의 물결줄. */
export function wave(x, y, w, amp = 3.2, step = 9) {
  const n = Math.max(2, Math.round(w / step));
  const s = w / n;
  let d = `M${x.toFixed(1)} ${y}q${(s / 2).toFixed(2)} ${-amp * 2} ${s.toFixed(2)} 0`;
  for (let i = 1; i < n; i++) d += `t${s.toFixed(2)} 0`;
  return d;
}
