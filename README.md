<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/hero-dark.svg">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/hero-light.svg" width="100%" alt="「내일 몇 시에 봐?」라는 물음에 제목, 번호, 한 줄 요약이 붙은 긴 답장이 온다. AI 말버릇마다 빨간 물결줄이 그어지고, 나머지가 사라지면서 「3시」만 크게 남는다. 설명하려고 지은 예문이다">
</picture>

# power-humanizer

[![CI](https://github.com/Power-xc/power-humanizer/actions/workflows/ci.yml/badge.svg)](https://github.com/Power-xc/power-humanizer/actions/workflows/ci.yml)
[![release](https://img.shields.io/github/v/release/Power-xc/power-humanizer?color=111)](https://github.com/Power-xc/power-humanizer/releases)
![format](https://img.shields.io/badge/format-Agent%20Skills-111)
[![MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

[English](README.en.md)

몇 시에 보냐고 물었는데 안내문이 왔습니다. 틀린 말은 없는데 읽자마자 AI가 쓴 줄 압니다.

power-humanizer는 AI 특유의 말투를 지우는 한국어 스킬입니다. 채팅 답변, 메일, 보고서, 공지, 번역, SNS 글까지 어디에 쓰든 됩니다. 말투를 따로 부탁할 필요 없이 평소처럼 쓰면 됩니다.

### [내 글에 빨간 줄 쳐 보기 →](https://power-xc.github.io/power-humanizer/)

글을 붙여 넣으면 AI 티 나는 데에 빨간 줄을 쳐 줍니다. 설치할 것도 없고, 넣은 글은 브라우저 밖으로 나가지 않습니다.

설치는 한 줄입니다. Claude Code, Codex, Cursor, Gemini CLI, Copilot에서 됩니다.

```sh
npx skills add Power-xc/power-humanizer
```

터미널이 낯설면 [ZIP을 내려받아](https://github.com/Power-xc/power-humanizer/releases/latest/download/natural-voice.zip) claude.ai 설정의 스킬 화면에 올리면 됩니다.

**재미있거나 쓸모 있었다면 오른쪽 위 ⭐ Star를 꼭 눌러 주세요.** 스타가 늘수록 같은 고민을 하는 사람이 이 스킬을 찾기 쉬워집니다.

## AI에게 말을 걸면 생기는 일

### 푸념했더니 상담이 시작된다

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/excel-dark.svg">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/excel-light.svg" width="100%" alt="오늘 하루종일 엑셀만 했다는 말에 AI는 따뜻한 수건을 권하고 함수로 줄여 주겠다고 한다. 스킬을 켜면 하루 종일 엑셀이면 눈 빠질 만하지, 무슨 작업이었길래 그렇게 붙들고 있었어 하고 답한다">
</picture>

눈 아프다고 했지 고쳐 달라고 한 적은 없습니다.

### 회의가 한 시간 밀렸을 뿐인데 공지문이 온다

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/meeting-dark.svg">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/meeting-light.svg" width="100%" alt="회의 시간이 바뀌었다고 알려 달라는 부탁에 AI는 확성기 이모지와 제목, 확인 부탁을 붙인다. 스킬을 켜면 내일 회의 시간이 10시에서 11시로 바뀌었어요, 회의실은 그대로 3층이에요 두 문장이다">
</picture>

확성기에 「일정 확인 부탁드립니다」까지 붙은 글을 팀 채팅방에 올리면 다들 AI가 쓴 줄 압니다.

### 고맙다는 말에 내가 안 한 다짐이 들어간다

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/farewell-dark.svg">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/farewell-light.svg" width="100%" alt="팀장님 롤링페이퍼를 부탁하자 AI는 용기가 났다, 그런 선배가 되겠다는 말을 지어 넣는다. 스킬을 켜면 신입 때 제가 실수한 날 같이 야근해 주셨던 거 기억하고 있어요, 그때 정말 감사했습니다로 끝난다">
</picture>

같이 야근해 주셨다고만 적었는데 용기가 났고, 좋은 선배가 되겠다는 약속까지 했습니다. 받는 분은 내가 쓴 말인 줄 압니다.

세 장면 모두 Claude Sonnet 5.6이 실제로 낸 답입니다. 빨간 줄은 부탁하지 않았는데 들어간 말에 그었습니다.

## 어디서 많이 본 말

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/phrases-dark.svg">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/phrases-light.svg" width="100%" alt="핵심은 세 가지입니다, 좋은 질문이에요, 단순히 기록을 넘어, 결론부터 말씀드리면, 한 줄 요약, 직접 센 값입니다 같은 AI 말투가 하나씩 켜지며 빨간 물결줄이 그어진다">
</picture>

이런 말은 이렇게 바뀝니다. 설명하려고 지은 예문입니다.

| AI가 쓴 말 | 고친 말 |
| --- | --- |
| 좋은 질문이에요! 반품은 7일 안에 가능합니다. | 반품은 7일 안에 하시면 됩니다. |
| 핵심은 세 가지입니다. 가격, 위치, 주차입니다. | 가격과 위치, 주차를 보면 됩니다. |
| 고객 응대를 두 갈래로 나눴습니다. 전화와 채팅입니다. | 고객 응대를 전화와 채팅으로 나눴습니다. |
| 이번 달 매출은 회복 신호로 읽힙니다. | 이번 달 매출을 보면 회복되는 것 같습니다. |
| 직접 센 값은 12개입니다. | 세어 보니 12개였습니다. |
| 단순한 카페를 넘어 동네의 쉼터가 됩니다. | 동네 사람들이 쉬었다 가는 카페입니다. |
| 비가 와서 아쉬웠지만, 그래서 더 특별한 하루였습니다. | 비가 와서 아쉬웠습니다. |

사람도 쓰는 말이라 한 번 나왔다고 고치지는 않습니다. 되풀이되거나 빼도 뜻이 그대로일 때 고칩니다.

## 어디에 쓰든 평소처럼 부탁하면 됩니다

| 하고 싶은 일 | 하는 말 |
| --- | --- |
| 물어보기 | 환율이 오르면 왜 주식이 떨어져? |
| 고민 말하기 | 연봉은 20% 오르는데 출퇴근이 왕복 3시간이야. 이직할까? |
| 메일 쓰기 | 거래처에 납품 이틀 늦어진다고 메일 써줘. 새 납품일은 12일 |
| 보고하기 | 이번 달 문의 320건, 지난달 410건. 팀장한테 보고할 글 써줘 |
| 번역하기 | 이 영어 공지 한국어로 옮겨줘 |
| SNS에 올리기 | 아빠랑 낚시 갔는데 한 마리도 못 잡고 컵라면만 세 개 먹고 옴. 올릴 글 써줘 |
| 고치기 | 이 글 AI 티 나는 데만 고쳐줘 |
| 내 말투로 쓰기 | 예전에 쓴 글 세 개 붙일게. 내 말투로 써줘 |
| 오타만 보기 | 오타만 봐줘 |
| 의견만 듣기 | 어디가 AI 같은지만 알려줘. 고치지는 마 |

Claude Code에서는 플러그인으로 설치하면 더 좋습니다. 답이 나온 뒤 AI 티가 남았는지 한 번 더 보고, 남았으면 다시 쓰게 합니다.

```text
/plugin marketplace add Power-xc/power-humanizer
/plugin install power-humanizer@power-humanizer
```

## 낱말만 지우면 티가 남는다

AI 흔적을 지운다는 스킬은 스타 많은 것부터 웬만큼 다 써 봤는데 만족스럽지 않았습니다. 「단순히 ~를 넘어」 같은 말을 다 지워도 글이 여전히 비슷했습니다. AI 셋에게 같은 낚시 메모를 주고 끝부분만 모아 보니 이유가 보였습니다.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/endings-dark.svg">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/endings-light.svg" width="100%" alt="같은 낚시 메모로 AI 셋이 쓴 글의 끝. 다음엔 꼭 잡아 오겠습니다, 다음엔 진짜 잡는다, 다음엔 꼭 한 마리는 잡아 오겠다고. 스킬을 켜면 낚시를 간 건지 라면을 먹으러 간 건지로 끝난다">
</picture>

낱말이 달라도 끝내는 방식이 같았습니다. 그래서 이 스킬은 낱말과 함께 글을 여는 방식, 강조하는 자리, 끝내는 방식까지 봅니다.

전체 목록은 [tells.md](skills/natural-voice/references/tells.md)에 있습니다.

## 내 말투는 남는다

농담, 음슴체, 짧게 끊는 버릇은 고치지 않습니다. 예전에 쓴 글을 두세 개 붙이고 「내 말투로 써줘」라고 하면 문장 길이와 어미, 웃음을 넣는 방식까지 맞춥니다. 「오타만 봐줘」라고 하면 오타만 봅니다. 비교표나 설치 순서처럼 나눠야 읽기 쉬운 글은 표와 번호를 그대로 씁니다.

## 60번 비교한 결과

같은 부탁을 스킬 없이 한 번, 켜고 한 번 시킨 뒤 다른 AI에게 어느 쪽인지 알리지 않고 고르게 했습니다. 60번 가운데 44번은 스킬을 켠 답이 뽑혔습니다.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/results-dark.svg">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/results-light.svg" width="100%" alt="60쌍 비교. 더 나은 답으로 뽑힘 14 대 44, 없던 일을 지어냄 31 대 0, 필요 없이 길어짐 33 대 0, 안 시킨 것을 붙임 22 대 1, 내용이 얇음 0 대 22">
</picture>

메모가 너무 짧으면 지어내지 않는 만큼 글이 밋밋해질 수 있습니다. 있었던 일을 한두 가지 더 적어 주면 나아집니다. 사람이 매긴 점수는 아직 없습니다.

## 더 알아보기

<details>
<summary><b>글 한 편에 표시해 보면</b></summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/anatomy-dark.svg">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/anatomy-light.svg" width="100%" alt="지은 예문 한 편에 표시한 버릇 일곱 군데. 부탁하지 않은 제목, 앞세우는 표현, A가 아니라 B, 셋으로 묶기, 번역투 위로, 다짐으로 맺기, 시키지 않은 해시태그">
</picture>

설명하려고 지은 예문입니다.

</details>

<details>
<summary><b>긴 글은 어떻게 달라지나: SNS 글, 리뷰 답글, 팀 공지</b></summary>

모두 Claude Sonnet 5.6이 실제로 낸 답입니다. 리뷰 답글과 팀 공지의 후는 1.0.0을 다듬기 전 버전에서 나왔습니다.

**SNS 글**: 아빠랑 낚시 갔는데 한 마리도 못 잡고 컵라면만 세 개 먹고 옴

<table>
<tr><th width="50%">전</th><th width="50%">후</th></tr>
<tr><td>

🎣 오늘의 조과 : 0마리

아빠랑 낚시 다녀왔는데<br>물고기는 구경도 못 하고<br>컵라면만 세 개 클리어 🍜🍜🍜

그래도 저수지 바람 맞으면서<br>아빠랑 멍때린 시간은 월척이었다

다음엔 진짜 잡는다<br>(컵라면은 또 챙긴다)

#낚시 #꽝 #컵라면맛집 #저수지 #아빠랑 #주말일상

</td><td>

아빠랑 저수지 낚시. 물고기는 한 마리도 못 잡았는데 컵라면은 세 개 먹고 옴<br>낚시를 간 건지 라면을 먹으러 간 건지

</td></tr>
</table>

**별점 2점 답글**: 「국물이 미지근하게 왔어요. 맛은 괜찮았는데.」

<table>
<tr><th width="50%">전</th><th width="50%">후</th></tr>
<tr><td>

안녕하세요, 고객님. 따뜻하게 드셔야 할 국밥이 미지근하게 도착했다니 정말 죄송합니다. 그런데도 맛은 괜찮았다고 말씀해 주셔서 감사해요.

포장과 배달 과정에서 온도가 떨어지지 않았는지 살펴보겠습니다. 다음에는 뜨끈한 국밥으로 드실 수 있게 신경 쓰겠습니다.

</td><td>

국물이 미지근한 상태로 도착했군요. 따뜻하게 드셔야 할 국밥을 그렇게 받으시게 해서 죄송합니다. 맛은 괜찮았다고 적어 주셔서 감사합니다.

</td></tr>
</table>

사장님이 하지 않은 약속 두 개가 빠졌습니다.

**팀 채널 공유**: 장바구니 자동 비우기 30일에서 90일로, 품절 상품은 맨 아래로, 문의 26건

<table>
<tr><th width="50%">전</th><th width="50%">후</th></tr>
<tr><td>

**[배포 안내] 장바구니 보관 기간 연장, 품절 상품 위치 변경**

지난 배포에서 장바구니 두 가지가 바뀌었습니다.

- **자동 비우기 기간: 30일 → 90일**
- **품절 상품: 목록 맨 아래에 표시**

"담아 둔 상품이 사라진다"는 문의가 이번 달에만 26건 들어와 보관 기간을 늘렸습니다.

관련 문의에 답하실 때는 바뀐 기간(90일)으로 안내해 주세요.

</td><td>

지난 배포에서 장바구니 자동 비우기 기간을 30일에서 90일로 늘렸습니다. 담아 둔 상품이 사라진다는 문의가 이번 달에만 26건 들어왔기 때문입니다. 장바구니의 품절 상품은 목록 맨 아래로 내렸습니다.

</td></tr>
</table>

</details>

<details>
<summary><b>사람 글과 세어서 비교한 수치</b></summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/counts-dark.svg">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/counts-light.svg" width="100%" alt="사람 글 2,181편과 Claude 답 5,642개 비교. 괄호 셋 이상 5%와 43%, 화살표 0.6%와 24%, 콜론으로 끝난 줄 0%와 10%, 세 가지 0.6%와 7%, 정리했습니다 0%와 6%">
</picture>

사람 글은 국민청원과 에세이이고 Claude 답은 대부분 작업 보고라서, 정확한 배수보다 차이의 크기만 봐 주세요.

</details>

<details>
<summary><b>비교 방법과 한계</b></summary>

2026년 12월 29일에 글 부탁 20개를 세 모델(Opus 5.6, Sonnet 5.6, Haiku 5.5)에 스킬 없이 한 번, 스킬을 읽힌 뒤 한 번 돌려 60쌍을 만들었습니다.

나머지 2쌍은 비겼습니다. 약한 곳은 얇은 글입니다. 메모가 짧을 때 지어내지 않으려다 밋밋해지는 경우가 있고, 특히 광고 문구와 위로하는 말에서 그렇습니다. 메모에 있었던 일을 더 적어 주면 쓸 거리가 늘어납니다. 버릇 규칙에는 스킬 없는 답의 76.7%, 스킬을 쓴 답의 3.3%가 걸렸습니다. 이 60개를 보고 만든 규칙이라 76.7%는 높게 나온 값입니다. 처음 보는 글에서는 사람 에세이 181편 가운데 2.8%, 국민청원 4,000편 가운데 2.5%, 2025년에 나온 다른 AI 글 590편 가운데 19.3%가 걸렸습니다.

비교는 1.0.0으로 했습니다. 채점도 AI가 한 번 했고, 사람이 매긴 점수는 아직 없습니다. 문항과 기준, 앞서 돌린 38문항의 결과는 [평가 문서](docs/evaluation.md)에 있습니다.

</details>

<details>
<summary><b>훅이 하는 일과 끄는 법</b></summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/docs/architecture/flow-dark.svg">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/docs/architecture/flow-light.svg" alt="부탁이 들어오면 시작 훅이 기준과 상황을 넣고, natural-voice 스킬이 상황별 문서를 읽어 글을 쓴다. 종료 훅이 버릇 규칙으로 답을 보고, 걸리면 한 번 다시 쓰게 하고 통과하면 내보낸다">
</picture>

세션을 시작하면 훅이 짧은 기준을 넣습니다. 글을 써 달라거나 고쳐 달라는 부탁이 오면 메일, 보고, 번역, 광고, SNS처럼 상황에 맞는 기준을 더하고, 답이 나온 뒤에는 규칙 54개로 버릇이 남았는지 봅니다. 걸리면 어디가 왜 걸렸는지 알려 주고 한 번만 다시 쓰게 합니다. 메일이나 메신저 도구로 글을 보내기 전에도 같은 규칙으로 보고, AI가 붙인 서명이 있으면 지우게 합니다.

훅은 모델을 따로 부르지 않고 인터넷에 연결하지도 않습니다. 이어지는 부탁을 알아보려고 방금 한 부탁을 내 컴퓨터의 임시 폴더에 적어 두고, 하루가 지난 기록은 새 세션을 열 때 지웁니다.

| 환경 변수                    | 하는 일                          |
| ---------------------------- | -------------------------------- |
| `HUMANIZER_OFF=1`            | 훅을 모두 끈다                   |
| `HUMANIZER_KEEP_SIGNATURE=1` | AI 서명은 검사하지 않고 그대로 둔다 |

</details>

<details>
<summary><b>파일 여러 개를 한 번에 검사하기</b></summary>

한 편이면 [체험 페이지](https://power-xc.github.io/power-humanizer/)가 빠르고, 파일이 여럿이면 `check`로 봅니다. 고치지는 않고 줄마다 무엇이 걸렸는지, 어떻게 고치는지, 언제 그대로 둬도 되는지 알려 줍니다. `--json`을 붙이면 다른 도구에서 읽을 수 있습니다.

```console
$ npx github:Power-xc/power-humanizer check post.md
post.md:1 [확인] 「단순히 기록을 넘어」 대조와 강조를 앞세운 굳은 문장
    앞세운 말을 빼고 말하려는 사실을 바로 쓴다
    그대로 두는 경우: 실제로 잘못 알려진 것을 바로잡을 때
post.md:5 [확인] 「다음엔 꼭 완주하겠습니다」 「다음엔」 다짐으로 맺기
    마지막 다짐을 지우고 있었던 일에서 끝낸다
    그대로 두는 경우: 부탁이나 원문에 있는 계획
```

걸렸다고 AI가 쓴 글이라는 뜻은 아닙니다. 사람이 쓴 글도 2~3%는 걸립니다.

</details>

<details>
<summary><b>새 버전으로 바꾸기</b></summary>

플러그인은 `/plugin marketplace update power-humanizer` 다음 `/plugin update power-humanizer@power-humanizer`를 실행합니다. `npx skills add`로 설치했으면 `npx skills update`를 실행합니다. `npx github:Power-xc/power-humanizer`로 설치했으면 같은 명령을 다시 실행합니다. 이때 직접 고친 스킬은 덮어쓰지 않고 알려 주며, 덮어쓰려면 `--force`를 붙입니다.

</details>

## 하지 않는 일

AI 판별기를 통과한다고 약속하지 않습니다. 사람처럼 보이려고 오타나 「ㅋㅋ」를 심지도 않습니다. 광고·협찬 표시와 AI 작성 표시처럼 남겨야 하는 표시는 지우지 않습니다.

## 함께 만들기

빠진 버릇이나 잘못 걸린 글을 보면 [이슈](https://github.com/Power-xc/power-humanizer/issues)에 그 문장을 남겨 주세요. 규칙을 더하는 방법은 [CONTRIBUTING.md](CONTRIBUTING.md)에 있습니다. 분류를 참고한 공개 저장소와 라이선스는 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)에 적었습니다.

글이 나아졌다면 [저장소 맨 위](https://github.com/Power-xc/power-humanizer)에서 ⭐ Star도 눌러 주세요.

[MIT](LICENSE)
