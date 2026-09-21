# Architecture

## 목표

GitHub 저장소 자체를 문제 데이터의 원본으로 사용한다. 런타임 서버나 DB 없이 정적 파일만으로 퀴즈를 제공한다.

## 데이터 흐름

```text
public/questions/**/*.json
        ↓ predev / prebuild
scripts/generate-question-index.mjs
        ↓
public/questions/index.json
        ↓ fetch
React HomePage
        ↓ 세트 선택
QuizPage / WrongQuizPage
        ↓ 제출
ResultView + localStorage 오답 갱신
```

## 문제 자동 발견

브라우저는 GitHub 저장소의 폴더 목록을 직접 열람하지 않는다. 대신 빌드 직전에 Node 스크립트가 `public/questions` 아래 JSON을 재귀적으로 탐색하여 manifest를 만든다.

따라서 새 세트를 추가할 때 필요한 작업은 다음뿐이다.

1. JSON 파일 추가
2. commit / push
3. GitHub Actions가 build 실행
4. manifest 자동 재생성
5. Pages 배포

## 상태 관리

MVP에서는 전역 상태 라이브러리를 사용하지 않는다.

- 홈: manifest, 오답 개수
- 퀴즈: 현재 세트, 출제된 문제 배열, 현재 문제 번호, answers, 제출 여부
- 결과: 제출 시점의 문제와 answers

랜덤 문제 배열은 세트를 처음 읽을 때 한 번만 생성하므로 답변을 선택할 때 다시 섞이지 않는다.

## localStorage

```text
java-quiz-practice:v1:wrongQuestionIds
```

값:

```json
["java-4-015", "java-5-004"]
```

제출 시 현재 퀴즈에서 맞힌 ID는 제거하고 틀린 ID는 추가한다. 다른 기기/브라우저와 동기화하지 않는다.

## 채점

문제별로 선택한 선지 ID 집합과 `correctAnswer` 집합이 완전히 같을 때만 정답 처리한다.

결과 선지는 네 상태로 구분한다.

- `correct-selected`: 정답이며 선택함
- `wrong-selected`: 오답인데 선택함
- `missed-correct`: 정답인데 선택하지 않음
- `neutral`: 오답이며 선택하지 않음

## 라우팅

GitHub Pages의 서버 rewrite 설정 없이 동작시키기 위해 `HashRouter`를 사용한다.

```text
/#/
/#/quiz/java-4-5?mode=random&count=5
/#/wrong
```

## 문제 ID 규칙

오답노트는 문제 ID를 기준으로 저장하므로 ID는 저장소 전체에서 고유해야 한다. manifest 생성 스크립트가 중복 ID를 검사하고 중복이면 build를 실패시킨다.
