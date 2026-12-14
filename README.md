# Java Quiz Practice

[**6문제 체험하기 ↗**](https://kimkc35.github.io/OOP-Quiz/) · [구조 설계](ARCHITECTURE.md)

복수 정답 문제를 틀렸을 때 **잘못 고른 보기**와 **놓친 정답**을 따로 표시합니다. 전체 풀기에서 문제를 제출한 뒤 홈으로 돌아가 오답만 다시 풀어 보세요. 오답은 같은 브라우저에 저장됩니다.

교수님 Java 퀴즈 형식에 맞춰 연습하기 위한 React + Vite + TypeScript 정적 웹앱입니다. 서버, DB, 로그인 없이 GitHub Pages에서 동작합니다.

## 핵심 구조

- `public/questions/**/*.json`: 문제 세트 원본
- `scripts/generate-question-index.mjs`: 문제 JSON을 자동 탐색하고 검증해 `public/questions/index.json` 생성
- `src/pages/HomePage.tsx`: 세트 목록, 오답 진입
- `src/pages/QuizPage.tsx`: 전체/랜덤/교수님 모드
- `src/pages/WrongQuizPage.tsx`: localStorage 오답 다시 풀기
- `src/components/ResultView.tsx`: 잘못 선택 / 놓친 정답 구분 결과
- `HashRouter`: GitHub Pages 새로고침 경로 문제 회피

## 실행

```bash
npm install
npm run dev
```

`predev`가 먼저 문제 manifest를 생성합니다.

## 빌드

```bash
npm run build
```

`prebuild`가 새 문제 파일을 자동 발견합니다. 따라서 문제를 추가할 때 앱 코드를 수정할 필요가 없습니다.

## 새 문제 세트 추가

`public/questions/java/chapter-6-7.json` 같은 파일을 추가합니다.

```json
{
  "schemaVersion": 1,
  "id": "java-6-7",
  "title": "6·7과",
  "subject": "Java",
  "description": "6·7과 연습 문제",
  "chapters": ["6과", "7과"],
  "updatedAt": "2026-09-21",
  "questions": [
    {
      "id": "java-6-001",
      "type": "multiple",
      "prompt": "다음 중 옳은 것을 모두 고르시오.",
      "choices": [
        { "id": "a", "text": "선지 A" },
        { "id": "b", "text": "선지 B" },
        { "id": "c", "text": "선지 C" },
        { "id": "d", "text": "선지 D" },
        { "id": "e", "text": "선지 E" }
      ],
      "correctAnswer": ["a", "d"],
      "explanation": "해설",
      "chapter": "6과",
      "sourcePage": "6과 p.12",
      "tags": ["professor-style", "review"]
    }
  ]
}
```

### 필드

- `type`: `single` 또는 `multiple`
- `choices`: 개수 가변. 기본 사용은 a~e 5개 권장
- `correctAnswer`: 선지 ID 배열. `single`이면 정확히 1개
- `chapter`, `sourcePage`, `tags`: 선택적 메타데이터
- `code: true`: 해당 선지를 코드 폰트로 표시
- `professor-style` 태그: 교수님 모드 출제 대상

문제 ID는 **전체 저장소에서 고유**해야 합니다. 오답노트가 ID를 저장하므로 게시 후에는 ID를 가능한 변경하지 않는 것이 좋습니다.

## localStorage

키: `java-quiz-practice:v1:wrongQuestionIds`

값은 틀린 문제 ID 배열입니다. 같은 문제를 다시 맞히면 목록에서 제거됩니다. 기록은 현재 브라우저에만 저장됩니다.

## 퀴즈 모드

- 전체 풀기: 세트의 모든 문제
- 랜덤 N문제: 문제를 섞어 N개
- 교수님 모드: `professor-style` 태그 문제에서 기본 5개
- 내 오답: 모든 세트에서 localStorage에 저장된 ID를 찾아 다시 출제

## GitHub Pages 배포

1. GitHub 저장소에 이 프로젝트를 push
2. 저장소 **Settings → Pages → Source**를 `GitHub Actions`로 선택
3. `master` 브랜치에 push하면 `.github/workflows/deploy.yml`이 자동 실행
4. `npm run build` 과정에서 문제 index도 자동 재생성

Vite `base`는 `./`, 라우터는 `HashRouter`를 사용하므로 `https://username.github.io/repo-name/#/quiz/...` 형태로 안전하게 동작합니다.

## 현재 데모 데이터 주의

`professor-style-demo.json`은 실제 강의 PDF 전체를 대신한 문제가 아닙니다. 제공된 **Java 퀴즈 출제 방식 분석 문서에 직접 등장한 예시/내용만** 사용해 UI와 데이터 구조를 검증하기 위한 데모 세트입니다.

## 문서

- `docs/ARCHITECTURE.md`: 데이터 흐름, 상태 관리, localStorage, 채점 규칙
- `docs/question-template.json.example`: 새 문제 세트 작성 템플릿
- `docs/java-quiz-style-analysis.md`: 이번 프로젝트의 교수님 출제 방식 기준 문서

