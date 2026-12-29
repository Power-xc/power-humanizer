import { fenceBlocks } from './markdown.mjs';
const HEAD_CHARS = 4000;
const ASK_CHARS = 200;
const FOLLOW_UP_CHARS = 160;
const REPORT_CHARS = 1500;
const DRAFT_KINDS = ['write', 'edit'];
const LONG_SITUATIONS = new Set(['longform', 'social', 'ads']);
const none = { kind: 'none', situation: null };

const any = (...parts) => new RegExp(parts.join('|'), 'iu');
const G = '(?<![가-힣])';
const E = '(?![가-힣])';
const COUNT = '(?:하나|(?:한|두|세|네|다섯|\\d+)\\s*(?:줄|개|문장|문단|가지|마디|편))';

const SYSTEM_PREFIX = /^<(?:task-notification|system-reminder|agent-message|command-|local-command|bash-)|^\[Request interrupted|^\[SYSTEM NOTIFICATION|^Caveat:|^This session is being continued/;
const PASTE = /<pasted_content[^>]*>[\s\S]*?(?:<\/pasted_content[^>]*>|$)/g;
const QUOTED = /```[\s\S]*?```|「[^」]*」|"[^"\n]{8,}"|(?<![A-Za-z])'[^'\n]{8,}'|“[^”]{4,}”|‘[^’]{4,}’/g;

// 글이 아니라 코드와 화면을 다루는 말. ALWAYS 는 글 이름이 함께 있어도 코드 일이다
const CODE_ALWAYS = any('커밋', '푸시', 'README', 'CHANGELOG', 'CLAUDE\\.md', '주석', '(?:에러|오류|로그|알림|토스트)\\s*메[시세]지', '버튼', '토글', '플레이스홀더', '페이지네이션', '(?<![A-Za-z])(?:API|SQL|csv|json)(?![A-Za-z])', '(?:기능|컴포넌트|화면|모달|API|엔드포인트|스키마|테이블)[^.\\n]{0,12}(?:구현|추가|만들|붙여|고쳐|수정)',
  '(?:발송|전송|표시|노출|작동|동작|저장|업로드|정렬|연결|이동|로딩|호출|출력)\\s?(?:되|하)(?:게|도록)', '(?:메일|문자|본인|휴대폰|전화)\\s*인증', '번역\\s*키', '리뷰[^.\\n]{0,12}반영',
  '[\\w./-]+\\.(?:mjs|cjs|jsx?|tsx?|py|go|rs|java|kt|swift|json|ya?ml|toml|mdx?|sh|css|html|vue|svelte|sql)(?![A-Za-z])');
const CODE_WORD = any('코드', '함수', '변수', '버그', '컴포넌트', '테스트', '스크립트', '리팩', '브랜치', '빌드', '타입', '에러', '오류', '배포', '서버', '쿼리', '정규식', '화면', '디자인', '레이아웃', '애니메이션', '스타일', '훅', '설계', '자동화', '로직', '스키마', '스킬', '하네스', '플러그인', '프롬프트', '기획서', '명세', '구현', '기능', '연동', '(?<!상세\\s?)페이지', '피그마', '코멘트', '아이콘', '이미지', '링크', '그리드', '폰트', '발송', '목록', '정렬', '업로드', '알림', '로딩', '템플릿', '인증', '스크롤', '캐시', '필터링', '짰(?:는데|어|다)', '왜\\s*안\\s*(?:되|돼)', '안\\s*(?:가|떠)(?![가-힣])', '모달', '임베드', '배너', '너비', '폭(?![가-힣])', '간격', '여백', '위치',
  '(?<![A-Za-z])(?:API|DB|SQL|PR|CI|UI|UX|repo|bug|code|function|component|commit|refactor|endpoint|schema|script|unit test)(?![A-Za-z])');
const HANDLING = any('열어', '띄[워어]', '켜', '첨부', '전송', '보냈', '보냇', '넣었', '왔', '온\\s*거', '오는데', '안\\s*(?:와|오)', '기다', '폴더', '저장', '다운로드');

const MESSAGE = '(?:메일|메[시세]지|메신저|슬랙|카톡|단톡|디엠|DM|문자|쪽지)';
const SITUATIONS = [
  ['languages', any('번역', '(?:영어|영문|일본어|일어|중국어|베트남어|외국어|한국어|한글|우리말)(?:로|\\s*문장|\\s*메일|\\s*버전)', '\\btranslate\\b', '병기', '翻訳', '訳して')],
  ['social', any('(?:인스타|스토리|릴스|스레드|피드)[^.\\n]{0,12}(?:공지|안내)')],
  ['work', any('리뷰[^.\\n]{0,15}답(?:글|변)', '답글[^.\\n]{0,15}리뷰', '별점', MESSAGE, `${G}톡${E}`, `${G}공지`, '안내\\s*(?:문|글)', '사과(?:문|\\s*글|\\s*메)', '(?:주간|월간|일일|업무|결과)\\s*보고', '보고(?:서|\\s*글|용(?![가-힣])|\\s*올릴|할\\s*(?:글|말|문장|내용))', '(?:팀장|대표|부장|상사|교수)[^.\\n]{0,10}보고(?:할|드릴)', '지원\\s*(?:동기|서)', '자기\\s?소개서', '자소서', '이력서', '롤링\\s?페이퍼', '팀(?:장|원)[^.\\n]{0,20}(?:말|메[시세]지)', `${G}(?:답장|회신|답변)`, '거래처', '가정통신문', '(?:팀|사내|전사|부서)\\s*(?:채널|게시판|위키)', '공유할\\s*(?:글|문구|문장|내용)', '(?<!서비스\\s?)기획안', '제안서', '계획안')],
  ['longform', any('블로그', '에세이', '칼럼', '뉴스레터', '수필', '회고\\s*글', '독후감', '기고')],
  ['ads', any('광고', '카피(?!\\s*(?:계정|시드|트레이딩))', '상세\\s?페이지', '홍보', '소개\\s?(?:글|문|문구)', '상품\\s?(?:설명|소개)', '가게\\s?소개', '슬로건', '전단', '현수막', '판매\\s?글', '메뉴판', '포스터', '간판', '팻말')],
  ['social', any('인스타', '릴스', '쇼츠', '유튜브', '브이로그', '카페에\\s*올', '스토리(?!\\s*라인)', '캡션', '댓글', '후기', '게시글', '게시물', '협찬', '트윗', '스레드', '커뮤니티', '자기\\s?소개(?!서)', '프로필', '나눔\\s?글', '모집\\s?글', `${G}당근${E}`, '한\\s*줄\\s*평', '리뷰(?!\\s*(?:해|좀|부탁))')],
  ['work', any('인사말', '축사', '환영사', '연설문', '훈화', '조의', '공지', '안내', '주례', '초대(?:장|글)', '편지', '스피치', '발표\\s?(?:문|대본)', '대본', '인사\\s*(?:글|메)', '요약')],
];
const PASTED_WORK = any('(?:부장|과장|팀장|대표|사장|선생|교수|고객|담당자)님', '안녕하세요');
const TEXT = any('(?:소개|설명|안내|사과|감사|홍보|판매|모집|나눔|추천|인사|축하|위로|기념|회고)\\s?(?:글|문구|문(?![가-힣]))', '(?:글|문장)\\s*(?:하나|좀)', '캡션', '카피(?!\\s*(?:계정|시드|트레이딩))', '슬로건', '멘트', '인사말', '축사', '주례사', '환영사', '추천사', '훈화', '연설문', '나레이션', '내레이션', '안내\\s*방송', '팻말', '포스터', '메뉴판', '출마의\\s*변', '조의', '청첩', '대본', '원고', '초대장', '편지', '덕담', '한마디', '부제', '자소서', '자기\\s?소개', '지원\\s?동기', '포부', '추천서', '사유서', '경위서', '시말서', '가정통신문', '전단', '현수막', '모집\\s*공고', '에세이', '수필', '칼럼', '독후감', '한\\s*줄\\s*평', '후기(?:글)?', '감사\\s*인사', '(?:적을|붙일|남길|할|보낼)\\s*말', '(?:한|두|세|네|몇|\\d+)\\s*줄(?!씩)');
const PLACE = /에(?:다|다가)?\s*(?:[가-힣]+\s*)?(?:올릴|올리려|붙일|붙이려|적을|남길|남기려|실을|들어갈|넣을|보낼|보내려|걸\s|낼\s*(?:건|글))|올리면서|(?:한테|에게|께)\s*(?:고맙|미안|죄송|축하)/u;
const QUESTION = /(?:까|까요|나요|가요|은가|는가|인가|한가|같아|이야|려나|지|니)\s*[?？]?\s*$|[?？]\s*$/u;
const GENERIC = any(`${G}글(?![자꼴])`, '문장', '문구', '멘트', `${G}말투`, '자막', '본문', '원고', '제목', '소감', '첫마디');

const WRITE = any('써\\s?(?:줘|주|줄|드려|봐|바|라|놔|놓|달|볼까|보자)', '쓸까', '쓰자', '작성', '초안', '적어\\s?(?:줘|주|봐|놔)', '지어\\s?(?:줘|주|봐)', '만들어\\s?(?:줘|주)');
const MAKE = /만들어\s?(?:줘|주)/u;
const TEXT_NAME = '(?:글|문장|문구|멘트|카피|제목|캡션|한마디|예시|인사말|메일|메[시세]지|답장|답변|공지|안내문)';
const CUE = any(WRITE.source, '뽑아\\s?(?:줘|주|봐)', '생각해\\s?(?:줘|주|봐)', `${TEXT_NAME}\\s*(?:좀\\s*)?추천`, '(?<!확인\\s*)부탁(?!해서)', '필요(?:해|함|한데|합니다)', '(?:^|[\\s가-힣])ㄱ+(?![가-힣ㄱ-ㅎ])', '막(?:힘|혀|혔)', '꼴로',
  '(?:붙일|올릴|보낼|적을|쓸|넣을|할|남길)\\s*(?:[가-힣]+\\s*){0,2}(?:글|말|문구|문장|멘트|인사|카피|캡션|공지)', `${TEXT_NAME}\\s*(?:${COUNT}|좀\\s*(?:$|[.!~]))`,
  '뭐라고?\\s*(?:해|하지|할|보내|답|쓰|써|적)', '(?:뭐|어떻게)\\s*(?:보내|답|쓰|써|적|달)', '쓰면\\s*(?:좋|될|돼)', '써야\\s*(?:해|돼|할까|하나)', '(?:하나만|줄만)\\s*$');
const WRITE_ALONE = /써\s?(?:줘|주|달|봐|놔)|초안/u;
const TO_PERSON = /(?:한테|에게|께)\s*(?:보낼|줄|할|드릴|쓸)/u;
const TUNE = any('압축', '간추', '변환', '재배열', '[가-힣]\\s*컷', '덜어', '낮춰', '풀어\\s?(?:줘|주)', '잘라\\s?(?:줘|주)', '손질', '바로\\s?잡', '지워\\s?(?:줘|주)', '걷어', '나눠\\s?(?:줘|주)', '정정', '정리\\s*좀', '분량', '영작', '고쳐', '고치', '다듬', '바꿔', '바꾸', '수정', '줄여', '늘려', '손\\s?(?:봐|보)', '교정', '첨삭', '윤문', '번역', '통일', '맞춤법', '오타', '띄어쓰기', '(?:영어|영문|일본어|일어|중국어|한국어|한글|우리말)로(?:도)?\\s*(?:해|옮|써|말|부탁|뽑|[:：])', '절반으로', '빼고', '정리해\\s?(?:줘|주)',
  '너무\\s*(?:길|짧|딱딱|오글|세|어려|가벼|무거)', '(?:덜|더|좀|조금)\\s*(?:[가-힣]+\\s*){1,3}게(?:만)?\\s*(?:$|[.!~]|좀|해|부탁|가자|만들)', '[가-힣]+(?:하게|스럽게|럽게|갑게|있게)(?:만)?\\s*(?:좀\\s*)?(?:해\\s?(?:줘|주)|부탁)');
const VOICE_WORDS = any('(?<![A-Za-z])AI\\s*(?:티|말투|냄새|문구|같은\\s*(?:말|글|문구|표현)|스러운\\s*(?:말|글|문구|표현|느낌))', '내\\s*말투(?:로|처럼)', '사람이\\s*쓴\\s*(?:것|거|듯)');
const CHECK = any('어때', '어떤가', '검토해', '(?<!손\\s?)봐\\s?(?:줘|주|바)', '괜찮(?:아\\?|을까|은지|나\\?|나요|아요)', '이상(?:해|한\\s*데|한가)', '(?:올려|보내)도\\s*(?:돼|되|될까)', '별로(?:인가|야|지|임)', '식상', '어색(?:한지|해\\?|한가)', '의견', '평가', '보이는지', '보(?:임|여)\\s*\\?', '이거[^.\\n]{0,14}(?:해|야|지|까)\\s*\\?\\s*$');
const FEELING = any('힘들', '속상', '슬프', '슬퍼', '우울', '외로', '무서', '무섭', '불안(?!정)', '화(?:가\\s*)?나', '짜증', '지쳤', '지친', '죽겠', '죽을\\s*(?:것|거)', '눈\\s*빠지', '피곤', '눈물', '울었', '무지개다리', '손에\\s*안\\s*잡', '막막', '서운', '서럽', '억울', '허탈', '현타', '번아웃', '답답', '후회', '자존감', '제자리', '귀찮(?:아|다|네)', '싫(?:다|어)\\s*(?:$|[.!ㅠ])', '잠이\\s*안', '어떡', '어쩌지', '어떻게\\s*하지', '너라면', '좀\\s*그렇(?:네|다|더라)', '고민(?:이|돼|된다|이야|\\s*중)', '못\\s*[가-힣]{1,4}겠(?:어|다)', '(?:할|될|갈)지\\s*[^.\\n]{0,20}(?:할지|말지)');

const EN_NOUN = /\b(?:e-?mail|text(?:\s+to)?|message|post|caption|reply|letter|bio|review|blog|essay|note|announcement|tweet|speech|toast|invitation|description|intro|flyer|sign|notice)\b/i;
const EN_WRITE = /\b(?:write|draft|compose|put\s+together|come\s+up\s+with|i\s+need|give\s+me|what\s+(?:should|do)\s+i\s+(?:say|write|reply))\b/i;
const EN_CODE = /\b(?:PR|pull\s+request|diff|tests?|handler|middleware|endpoint|express|component|regex|migration|parser|route)\b/i;
const EN_EDIT = /\b(?:translate|rewrite|reword|rephrase|proofread|polish|shorten|tighten|fix\s+(?:the|my)\s+(?:grammar|wording)|clean\s+(?:this|it)\s+up|make\s+[^.\n]{1,24}\s(?:sound|less|more)|sound\s+(?:more|less))\b/i;
const JA_NOUN = /文面|年賀状|掲示文|連絡文|案内文|紹介|メール|チャット|メッセージ|文章|投稿|返信|お知らせ|レビュー|ブログ|手紙|一文|スピーチ|挨拶|紹介文/;
const JA_EDIT = /直して|整えて|添削|自然に|言い換え/;
const JA_ASK = /書いて|作って|考えて|ください|ほしい|もらえ/;

const FOLLOW = any(TUNE.source, '빼', '반으로', '뽑아', '너무\\s*[가-힣]+', '같(?:애|아)', '넣어', '다시', '짧게', '길게', '말고', '대신', '그대로', '살려', '나눠', '합쳐', '추가', '존댓말', '반말', '톤', '줄로', '버전', '문단', '문장', '제목', '마지막', '이모지', '해시태그', '느낌', '[가-힣]+게\\s*(?:$|[.!~])', '\\b(?:\\w+er|again|instead|remove|add|drop|cut|less|more|keep)\\b');
const THANKS = /^(?:고마워|고맙|감사|땡큐|ㄳ|ㄱㅅ|ㅇㅋ|오케이|좋아|좋네|굿|thanks|ok)[^가-힣]*$/iu;
const FILE_WORK = any('저장', '커밋', '푸시', '폴더', '파일', '열어', '실행', '돌려', 'pdf', 'ppt');

function situationOf(text) {
  for (const [name, re] of SITUATIONS) if (re.test(text)) return name;
  return null;
}

function isProse(text) {
  return (text.match(/\p{L}/gu)?.length ?? 0) >= 6 && !/[{};]\s*$|=>|\bconst\b|<\/?[a-z]+>/m.test(text);
}

function split(text) {
  const outside = text.replace(PASTE, ' ');
  const quotes = (outside.match(QUOTED) ?? []).filter((c) => !c.startsWith('```'));
  const chunks = [...(text.match(PASTE) ?? []), ...quotes];
  const bare = outside.replace(QUOTED, ' ').trim();
  const [head, ...rest] = bare.split(/\n\s*\n/);
  const tail = rest.join('\n').trim();
  const pasted = [...chunks, tail].join(' ');
  return { bare, ask: tail && head.length <= ASK_CHARS ? head : bare, pasted: isProse(pasted) ? pasted : '', quoted: quotes.some(isProse) };
}

function classifyForeign(bare, pasted) {
  if (!/[가-힣]/.test(bare) && !EN_CODE.test(bare)) {
    if (EN_EDIT.test(bare) && (EN_NOUN.test(bare) || pasted)) return { kind: 'edit', situation: 'languages' };
    if (EN_WRITE.test(bare) && EN_NOUN.test(bare)) return { kind: 'write', situation: 'languages' };
  }
  if (/[\u3040-\u30ff]/.test(bare) && JA_NOUN.test(bare) && (JA_EDIT.test(bare) || JA_ASK.test(bare))) {
    return { kind: JA_EDIT.test(bare) ? 'edit' : 'write', situation: 'languages' };
  }
  return null;
}

function classifyText(ask, pasted, quoted) {
  const situation = situationOf(ask) ?? (TO_PERSON.test(ask) ? 'work' : null);
  if (VOICE_WORDS.test(ask) && !/스킬|훅|하네스|플러그인/.test(ask)) return { kind: 'edit', situation };
  const writes = WRITE.test(ask);
  const tunes = TUNE.test(ask);
  const text = TEXT.test(ask) || PLACE.test(ask);
  if (HANDLING.test(ask) && !writes && !tunes) return null;
  // 「공지 페이지 만들어줘」는 화면을 만드는 일이다. 글을 부르는 이름이 있을 때만 글로 본다
  const makesThing = MAKE.test(ask) && !WRITE.test(ask.replace(MAKE, '')) && !text && !GENERIC.test(ask);
  if (CODE_WORD.test(ask) && (makesThing || !(situation && (writes || CUE.test(ask))))) return null;
  const named = text || Boolean(situation) || GENERIC.test(ask);
  if (!named && !pasted && !TO_PERSON.test(ask) && !WRITE_ALONE.test(ask)) return null;
  const where = situation ?? (pasted ? situationOf(pasted) ?? (PASTED_WORK.test(pasted) ? 'work' : null) : null);
  if (!writes && !tunes && (CHECK.test(ask) || ((text || quoted) && QUESTION.test(ask)))) return { kind: 'check', situation: where };
  if (tunes && !writes) return { kind: 'edit', situation: where };
  if (writes || text || TO_PERSON.test(ask) || CUE.test(ask)) return { kind: 'write', situation: where };
  return null;
}

// 앞 답이 글만 낸 답이었으면 짧은 말은 그 글을 고치는 말로 본다. 요약은 이미 대화에 있어 다시 넣지 않는다
function classifyFollowUp(ask, previous) {
  if (!DRAFT_KINDS.includes(previous?.kind) || ask.length > FOLLOW_UP_CHARS) return null;
  if (FILE_WORK.test(ask) || CODE_WORD.test(ask)) return null;
  if (!FOLLOW.test(ask) && (QUESTION.test(ask) || THANKS.test(ask))) return null;
  const situation = situationOf(ask) === 'languages' ? 'languages' : previous.situation ?? null;
  return { kind: 'edit', situation, carried: true };
}

export function classifyRequest(prompt, { previous } = {}) {
  if (typeof prompt !== 'string') return none;
  const text = prompt.trim().slice(0, HEAD_CHARS);
  if (!text || SYSTEM_PREFIX.test(text)) return none;
  const voice = /^@voice\s+(write|edit|check)\b/.exec(text);
  if (voice) return { kind: voice[1], situation: situationOf(text.slice(voice[0].length)) };
  if (/^[/@]/.test(text)) return none;
  const { bare, ask, pasted, quoted } = split(text);
  if (CODE_ALWAYS.test(ask)) return none;
  const follow = WRITE.test(ask) || pasted ? null : classifyFollowUp(ask, previous);
  return follow ?? classifyForeign(bare, pasted) ?? classifyText(ask, pasted, quoted)
    ?? (FEELING.test(ask) && !CODE_WORD.test(ask) ? { kind: 'feeling', situation: 'talk' } : none);
}

export function looksLikeReport(text, { situation } = {}) {
  if (/`[^`\n]+`|\]\((?:https?:|\/|\.)|(?:^|[\s(])[~/][\w.-]+\/[\w./-]+/.test(text)) return true;
  if (LONG_SITUATIONS.has(situation)) return false;
  return text.length > REPORT_CHARS || (text.match(/^#{1,4}\s/gm) ?? []).length >= 2;
}

const MIN_DRAFT_CHARS = 20;
const QUOTE_LINE = /^\s{0,3}(?:>[ \t]?)+/;
const LABEL_LINE = /^[ \t]*(?:(?:[-*·•]|\d+[.)])[ \t]*)?\*\*[^*\n]+\*\*/gm;
const SS_FINAL = 20;

function splitQuoted(text) {
  const lines = text.split('\n');
  const inside = new Set();
  for (const block of fenceBlocks(lines)) {
    if (!['', 'text', 'txt'].includes(block.lang)) continue;
    for (let i = block.start; i <= block.end; i++) inside.add(i);
  }
  const draft = [];
  const rest = [];
  lines.forEach((line, i) => {
    if (inside.has(i)) { if (!/^ {0,3}(?:`{3,}|~{3,})/.test(line)) draft.push(line); }
    else if (QUOTE_LINE.test(line)) draft.push(line.replace(QUOTE_LINE, ''));
    else rest.push(line);
  });
  const joined = draft.join('\n').trim();
  return joined.length >= MIN_DRAFT_CHARS ? { draft: joined, rest: rest.join('\n').trim() } : null;
}

function reportsWork(text) {
  const first = (text.split('\n').find((line) => /[가-힣]/.test(line)) ?? '').split(/(?<=[.!?])\s/)[0].trim().replace(/[.!~]+$/, '');
  if (/(?:중(?:이에요|입니다|이야|이다)|있(?:어요|습니다))$/.test(first)) return true;
  const stem = /([가-힣])(?:습니다|어요|네요|다|어)$/.exec(first)?.[1];
  return Boolean(stem) && stem !== '겠' && (stem.charCodeAt(0) - 0xac00) % 28 === SS_FINAL;
}

export function draftOf(text, { carried = false, situation } = {}) {
  if (typeof text !== 'string' || !text.trim()) return null;
  const quoted = splitQuoted(text);
  if (quoted) return quoted;
  if (looksLikeReport(text, { situation })) return null;
  const labels = text.match(LABEL_LINE)?.length ?? 0;
  if (labels >= 1 && (carried || reportsWork(text))) return null;
  return { draft: text, rest: '' };
}
