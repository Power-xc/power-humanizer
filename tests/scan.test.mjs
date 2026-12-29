import assert from 'node:assert/strict'
import { classifyRequest, draftOf, judge, loadTells, readBlock, scanVoice } from '../lib/scan.mjs'

const check = (cond, label) => assert.ok(cond, label)

const tells = loadTells()
for (const rule of tells.entries) {
  const mode = rule.scope[0] === 'answer' && rule.scope.includes('draft') && rule.category === 'frame' ? 'draft' : rule.scope[0]
  const hits = (text) => scanVoice(text, { mode }).some((f) => f.id === rule.id)
  for (const bad of rule.examples.bad) check(hits(bad), `${rule.id}: 나쁜 보기를 못 잡음 — ${bad}`)
  for (const ok of rule.examples.ok) check(!hits(ok), `${rule.id}: 괜찮은 보기를 잡음 — ${ok}`)
}

const ids = (text, opts) => scanVoice(text, opts).map((f) => f.id)
check(ids('소금빵 나왔어요 #소금빵 🥐', { mode: 'draft', request: '해시태그랑 이모지도 달아줘' }).length === 0, '부탁한 해시태그·이모지는 잡지 않는다')
check(ids('좋아요 🙂', { mode: 'draft', request: '이 문장 다듬어줘: 좋아요 🙂' }).length === 0, '원문의 이모지는 잡지 않는다')
check(ids('반드시 12일에 보내 드리겠습니다.', { mode: 'send', request: '반드시 12일에 보내 드리겠습니다 라고 메일 써줘' }).length === 0, '부탁 속의 약속은 잡지 않는다')
check(ids('원하시면 배포 스크립트도 돌리겠습니다.', { mode: 'answer' }).length === 0, '할 일을 적은 제안은 잡지 않는다')

check(ids('> 회의는 11시예요 🙂', { mode: 'draft' }).includes('decor-emoji'), 'draft 는 인용 안도 본다')
check(ids('```\n회의는 11시예요 🙂\n```', { mode: 'draft' }).includes('decor-emoji'), 'draft 는 이름 없는 코드 블록 안도 본다')
check(ids('```js\nconst a = "🙂"\n```', { mode: 'draft' }).length === 0, '언어가 있는 코드 블록은 건너뛴다')
check(ids('> 회의는 11시예요 🙂', { mode: 'file' }).length === 0, 'file 은 인용을 건너뛴다')
check(ids('「도움이 되셨길 바랍니다」는 빼세요.').length === 0, '「」 안은 건너뛴다')

const found = scanVoice('첫 줄\n오늘 소금빵 나왔어요 #소금빵', { mode: 'draft' })[0]
check(found.line === 2 && found.found === '#소금빵' && found.fix && found.level === 'error' && 'except' in found, `finding 모양: ${JSON.stringify(found)}`)

const warn = (id, category = id) => ({ id, category, level: 'warn' })
check(judge([warn('a')], { mode: 'draft', length: 1500 }).rewrite, '짧은 초안은 warn 하나로 다시 쓴다')
check(!judge([warn('a', 'decor'), warn('b', 'decor')], { mode: 'draft', length: 1501 }).rewrite, '긴 초안은 같은 종류의 warn 둘로는 다시 쓰지 않는다')
check(judge([warn('a'), warn('b')], { mode: 'draft', length: 1501 }).rewrite, '긴 초안도 종류가 둘이면 다시 쓴다')
for (const mode of ['send', 'file']) {
  check(!judge([warn('a'), warn('a')], { mode }).rewrite && judge([warn('a')], { mode }).note, `${mode} 는 warn 한 종류로는 다시 쓰지 않는다`)
  check(judge([warn('a'), warn('b')], { mode }).rewrite, `${mode} 는 warn 두 종류면 다시 쓴다`)
}
check(judge([warn('a')], { mode: 'answer', kind: 'feeling' }).rewrite, 'feeling 답은 warn 도 오류로 친다')
check(!judge([warn('a')], { mode: 'answer', kind: 'none' }).rewrite, '그 밖의 답은 warn 으로 다시 쓰지 않는다')
check(judge([warn('a'), warn('b')], { mode: 'answer' }).rewrite === false, '평소 답은 error 만 다시 쓴다')
check(judge([], {}).rewrite === false && judge([], {}).note === false, '걸린 것이 없으면 둘 다 아니다')

