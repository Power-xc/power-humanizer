import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fenceBlocks, maskLines } from './markdown.mjs';
import { TRAILER_RE } from './signature.mjs';

export const TELLS_PATH = join(dirname(fileURLToPath(import.meta.url)), 'tells.json');

const LEVELS = ['error', 'warn', 'info'];
const SCOPES = ['answer', 'draft', 'file', 'send'];
const WHERES = ['start', 'end', 'any'];
const TRAILER_MARK = '@ai-trailers';
const EDGE_SENTENCES = 2;
const LONG_TEXT_CHARS = 1500;
const MAX_SCAN_CHARS = 50_000;
const SHORT_ANSWER_CHARS = 800;
const TABLE_ANSWER_CHARS = 400;
const MIN_LABEL_LINES = 4;
const MIN_NOUN_LINES = 3;
const NOTE_ONLY = new Set(['shape', 'turn']);

const SHAPES = {
  '@sections': (text) => {
    if (text.trim().length > SHORT_ANSWER_CHARS) return [];
    const heading = /^ {0,3}#{1,4}[ \t]/m.exec(text);
    if (heading) return [{ found: '제목', from: heading.index }];
    const labels = [...text.matchAll(/^[ \t]*(?:(?:[-*·•]|\d+[.)])[ \t]*)?\*\*[^*\n]+\*\*/gm)];
    if (labels.length >= MIN_LABEL_LINES) return [{ found: `굵은 이름표 ${labels.length}줄`, from: labels[0].index }];
    const table = /^[ \t]*\|.*\|[ \t]*\n[ \t]*\|?[ \t]*:?-{3,}/m.exec(text);
    return table && text.trim().length <= TABLE_ANSWER_CHARS ? [{ found: '표', from: table.index }] : [];
  },
  '@noun-lines': (text) => {
    const lines = [...text.matchAll(/^.*?(?:함|됨|완료|예정|없음|있음|필요|가능)[.)\]* \t]*$/gm)];
    return lines.length >= MIN_NOUN_LINES ? [{ found: `명사로 끊은 줄 ${lines.length}개`, from: lines[0].index }] : [];
  },
};

function compileMatch(item) {
  if (SHAPES[item.match]) return null;
  if (item.match !== TRAILER_MARK) return new RegExp(item.match, 'gimu');
  return new RegExp(TRAILER_RE.map((re) => re.source).join('|'), 'gim');
}

function compile(item, i) {
  for (const key of ['id', 'category', 'avoid', 'match', 'fix']) {
    if (typeof item[key] !== 'string' || !item[key]) throw new Error(`entries[${i}]: ${key} 필드가 없다`);
  }
  if (!LEVELS.includes(item.level)) throw new Error(`${item.id}: level 은 ${LEVELS.join('|')} 중 하나다`);
  if (!Array.isArray(item.scope) || !item.scope.every((s) => SCOPES.includes(s))) throw new Error(`${item.id}: scope 는 ${SCOPES.join('|')} 배열이다`);
  if (!WHERES.includes(item.where)) throw new Error(`${item.id}: where 는 ${WHERES.join('|')} 중 하나다`);
  return { ...item, re: compileMatch(item), unlessRe: item.unless ? new RegExp(item.unless, 'iu') : null };
}

const cache = new Map();
export function loadTells(path = TELLS_PATH) {
  if (cache.has(path)) return cache.get(path);
  const raw = JSON.parse(readFileSync(path, 'utf8'));
  if (raw.version !== 1 || !Array.isArray(raw.entries)) throw new Error(`${path}: version 1, entries[] 형식이 아니다`);
  const tells = { version: raw.version, entries: raw.entries.map(compile) };
  cache.set(path, tells);
  return tells;
}

