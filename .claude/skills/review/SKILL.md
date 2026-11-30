---
name: review
description: hyemin.dev 블로그에서 push 전에 아직 push하지 않은 변경(글·코드)을 점검하고, 하네스(CLAUDE.md·.claude/rules·skills)에 반영할 것이 있는지 확인하는 skill. 사용자가 "푸쉬하자", "push해줘", "배포하자", "리뷰해줘", "올리기 전에 봐줘", "하네스 업데이트할 거 있어?" 등을 말할 때 push보다 먼저 사용한다. 고칠 것은 제안만 하고, 커밋·push는 사용자 확인 후에 한다.
---

# push 전 리뷰

`main`에 push하면 바로 배포된다. 그 전에 아래를 순서대로 본다. 고칠 게 있으면 목록으로 보여주고 사용자가 고른 것만 고친다.

## 1. 범위

```bash
git status --short
git log origin/main..HEAD --oneline
git diff origin/main --stat
```

- 커밋 안 된 변경이 있으면 먼저 알린다(이번 push에 넣을지 사용자에게 묻는다).
- 사용자가 다른 곳에서 git 작업 중이면(`COMMIT_EDITMSG` 대기 등) 멈춘다.

## 2. 글 (`content/` 변경이 있을 때)

`.claude/rules/writing.md` 기준. 문장은 고치지 않고 제안만 한다.

- **덧붙인 내용의 `@날짜`**: `git diff origin/main -- content/`에서 기존 글에 새로 생긴 문단·목록에 `@YYYY-MM-DD`가 없으면 알린다. 가장 늦은 `@날짜`가 홈 목록·글 머리의 "업데이트" 뱃지가 된다. 오타·형식 수정만이면 필요 없다.
- frontmatter: `title`·`date`·`description` 있음, 태그는 기존 태그 재사용·대소문자 규칙
- 이미지: `static.hyemin.dev` URL, alt 비어 있지 않음, 레포에 이미지 파일 추가 안 함
- 업무 정보: 실제 식별자(버킷명·도메인·계정 ID·내부 도구명), 운영 수치, 사내 화면 캡처
- 새 글이면 파일명 = 글 제목, `draft` 여부

## 3. 코드 (`src/`·`static/`·설정 변경이 있을 때)

`.claude/rules/features.md`의 커밋 전 확인을 돌린다.

```bash
npm run build
npx astro check
node scripts/check-urls.mjs
node scripts/check-links.mjs
```

- 화면이 바뀌었으면 브라우저에서 PC·모바일(390px)·다크 모드로 봤는지. 안 봤으면 보고 결과를 말한다.
- 비밀값(`.dev.vars`, Spotify Secret, 토큰)이 diff에 없는지

## 4. 하네스 업데이트

이번 변경을 다음 세션의 Claude가 모르면 실수할 만한 게 있는지 본다. 코드나 git 기록만 봐도 알 수 있는 건 적지 않는다.

| 이런 변경이면                                  | 여기를 확인                               |
| ---------------------------------------------- | ----------------------------------------- |
| 글 쓰는 방식·frontmatter·본문 문법이 바뀜      | `.claude/rules/writing.md`                |
| 스타일 결정(되돌리면 안 되는 것), 색 변수 추가 | `.claude/rules/styling.md`                |
| 마크다운 플러그인·주소·스크립트 동작·헤더/캐시 | `.claude/rules/features.md`               |
| 이미지·R2 절차                                 | `.claude/rules/images.md`                 |
| 명령어·폴더 구조·개발 서버 사용법·도구 버전    | `CLAUDE.md`                               |
| 이번 리뷰에서 빠진 점검 항목을 발견함          | 이 파일(`.claude/skills/review/SKILL.md`) |

- 문서에 적힌 내용이 이번 변경으로 틀려졌는지도 본다(파일명·함수명·명령어가 아직 있는지).
- 고칠 문서가 있으면 무엇을 왜 넣을지 한 줄씩 제안하고, 승인받으면 `chore: ...` 커밋으로 따로 나눈다.

## 5. 보고

짧게 정리한다.

- push될 커밋 목록
- 점검 결과: 통과 / 고칠 것(제안) / 확인 못 한 것
- 하네스: 업데이트할 것 / 없음

사용자가 push하자고 하면 그때 push하고, 배포가 끝났는지 확인한다.

```bash
npx wrangler pages deployment list --project-name hyemin-jardin --environment production
```
