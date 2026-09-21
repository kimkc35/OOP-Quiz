import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { QuizManifest } from '../types/quiz'
import { Loading } from '../components/Loading'
import { formatDate, loadManifest } from '../utils/questions'
import { clearWrongQuestionIds, getWrongQuestionIds } from '../utils/storage'

export function HomePage() {
  const [manifest, setManifest] = useState<QuizManifest | null>(null)
  const [wrongCount, setWrongCount] = useState(() => getWrongQuestionIds().length)
  const [error, setError] = useState('')

  useEffect(() => {
    loadManifest().then(setManifest).catch((err: Error) => setError(err.message))
  }, [])

  if (error) return <div className="page-shell"><div className="state-card error">{error}</div></div>
  if (!manifest) return <div className="page-shell"><Loading text="퀴즈 목록을 불러오는 중..." /></div>

  return (
    <main className="page-shell">
      <header className="hero">
        <div>
          <span className="eyebrow">JAVA QUIZ PRACTICE</span>
          <h1>교수님 퀴즈 형식에 맞춰<br />선지 하나까지 정확하게.</h1>
          <p>정답 개수 힌트 없이 각 선지를 독립적으로 판단하고, 제출 후에는 놓친 정답과 잘못 고른 선지를 따로 확인합니다.</p>
        </div>
        <div className="hero-stat"><b>{manifest.sets.reduce((sum, set) => sum + set.questionCount, 0)}</b><span>등록 문제</span></div>
      </header>

      <section className="wrong-card">
        <div>
          <span className="eyebrow">LOCAL WRONG NOTE</span>
          <h2>내 오답 <b>{wrongCount}문제</b></h2>
          <p>로그인 없이 이 브라우저의 localStorage에만 저장됩니다.</p>
        </div>
        <div className="button-row">
          {wrongCount > 0 ? <Link className="primary-button link-button" to="/wrong">다시 풀기</Link> : <button className="primary-button" disabled>오답 없음</button>}
          {wrongCount > 0 && <button className="text-button" onClick={() => { clearWrongQuestionIds(); setWrongCount(0) }}>기록 지우기</button>}
        </div>
      </section>

      <section className="section-heading"><div><span className="eyebrow">QUIZ SETS</span><h2>퀴즈 세트</h2></div></section>
      <div className="quiz-grid">
        {manifest.sets.map((set) => (
          <article className="quiz-card" key={set.id}>
            <div className="card-topline"><span>{set.subject}</span><span>수정 {formatDate(set.updatedAt)}</span></div>
            <h3>{set.title}</h3>
            <p>{set.description}</p>
            <div className="card-meta">
              <span><b>{set.questionCount}</b>문제</span>
              <span>교수님 스타일 <b>{set.professorStyleCount}</b></span>
            </div>
            <div className="quiz-actions">
              <Link className="primary-button link-button wide" to={`/quiz/${set.id}?mode=all`}>전체 풀기</Link>
              <div className="random-options">
                <span>랜덤</span>
                {[5, 10, 20].map((count) => (
                  <Link key={count} className="mini-link" to={`/quiz/${set.id}?mode=random&count=${count}`}>{count}문제</Link>
                ))}
              </div>
              {set.professorStyleCount > 0 && <Link className="secondary-button link-button wide" to={`/quiz/${set.id}?mode=professor&count=5`}>교수님 모드 · 5문제</Link>}
            </div>
          </article>
        ))}
      </div>

      <section className="guide-card">
        <h2>문제 추가 방법</h2>
        <p><code>public/questions</code> 아래에 새 JSON 파일을 추가하고 push하면, 빌드 전에 manifest가 자동 생성되어 홈에 새 세트가 나타납니다.</p>
      </section>
    </main>
  )
}
