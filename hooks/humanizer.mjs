#!/usr/bin/env node
import { chmodSync, lstatSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import * as nodeModule from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

nodeModule.enableCompileCache?.();

const SKILL_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'skills/natural-voice');
const STATE_DIR = join(tmpdir(), 'power-humanizer');
const STATE_TTL_MS = 24 * 60 * 60 * 1000;
const PROMPT_CHARS = 8000;
const MAX_SHOWN = 5;
const MAX_NOTED = 3;
const MAX_SENT = 20;
const MAX_DEPTH = 5;
const SEND_TOOL = /(?:send|post|reply|comment|draft|publish|message|pull_?request|issue)/i;
const SEND_FIELDS = new Set(['text', 'body', 'message', 'messages', 'content', 'comment', 'subject', 'title', 'caption', 'description', 'markdown', 'htmlbody', 'commentbody', 'markdown_text']);
const WITH_BRIEF = new Set(['write', 'edit', 'check', 'feeling']);
const DRAFT_KINDS = new Set(['write', 'edit']);
const keepsSignature = () => process.env.HUMANIZER_KEEP_SIGNATURE === '1';

const core = () => import('../lib/scan.mjs');
const emit = (value) => process.stdout.write(`${JSON.stringify(value)}\n`);
const context = (hookEventName, additionalContext) => emit({ hookSpecificOutput: { hookEventName, additionalContext } });
const readText = (path) => { try { return readFileSync(path, 'utf8'); } catch { return ''; } };

// 공용 임시 폴더라 남이 만든 폴더나 링크에는 쓰지 않는다. 사용자의 글이 들어가 권한을 좁힌다
function stateDir() {
  mkdirSync(STATE_DIR, { recursive: true, mode: 0o700 });
  const info = lstatSync(STATE_DIR);
  if (!info.isDirectory() || (process.getuid && info.uid !== process.getuid())) throw new Error('state dir');
  chmodSync(STATE_DIR, 0o700);
  return STATE_DIR;
}

const SENT = '.sent';
const statePath = (sessionId, part = '') => join(STATE_DIR, `${String(sessionId ?? '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 80) || 'default'}${part}.json`);

function loadState(sessionId, part) {
  try { return JSON.parse(readText(statePath(sessionId, part))) ?? {}; } catch { return {}; }
}

function saveState(sessionId, state, part) {
  try {
    stateDir();
    const path = statePath(sessionId, part);
    writeFileSync(path, JSON.stringify(state), { mode: 0o600 });
    chmodSync(path, 0o600);
    return true;
  } catch {
    return false;
  }
}

function dropOldStates() {
  try {
    const dir = stateDir();
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (Date.now() - lstatSync(path).mtimeMs > STATE_TTL_MS) unlinkSync(path);
    }
  } catch { /* 지우지 못한 파일은 다음 세션에서 다시 시도한다 */ }
}

async function onSessionStart() {
  dropOldStates();
  const { readBlock } = await core();
  const block = readBlock(readText(join(SKILL_DIR, 'SKILL.md')), 'core');
  if (block) context('SessionStart', block);
}

async function onPrompt(input) {
  if (typeof input.prompt !== 'string') return;
  const { classifyRequest, readBlock } = await core();
  const before = loadState(input.session_id);
  const { kind, situation, carried = false } = classifyRequest(input.prompt, { previous: before.drafted });
  // 이어 고치는 말에는 앞에서 부탁한 이모지, 음슴체, 약속도 아직 살아 있다
  const prompt = (carried ? `${before.prompt ?? ''}\n${input.prompt}` : input.prompt).slice(-PROMPT_CHARS);
  saveState(input.session_id, { prompt, kind, situation, carried, drafted: before.drafted, rewritten: false });
  const parts = [];
  if (before.note) parts.push(before.note);
  if (WITH_BRIEF.has(kind) && !carried) {
    const brief = situation ? readBlock(readText(join(SKILL_DIR, 'references', `${situation}.md`)), 'brief') : '';
    if (brief) parts.push(brief);
    parts.push('자세한 기준은 `power-humanizer:natural-voice` 스킬에 있다.');
  }
  if (parts.length) context('UserPromptSubmit', parts.join('\n\n'));
}

async function check(text, mode, { prompt: request = '', kind, situation } = {}) {
  const { scanVoice, judge } = await core();
  const findings = scanVoice(text, { mode, request, situation }).filter((f) => !(keepsSignature() && f.category === 'sign'));
  return { findings, ...judge(findings, { mode, length: text.length, kind }) };
}