// 모델은 글을 인용(>)이나 이름 없는 코드 블록에 넣어 내놓는 일이 많아 draft 에서는 그 안도 본다
function unwrapDraft(lines) {
  const out = lines.map((line) => line.replace(/^\s{0,3}(?:>[ \t]?)+/, ''));
  for (const block of fenceBlocks(out)) {
    if (!['', 'text', 'txt'].includes(block.lang)) continue;
    out[block.start] = '';
    if (/^ {0,3}(?:`{3,}|~{3,})\s*$/.test(out[block.end])) out[block.end] = '';
  }
  return out;
}

const HASHTAG_LINE = /^\s*(?:#[\p{L}\p{N}_]+\s*)+$/u;

function zonesOf(text) {
  const sentences = [];
  let segment = 0;
  for (const m of text.matchAll(/[^.!?\n]+[.!?~]*|\n/g)) {
    const s = m[0];
    if (/^[ \t]*(?:-{3,}|\*{3,})[ \t]*$/.test(s)) { segment++; continue; }
    if (!/[\p{L}\p{N}]/u.test(s) || HASHTAG_LINE.test(s)) continue;
    sentences.push({ start: m.index, end: m.index + s.length, segment });
  }
  const startEnd = sentences.slice(0, EDGE_SENTENCES).at(-1)?.end ?? 0;
  const bySegment = new Map();
  for (const s of sentences) bySegment.set(s.segment, [...(bySegment.get(s.segment) ?? []), s]);
  const ends = [...bySegment.values()].map((list) => ({ from: list.slice(-EDGE_SENTENCES)[0].start, to: list.at(-1).end }));
  return {
    isStart: (at) => at < startEnd,
    isEnd: (from, to) => ends.some((e) => to > e.from && from <= e.to),
  };
}

const squash = (s) => s.replace(/\s+/g, '');

function matchesOf(entry, text, zones, request) {
  if (SHAPES[entry.match]) return SHAPES[entry.match](text).map((h) => ({ ...h, edge: false }));
  const out = [];
  for (const m of text.matchAll(entry.re)) {
    const lead = m[0].length - m[0].trimStart().length;
    const found = m[0].trim().replace(/^[.!?]\s*/, '');
    const from = m.index + lead;
    const to = m.index + m[0].length;
    const atStart = zones.isStart(from);
    const atEnd = zones.isEnd(from, to);
    if (entry.where === 'start' && !atStart) continue;
    if (entry.where === 'end' && !atEnd) continue;
    if (found && request && squash(request).includes(squash(found))) continue;
    out.push({ found, from, edge: atStart || atEnd });
  }
  return out;
}

// every 를 켜면 규칙마다 첫 곳만이 아니라 걸린 곳을 모두 돌려준다
export function scanVoice(text, { mode = 'answer', request = '', situation, every = false, tells = loadTells() } = {}) {
  if (typeof text !== 'string' || !text.trim()) return [];
  let lines = text.slice(0, MAX_SCAN_CHARS).split('\n');
  if (mode === 'draft') lines = unwrapDraft(lines);
  const masked = maskLines(lines).join('\n');
  const zones = zonesOf(masked);
  const lineAt = (index) => masked.slice(0, index).split('\n').length;
  const found = [];
  for (const entry of tells.entries) {
    if (!entry.scope.includes(mode) || entry.unlessRe?.test(request)) continue;
    if (situation === 'longform' && entry.category === 'decor' && entry.level === 'warn') continue;
    const hits = matchesOf(entry, masked, zones, request);
    if (!hits.length || (entry.min && hits.length < entry.min)) continue;
    const edge = hits.some((h) => h.edge);
    for (const hit of every ? hits : hits.slice(0, 1)) {
      found.push({
        id: entry.id,
        level: entry.level,
        category: entry.category,
        avoid: entry.avoid,
        line: lineAt(hit.from),
        found: entry.min && !every ? `${hits.length}회` : hit.found.slice(0, 60),
        fix: entry.fix,
        except: entry.except ?? '',
        edge,
      });
    }
  }
  return found.sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level) || a.line - b.line);
}

function needsRewrite(errors, warns, mode, length) {
  if (errors.length) return true;
  if (mode === 'answer') return false;
  if (mode === 'draft') return length <= LONG_TEXT_CHARS ? warns.length > 0 : new Set(warns.map((f) => f.category)).size >= 2;
  return new Set(warns.map((f) => f.id)).size >= 2;
}

export function judge(findings, { mode = 'answer', length = 0, kind = 'none' } = {}) {
  const isStrict = kind === 'feeling';
  const isLongAnswer = mode === 'answer' && length > LONG_TEXT_CHARS;
  const errors = findings.filter((f) => (f.level === 'error' || (isStrict && f.level === 'warn' && !NOTE_ONLY.has(f.category)))
    // 긴 답의 틀 제목은 통째로 다시 쓰게 하지 않고 다음 턴에 알린다
    && !(isLongAnswer && f.category === 'label'));
  const warns = findings.filter((f) => f.level === 'warn');
  let rewrite = needsRewrite(errors, warns, mode, length);
  // 긴 답을 첫 문장이나 끝 문장 하나 때문에 통째로 되풀이하는 비용이 더 크다
  if (rewrite && isLongAnswer && errors.length === 1 && errors[0].edge) rewrite = false;
  return { rewrite, note: !rewrite && findings.length > 0 };
}

export function readBlock(markdown, name) {
  const m = new RegExp(`<!--\\s*voice:${name}\\s*-->([\\s\\S]*?)<!--\\s*/voice:${name}\\s*-->`).exec(String(markdown ?? ''));
  return m ? m[1].trim() : '';
}

export { classifyRequest, draftOf } from './request.mjs';
