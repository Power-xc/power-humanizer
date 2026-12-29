// CommonMark 규칙: 들여쓰기 0-3칸까지만 펜스, 닫는 펜스는 같은 문자 + 여는 펜스 이상 길이

export function fencedLines(lines) {
  const fenced = new Array(lines.length).fill(false);
  let inFence = false;
  let fenceChar = '';
  let fenceLen = 0;
  for (let i = 0; i < lines.length; i += 1) {
    const mark = lines[i].match(/^ {0,3}(`{3,}|~{3,})/);
    if (mark) {
      fenced[i] = true;
      if (!inFence) {
        inFence = true; fenceChar = mark[1][0]; fenceLen = mark[1].length;
      } else if (mark[1][0] === fenceChar && mark[1].length >= fenceLen) {
        inFence = false;
      }
      continue;
    }
    fenced[i] = inFence;
  }
  return fenced;
}

// start/end 는 펜스 마커 줄 자체다
export function fenceBlocks(lines) {
  const blocks = [];
  let open = null;
  for (let i = 0; i < lines.length; i += 1) {
    const mark = lines[i].match(/^ {0,3}(`{3,}|~{3,})[ \t]*([^\s`~]*)/);
    if (!mark) continue;
    if (!open) {
      open = { char: mark[1][0], len: mark[1].length, lang: mark[2].toLowerCase(), start: i };
    } else if (mark[1][0] === open.char && mark[1].length >= open.len && !mark[2]) {
      blocks.push({ lang: open.lang, start: open.start, end: i });
      open = null;
    }
  }
  if (open) blocks.push({ lang: open.lang, start: open.start, end: lines.length - 1 });
  return blocks;
}

const blank = (s) => ' '.repeat(s.length);
const IGNORE = /humanizer-ignore/;

// 코드, 인용, 「」 안을 같은 길이의 공백으로 바꿔 줄과 열 번호를 보존한다
export function maskLines(lines) {
  const fenced = fencedLines(lines);
  return lines.map((line, i) => {
    if (fenced[i] || /^\s{0,3}>/.test(line) || IGNORE.test(line)) return '';
    if (i > 0 && /^\s*<!--\s*humanizer-ignore/.test(lines[i - 1])) return '';
    return line.replace(/「[^「」]*」/g, blank).replace(/`[^`]*`/g, blank);
  });
}