const filler = '설정 파일을 읽고 값을 확인합니다.\n'.repeat(100)
const longOne = `${filler}이상입니다. 도움이 되셨길 바랍니다.`
const longFindings = scanVoice(longOne)
const verdict = judge(longFindings, { mode: 'answer', length: longOne.length })
check(longOne.length > 1500 && !verdict.rewrite && verdict.note, `긴 답의 끝 문장 하나는 note: ${JSON.stringify(verdict)}`)
const longTwo = `좋은 질문이에요.\n${longOne}`
check(judge(scanVoice(longTwo), { mode: 'answer', length: longTwo.length }).rewrite, '긴 답도 error 둘이면 다시 쓴다')
check(judge(scanVoice('도움이 되셨길 바랍니다.'), { mode: 'answer', length: 14 }).rewrite, '짧은 답은 error 하나로 다시 쓴다')

const CASES = [
  ['낚시 다녀온 거 인스타에 올릴 글 써줘', 'write', 'social'],
  ['릴스 자막 써줘', 'write', 'social'],
  ['강릉 여행 블로그 글로 써줘', 'write', 'longform'],
  ['지갑 버린 얘기로 짧은 에세이 써줘', 'write', 'longform'],
  ['무릎 보호대 광고 문구 3개 써줘', 'write', 'ads'],
  ['1인용 밥솥 상세페이지 첫 문단 써줘', 'write', 'ads'],
  ['거래처에 납품 늦어진다고 메일 써줘', 'write', 'work'],
  ['서버 점검 공지 써줘', 'write', 'work'],
  ['우리 가게 인스타에 올릴 휴무 공지 써줘', 'write', 'social'],
  ['식당 1점 리뷰에 답글 써줘', 'write', 'work'],
  ['팀장한테 보고할 글 써줘', 'write', 'work'],
  ['이 메일 좀 다듬어줘', 'edit', 'work'],
  ['이거 한국어로 번역해줘: "We fixed a bug today and shipped it."', 'edit', 'languages'],
  ['AI 티 빼줘', 'edit', null],
  ['@voice check 블로그 글 봐줘', 'check', 'longform'],
  ['이 문장 어때?', 'check', null],
  ['키우던 강아지가 어제 무지개다리 건넜어', 'feeling', 'talk'],
  ['이직 고민인데 어떡할까', 'feeling', 'talk'],
  ['환율이 오르면 왜 주식이 떨어져?', 'none', null],
  ['README 다듬어줘', 'none', null],
  ['login.mjs 고쳐줘', 'none', null],
  ['이 함수 고쳐 써줘', 'none', null],
  ['블로그 컴포넌트 만들어줘', 'none', null],
  ['/commit 메일 써줘', 'none', null],
  ['<task-notification>메일 써줘</task-notification>', 'none', null],
  ['<agent-message from="a">공지 써줘</agent-message>', 'none', null],
  [`${'가 '.repeat(3000)}메일 써줘`, 'none', null],
  ['회원가입하면 환영 메일 발송되게 만들어줘', 'none', null],
  ['공지사항 목록 정렬이 이상해 고쳐줘', 'none', null],
  ['공지사항 페이지 만들어줘', 'none', null],
  ['리뷰 남긴 거 반영해서 고쳐줘', 'none', null],
  ['프로필 사진 업로드 안 돼 고쳐줘', 'none', null],
  ['이메일 인증 만들어줘', 'none', null],
  ['번역 키 빠진 거 고쳐줘', 'none', null],
  ['Write a post handler in express', 'none', null],
  ['무한 스크롤이 불안정해', 'none', null],
  ['힘들게 짰는데 답답하네, 이거 왜 안 되지', 'none', null],
  ['동네 카페 소개글 만들어줘', 'write', 'ads'],
]
for (const [prompt, kind, situation] of CASES) {
  const got = classifyRequest(prompt)
  check(got.kind === kind && got.situation === situation, `분류 ${prompt.slice(0, 30)} → ${got.kind}/${got.situation} (기대 ${kind}/${situation})`)
}
check(classifyRequest(undefined).kind === 'none', '입력이 없으면 none')

