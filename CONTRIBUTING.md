# 기여 안내

```sh
npm test          # 형식 검사와 단위 테스트
npm run validate  # 형식 검사만
npm run zip       # claude.ai에 올리는 ZIP
```

Node.js 22 이상이면 되고 설치할 패키지는 없습니다.

## 빠진 버릇을 더할 때

규칙은 `lib/tells.json`에 있고 설명은 `skills/natural-voice/references/tells.md`에 있습니다. 규칙을 더하면 두 곳을 같이 고칩니다.

- 실제로 나온 글에서 가져옵니다. 이슈나 PR에 어떤 부탁에서 어떤 모델이 낸 문장인지 적어 주세요.
- 사람도 그대로 쓰는 말이면 규칙으로 만들지 않습니다. 되풀이되거나 하는 일이 없을 때만 걸리게 합니다.
- `except`에 그대로 두는 경우를 적습니다. 예외를 떠올릴 수 없으면 너무 넓은 규칙일 때가 많습니다.
- `examples.bad`에 걸려야 하는 문장, `examples.ok`에 걸리면 안 되는 문장을 적습니다. `npm test`가 둘 다 확인합니다.

사람이 쓴 글이 잘못 걸렸다는 제보도 새 규칙만큼 도움이 됩니다.

## 스킬을 고칠 때

- `SKILL.md`의 `voice:core` 구간과 상황 문서의 `voice:brief` 구간은 훅이 그대로 읽어 넣습니다. 짧게 유지합니다.
- `SKILL.md`는 200줄, `description`은 160자를 넘지 않습니다.
- 한 문항만 나아지는 문구를 더하지 않습니다. 평가 문항의 내용을 스킬의 보기로 가져오지도 않습니다. 재는 방법은 [docs/evaluation.md](docs/evaluation.md)에 있습니다.
- 한국어 스킬이 정본입니다. 뜻이 바뀌면 [docs/skill.en.md](docs/skill.en.md)도 맞춥니다.
- 다른 사람의 글을 예문으로 쓸 때는 출처와 허락을 확인합니다. 개인정보가 든 글은 받지 않습니다.

## 버전

`package.json`, `.claude-plugin/`, `.codex-plugin/`의 버전과 `CHANGELOG.md`의 항목이 같아야 합니다. `npm run validate`가 확인합니다.

## 데모

README 그림은 `demos/readme.mjs`가 SVG로 그립니다. [Pretendard](https://github.com/orioncactus/pretendard) OTF 글꼴이 필요하고, 공유 이미지를 찍을 때 Chrome을 씁니다.

```sh
cd demos && npm install
PRETENDARD_DIR=<글꼴 폴더> CHROME_PATH=<Chrome 실행 파일> node readme.mjs
```