const describe = (f) => `- 「${f.found.replace(/\s+/g, ' ')}」: ${f.avoid}. ${f.fix}${f.except ? ` (그대로 두는 경우: ${f.except})` : ''}`;
const noteOf = (findings) => `지난 답에 이런 버릇이 있었다: ${findings.slice(0, MAX_NOTED).map((f) => `${f.avoid}(「${f.found.replace(/\s+/g, ' ')}」)`).join(', ')}.`;

async function review(text, state) {
  const { draftOf } = await core();
  const found = DRAFT_KINDS.has(state.kind) ? draftOf(text, state) : null;
  const parts = found ? [[found.draft, 'draft'], [found.rest, 'answer']] : [[text, 'answer']];
  const results = [];
  for (const [part, mode] of parts) if (part) results.push(await check(part, mode, state));
  const findings = results.flatMap((r) => r.findings);
  const rewrite = results.some((r) => r.rewrite);
  return { findings, rewrite, note: !rewrite && findings.length > 0, drafted: found ? { kind: state.kind, situation: state.situation } : undefined };
}

async function onStop(input) {
  const text = input.last_assistant_message;
  if (typeof text !== 'string' || !text.trim()) return;
  const state = loadState(input.session_id);
  const { findings, rewrite, note, drafted } = await review(text, state);
  const block = rewrite && !state.rewritten;
  const changed = block || note || rewrite || JSON.stringify(drafted) !== JSON.stringify(state.drafted);
  if (!changed) return;
  const next = { ...state, drafted, rewritten: state.rewritten || block, note: block || !findings.length ? undefined : noteOf(findings) };
  // 막은 것을 적지 못하면 되풀이해 막을 수 있어 통과시킨다
  if (!saveState(input.session_id, next) || !block) return;
  const shown = findings.filter((f) => f.level !== 'info').slice(0, MAX_SHOWN);
  emit({
    decision: 'block',
    reason: [
      '방금 답에 말투 기준에 걸린 곳이 있다.',
      ...shown.map(describe),
      '고친 답만 다시 쓴다. 고쳤다는 말이나 사과는 붙이지 않는다. 바꾸지 않아야 할 이유가 있으면 그대로 둬도 된다.',
    ].join('\n'),
  });
}

function sendTexts(value, key, depth, out) {
  if (depth > MAX_DEPTH) return out;
  if (typeof value === 'string') { if (SEND_FIELDS.has(key.toLowerCase())) out.push(value); }
  else if (Array.isArray(value)) value.forEach((v) => sendTexts(v, key, depth + 1, out));
  else if (value && typeof value === 'object') Object.entries(value).forEach(([k, v]) => sendTexts(v, k, depth + 1, out));
  return out;
}

const deny = (reason) => emit({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } });

async function onPreTool(input) {
  const [, , ...tool] = String(input.tool_name ?? '').split('__');
  if (!SEND_TOOL.test(tool.join('__'))) return;
  const text = sendTexts(input.tool_input, '', 0, []).join('\n\n');
  if (!text.trim()) return;
  const state = loadState(input.session_id);
  const { findings, rewrite } = await check(text, 'send', { prompt: state.prompt });
  const signs = findings.filter((f) => f.id === 'sign-trailer');
  if (signs.length) {
    deny(['[power-humanizer] 보내는 글에 AI 서명이 있다. 지우고 다시 보낸다.', ...signs.slice(0, MAX_SHOWN).map(describe)].join('\n'));
    return;
  }
  if (!rewrite) return;
  const { createHash } = await import('node:crypto');
  const hash = createHash('sha256').update(text).digest('hex').slice(0, 16);
  const { sent = [] } = loadState(input.session_id, SENT);
  if (sent.includes(hash) || !saveState(input.session_id, { sent: [...sent, hash].slice(-MAX_SENT) }, SENT)) return;
  deny([
    '[power-humanizer] 보내는 글에 말투 기준에 걸린 곳이 있다. 고쳐서 다시 보낸다. 그대로 보내야 하면 같은 글로 한 번 더 부르면 통과한다.',
    ...findings.filter((f) => f.level !== 'info').slice(0, MAX_SHOWN).map(describe),
  ].join('\n'));
}

const HANDLERS = { SessionStart: onSessionStart, UserPromptSubmit: onPrompt, Stop: onStop, PreToolUse: onPreTool };

try {
  if (process.env.HUMANIZER_OFF !== '1') {
    const input = JSON.parse(readFileSync(0, 'utf8'));
    await HANDLERS[input?.hook_event_name]?.(input);
  }
} catch {
  // 훅이 실패해도 대화를 막지 않는다
}
