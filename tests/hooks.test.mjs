// 훅을 실제 프로세스로 띄운다. 스킬 문서는 임시 폴더의 견본을 쓴다

import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const check = (cond, label) => assert.ok(cond, label)

const work = mkdtempSync(join(tmpdir(), 'humanizer-test-'))
const copy = join(work, 'plugin')
const temp = join(work, 'tmp')
mkdirSync(temp)
for (const rel of ['hooks/humanizer.mjs', 'lib/scan.mjs', 'lib/request.mjs', 'lib/markdown.mjs', 'lib/signature.mjs', 'lib/tells.json']) {
  mkdirSync(dirname(join(copy, rel)), { recursive: true })
  copyFileSync(join(ROOT, rel), join(copy, rel))
}

function run(input, env = {}) {
  const r = spawnSync(process.execPath, [join(copy, 'hooks/humanizer.mjs')], {
    input: typeof input === 'string' ? input : JSON.stringify(input),
    encoding: 'utf8',
    env: { ...process.env, TMPDIR: temp, TEMP: temp, TMP: temp, HUMANIZER_OFF: '', HUMANIZER_KEEP_SIGNATURE: '', ...env },
  })
  check(r.status === 0, `exit 0 이어야 한다: ${r.status} ${r.stderr}`)
  return r.stdout ? JSON.parse(r.stdout) : null
}
const contextOf = (out) => out?.hookSpecificOutput?.additionalContext ?? ''
const session = (s) => ({ hook_event_name: 'SessionStart', session_id: s })
const prompt = (s, text) => ({ hook_event_name: 'UserPromptSubmit', session_id: s, prompt: text })
const stop = (s, text, extra = {}) => ({ hook_event_name: 'Stop', session_id: s, last_assistant_message: text, stop_hook_active: false, ...extra })
const send = (s, tool_input, tool_name = 'mcp__chat__send_message') => ({ hook_event_name: 'PreToolUse', session_id: s, tool_name, tool_input })

check(run(session('a')) === null, 'SKILL.md 가 없으면 아무것도 내지 않는다')
const noDoc = run(prompt('a', '거래처에 메일 써줘'))
check(contextOf(noDoc).includes('natural-voice') && !contextOf(noDoc).includes('견본'), '상황 문서가 없으면 스킬 안내만 낸다')

mkdirSync(join(copy, 'skills/natural-voice/references'), { recursive: true })
writeFileSync(join(copy, 'skills/natural-voice/SKILL.md'), '# x\n<!-- voice:core -->\n견본 기준\n<!-- /voice:core -->\n')
writeFileSync(join(copy, 'skills/natural-voice/references/work.md'), '<!-- voice:brief -->\n- 업무 견본\n<!-- /voice:brief -->\n')

const started = run(session('a'))
check(started?.hookSpecificOutput?.hookEventName === 'SessionStart' && contextOf(started) === '견본 기준', `SessionStart core: ${JSON.stringify(started)}`)

const asked = run(prompt('b', '거래처에 메일 써줘'))
check(asked?.hookSpecificOutput?.hookEventName === 'UserPromptSubmit' && contextOf(asked).includes('업무 견본'), `brief: ${JSON.stringify(asked)}`)
check(run(prompt('c', '환율이 오르면 왜 주식이 떨어져?')) === null, '낼 것이 없으면 조용하다')

const bad = '아래는 요청하신 메일 초안입니다.\n\n내일 보냅니다.'
const blocked = run(stop('b', bad))
check(blocked?.decision === 'block' && blocked.reason.includes('고쳤다는 말이나 사과는 붙이지 않는다'), `Stop block: ${JSON.stringify(blocked)}`)
check(run(stop('b', bad)) === null && run(stop('b', bad, { stop_hook_active: true })) === null, '한 턴에 한 번만 막는다')
run(prompt('b', '거래처에 메일 다시 써줘'))
check(run(stop('b', bad, { stop_hook_active: true }))?.decision === 'block', '다른 훅이 먼저 막은 턴에도 한 번은 막는다')
check(run(stop('d', '설치는 두 단계입니다.')) === null, '걸린 것이 없으면 조용하다')
check(run(stop('e', '해시태그 #낚시')) === null, '부탁이 없는 턴은 answer 로 본다')

const more = '상황을 알려 주시면 같이 좁혀 볼게요.'
run(prompt('h', '키우던 강아지가 어제 떠났어. 너무 힘들어'))
check(run(stop('h', more))?.decision === 'block', 'feeling 답의 더 알려 달라는 맺음은 막는다')
run(prompt('i', '이직하면 연봉이 올라'))
check(run(stop('i', more)) === null, '평소 답에서는 다음 턴 알림만 한다')