const PREV = { previous: { kind: 'write', situation: 'work' } }
const follow = classifyRequest('좀 더 짧게', PREV)
check(follow.kind === 'edit' && follow.situation === 'work' && follow.carried, `이어지는 짧은 말: ${JSON.stringify(follow)}`)
check(classifyRequest('좀 더 짧게').kind === 'none' && classifyRequest('고마워', PREV).kind === 'none', '앞 글이 없거나 인사면 none')

const quoted = draftOf('써 봤어요.\n\n> 내일 회의는 11시로 바뀝니다. 3층에서 봅니다.\n\n확인해 주세요.')
check(quoted.draft === '내일 회의는 11시로 바뀝니다. 3층에서 봅니다.' && quoted.rest.includes('써 봤어요') && !quoted.rest.includes('11시'), `인용 안이 글: ${JSON.stringify(quoted)}`)
check(draftOf('```\n내일 회의는 11시로 바뀝니다. 3층에서 봅니다.\n```').draft.startsWith('내일'), '이름 없는 코드 블록 안이 글')
check(draftOf('`npm test` 를 돌렸습니다.') === null, '보고는 null')
check(draftOf('메일을 보냈습니다.\n\n**받는 사람:** 김 과장\n**제목:** 납품') === null, '이름표 둘 + 한 일을 알리는 첫 문장은 null')
check(draftOf('안녕하세요.\n\n**일시:** 3일\n**장소:** 101동') !== null, '이름표가 있어도 한 일을 알리지 않으면 글')
check(draftOf('**제목:** 납품 안내', { carried: true }) === null && draftOf('**제목:** 납품 안내') !== null, '이어 고치기에서 이름표가 있으면 null')
check(draftOf('내일 뵙겠습니다.').draft === '내일 뵙겠습니다.', '나머지는 답 전체가 글')

const blog = `## 필터를 빼는 법\n\n앞 덮개를 연다. #청소\n\n## 말리는 법\n\n그늘에서 말린다.\n${'물기를 닦고 하루를 둔다. '.repeat(120)}`
check(draftOf(blog) === null, '긴 답은 보고로 본다')
check(draftOf(blog, { situation: 'longform' })?.draft === blog, '긴 글을 부탁받았으면 길고 제목이 있어도 글')
check(draftOf('글을 `posts/filter.md`에 썼습니다.', { situation: 'longform' }) === null, '파일에 쓴 뒤의 보고는 글이 아니다')
const draftIds = (text, options) => scanVoice(text, { mode: 'draft', ...options }).map((f) => f.id)
check(draftIds(blog).includes('decor-heading') && !draftIds(blog, { situation: 'longform' }).includes('decor-heading'), '블로그 글의 소제목은 세지 않는다')
check(draftIds(blog, { situation: 'longform' }).includes('decor-hashtag'), '블로그 글의 해시태그는 본다')
check(!draftIds('**제목:** 납품 안내\n\n12일에 납품합니다.').length, '메일 제목 표시는 이름표로 보지 않는다')
const titled = '# 플리마켓 제안서\n\n5월 셋째 주 토요일에 주차장 열 칸을 쓰려고 합니다.'
check(!draftIds(titled, { request: '제안서 한 장 써줘' }).length && draftIds(titled, { request: '인스타 글 써줘' }).includes('decor-heading'), '제목이 붙는 문서를 부탁받았으면 제목 줄을 둔다')
for (const [text, situation] of [['지난 배포에서 바뀐 걸 팀 채널에 공유할 글 써줘', 'work'], ['사내 위키에 올릴 프린터 연결 방법 써줘', 'work'], ['낭독 모임 기획안 한 장으로 써줘', 'work']]) {
  const got = classifyRequest(text)
  check(got.kind === 'write' && got.situation === situation, `${text}: ${JSON.stringify(got)}`)
}

