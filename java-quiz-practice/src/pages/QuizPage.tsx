import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Loading } from '../components/Loading'
import { QuestionCard } from '../components/QuestionCard'
import { QuestionNavigator } from '../components/QuestionNavigator'
import { ResultView } from '../components/ResultView'
import type { Answers, Question, QuizManifestEntry } from '../types/quiz'
import { isAnswerCorrect, loadManifest, loadQuizSet, pickRandom } from '../utils/questions'
import { updateWrongQuestionIds } from '../utils/storage'

function buildQuestions(all: Question[], mode: string, count: number): Question[] {
  if (mode === 'professor') return pickRandom(all.filter((question) => question.tags?.includes('professor-style')), count)
  if (mode === 'random') return pickRandom(all, count)
  return all
}

export function QuizPage() {
  const { setId = '' } = useParams()
  const [search] = useSearchParams()
  const navigate = useNavigate()
  const mode = search.get('mode') ?? 'all'
  const count = Number(search.get('count') ?? 5)
  const [entry, setEntry] = useState<QuizManifestEntry | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<Answers>({})
  const [current, setCurrent] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    async function init() {
      try {
        const manifest = await loadManifest()
        const found = manifest.sets.find((item) => item.id === setId)
        if (!found) throw new Error('퀴즈 세트를 찾을 수 없습니다.')
        const set = await loadQuizSet(found)
        if (!alive) return
        setEntry(found)
        const chosen = buildQuestions(set.questions, mode, Number.isFinite(count) ? count : 5)
        if (!chosen.length) throw new Error('이 모드에서 출제할 수 있는 문제가 없습니다.')
        setQuestions(chosen)
      } catch (err) {
        if (alive) setError(err instanceof Error ? err.message : '문제를 불러오지 못했습니다.')
      }
    }
    init()
    return () => { alive = false }
  }, [setId, mode, count])

  const onChoice = useCallback((question: Question, choiceId: string) => {
    setAnswers((currentAnswers) => {
      const existing = currentAnswers[question.id] ?? []
      const next = question.type === 'single'
        ? [choiceId]
        : existing.includes(choiceId) ? existing.filter((id) => id !== choiceId) : [...existing, choiceId]
      return { ...currentAnswers, [question.id]: next }
    })
  }, [])

  const answered = useMemo(() => questions.map((question) => (answers[question.id] ?? []).length > 0), [questions, answers])

  const submit = () => {
    const wrongIds = questions.filter((question) => !isAnswerCorrect(question, answers)).map((question) => question.id)
    const correctIds = questions.filter((question) => isAnswerCorrect(question, answers)).map((question) => question.id)
    updateWrongQuestionIds(correctIds, wrongIds)
    setSubmitted(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const retry = () => {
    setAnswers({})
    setCurrent(0)
    setSubmitted(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (error) return <div className="page-shell"><div className="state-card error">{error}<br /><Link to="/">홈으로</Link></div></div>
  if (!entry || !questions.length) return <div className="page-shell"><Loading text="문제를 준비하는 중..." /></div>
  if (submitted) return <div className="page-shell"><ResultView questions={questions} answers={answers} onRetry={retry} onHome={() => navigate('/')} /></div>

  const question = questions[current]
  const selected = answers[question.id] ?? []

  return (
    <main className="page-shell quiz-page">
      <header className="quiz-header">
        <div><Link className="back-link" to="/">← 홈</Link><h1>{entry.title}</h1></div>
        <div className="progress-text"><b>{current + 1}</b> / {questions.length}</div>
      </header>

      <QuestionNavigator total={questions.length} current={current} answered={answered} onMove={setCurrent} />
      <QuestionCard question={question} selected={selected} onChange={(choiceId) => onChoice(question, choiceId)} />

      <div className="quiz-footer">
        <button className="secondary-button" disabled={current === 0} onClick={() => setCurrent((value) => Math.max(0, value - 1))}>이전</button>
        <div className="quiz-footer-right">
          {current < questions.length - 1
            ? <button className="primary-button" onClick={() => setCurrent((value) => Math.min(questions.length - 1, value + 1))}>다음</button>
            : <button className="submit-button" onClick={submit}>제출하기</button>}
        </div>
      </div>
      <p className="submit-note">정답 개수는 표시하지 않습니다. 선택하지 않은 문제도 제출할 수 있습니다.</p>
    </main>
  )
}