const report = '메일을 보냈습니다.\n\n**받는 사람:** 김 과장\n**제목:** 납품 일정'
run(prompt('j', '거래처에 메일 써줘'))
check(run(stop('j', report)) === null, '작업 보고는 draft 로 보지 않는다')
check(run(prompt('j', '좀 더 짧게')) === null, '보고 뒤의 짧은 말은 이어 고치기가 아니다')
run(prompt('k', '거래처에 메일 써줘'))
check(run(stop('k', '납품은 12일에 하겠습니다.')) === null, '걸린 것 없는 초안')
check(run(prompt('k', '좀 더 짧게')) === null, '이어 고치는 말에는 요약을 다시 넣지 않는다')
check(run(stop('k', '12일 납품. 🙂'))?.decision === 'block', '이어 고친 글도 draft 로 본다')
run(prompt('l', '거래처에 메일 써줘'))
check(run(stop('l', '적어 봤어요.\n\n> 납품은 12일에 하겠습니다. 감사합니다 🙂'))?.reason.includes('이모지'), '인용 안의 글을 draft 로 본다')

run(prompt('m', '인스타에 올릴 글 써줘. 이모지랑 해시태그도 넣어줘'))
run(stop('m', '소금빵이 오늘 처음 나왔어요 🥐\n#소금빵'))
run(prompt('m', '좀 더 짧게'))
check(run(stop('m', '소금빵 나왔어요 🥐\n#소금빵')) === null, '이어 고치는 턴에도 앞에서 부탁한 이모지와 해시태그를 둔다')
run(prompt('n', '거래처에 13일까지 반드시 보내겠다고 메일 써줘'))
run(stop('n', '안녕하세요.\n\n13일까지 반드시 보내겠습니다.'))
check(run(prompt('n', '인사말만 빼줘')) === null && run(stop('n', '13일까지 반드시 보내겠습니다.')) === null, '글의 한 부분을 부르며 고치는 말도 이어 고치기다')

run(prompt('f', '안녕'))
check(run(stop('f', '설치는 쉽다 — 명령 하나다 — 끝.')) === null, 'info 는 막지 않는다')
const noted = contextOf(run(prompt('f', '안녕')))
check(noted.includes('줄표'), `다음 답 때 한 줄로 알린다: ${noted}`)
check(run(prompt('f', '안녕')) === null, '알림은 한 번만')

const signed = send('g', { channel: 'x', text: '배포했어요\nCo-Authored-By: Claude <noreply@anthropic.com>' }) // validate-allow
for (const label of ['처음', '두 번째']) check(run(signed)?.hookSpecificOutput?.permissionDecision === 'deny', `서명은 ${label}도 deny`)
check(run(signed, { HUMANIZER_KEEP_SIGNATURE: '1' }) === null, 'HUMANIZER_KEEP_SIGNATURE=1 이면 서명 통과')
const cliche = send('g', { message: { content: [{ type: 'text', text: '소중한 의견 감사합니다. 최선을 다하겠습니다.' }] } })
check(run(cliche)?.hookSpecificOutput?.permissionDecision === 'deny', '말투에 걸리면 deny')
check(run(cliche) === null, '같은 글은 두 번째에 통과')
const labelRule = send('o', { text: 'AI가 작성했습니다. 표시를 붙여 주세요.' })
check(run(labelRule)?.hookSpecificOutput?.permissionDecision === 'deny' && run(labelRule) === null, 'AI 작성 표시는 같은 글 두 번째에 통과한다')
check(run(send('p', { body: signed.tool_input.text }, 'mcp__github__create_pull_request'))?.hookSpecificOutput?.permissionDecision === 'deny', 'PR 도구도 본다')
check(run(send('p', { text: signed.tool_input.text }, 'mcp__postgres__execute')) === null, '서버 이름에 post 가 들어도 보내는 도구가 아니다')
run(prompt('q', '거래처에 메일 써줘'))
run(stop('q', bad))
run(send('q', { text: '소중한 의견 감사합니다. 최선을 다하겠습니다.' }))
check(run(stop('q', bad)) === null, '보낸 글을 적어도 이미 막았다는 기록은 남는다')
check(run(send('g', { channel: 'AI로서', query: 'AI로서' })) === null, '글 필드가 아니면 보지 않는다')
check(run(send('g', { text: 'AI로서 답합니다' }, 'mcp__files__read')) === null, '보내는 도구가 아니면 통과')

check(run(signed, { HUMANIZER_OFF: '1' }) === null && run(session('a'), { HUMANIZER_OFF: '1' }) === null, 'HUMANIZER_OFF=1 이면 조용하다')
check(run('{깨진') === null && run('') === null && run('null') === null, '깨진 입력은 조용히 통과')
check(run({ hook_event_name: 'Stop' }) === null && run({ hook_event_name: '모름' }) === null, '모자란 입력은 통과')

const stateDir = join(temp, 'power-humanizer')
run(prompt('../../evil', '메일 써줘'))
check(readdirSync(stateDir).includes('evil.json'), '세션 이름은 안전한 글자만 쓴다')
if (process.platform !== 'win32') {
  check((statSync(stateDir).mode & 0o777) === 0o700 && (statSync(join(stateDir, 'evil.json')).mode & 0o777) === 0o600, '상태 폴더 0700, 파일 0600')
}
const old = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
utimesSync(join(stateDir, 'evil.json'), old, old)
run(session('a'))
check(!readdirSync(stateDir).includes('evil.json'), '하루 지난 상태 파일은 지운다')

rmSync(work, { recursive: true, force: true })