// 업무 글의 본문을 앞말이나 편집자 설명으로 보지 않는다
for (const [text, request] of [
  ['요청하신 견적서를 보내 드립니다.', '거래처에 견적서 보내는 메일 써줘'],
  ['다음은 1월 배포 일정입니다.\n\n12일 결제, 20일 알림', '팀 채널에 올릴 일정 공지 써줘'],
  ['헤더 색이 시안과 다릅니다. 이 부분만 수정해 주세요.', '디자이너한테 보낼 메시지 써줘'],
  ['수량이 실제와 다르면 15일까지 회신 바랍니다.', '거래처에 명세서 보내는 메일 써줘'],
  ['12일 오전에 점검합니다.\n\n---\n문의는 총무팀 내선 201로 해 주세요.', '점검 공지 써줘'],
  ['뜨거운 물도 이렇게 쓸 수 있습니다.', '사용법 안내문 써줘'],
  ['결제 오류를 고쳤습니다. 자세한 기록은 #incident 채널에 있습니다.', '장애 공지 써줘'],
  ['같은 일이 생기지 않도록 출고 전에 두 번 검수합니다.', '사과문 써줘. 같은 일이 안 생기게 검수를 두 번 하기로 했어'],
]) check(!draftIds(text, { request }).length, `업무 글 본문을 잡았다: ${text.slice(0, 24)} → ${draftIds(text, { request })}`)
check(ids('아니요. 저는 AI라서 직접 가 본 적은 없습니다.', { request: '너 사람이야?' }).length === 0, '사람인지 물으면 AI라고 답한다')
check(ids('**결론**\n\nA가 낫습니다.', { request: '결론이랑 이유 나눠서 알려줘' }).length === 0, '나눠 달라고 한 이름표는 둔다')
for (const [label, text] of [['빈 줄', '\n'.repeat(50_000)], ['빈칸 줄', ' \n'.repeat(25_000)], ['닫지 않은 낫표', '「'.repeat(50_000)]]) {
  const began = performance.now()
  scanVoice(text, { mode: 'draft' })
  check(performance.now() - began < 3000, `${label} 5만 자를 3초 안에 본다`)
}

const labeled = '**뺀 것**: 전화번호 칸\n'
check(judge(scanVoice(labeled), { mode: 'answer', length: 100 }).rewrite, '짧은 답의 틀 제목은 다시 쓴다')
check(!judge(scanVoice(labeled), { mode: 'answer', length: 1501 }).rewrite, '긴 답은 틀 제목으로 막지 않는다')
check(ids(labeled, { request: '변경 내역 정리해줘' }).every((id) => !id.startsWith('label')), '변경 내역을 부탁하면 틀 제목을 보지 않는다')
check(ids('문장 안의 **뺀 것**은 둔다.').length === 0, '문장 속 굵은 글씨는 보지 않는다')
check(!judge(scanVoice('## 원인\n\n캐시였습니다.'), { mode: 'answer', length: 20, kind: 'feeling' }).rewrite, '과한 구조는 알리기만 한다')
check(ids(`## 원인\n\n${'가'.repeat(801)}`).every((id) => id !== 'shape-sections'), '800자가 넘으면 제목을 봐준다')

const doc = '머리\n<!-- voice:brief -->\n- 하나\n<!-- /voice:brief -->\n꼬리'
check(readBlock(doc, 'brief') === '- 하나' && readBlock(doc, 'core') === '' && readBlock(undefined, 'core') === '', 'readBlock')
