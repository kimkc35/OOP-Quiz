import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Loading } from '../components/Loading'
import { QuestionCard } from '../components/QuestionCard'
import { QuestionNavigator } from '../components/QuestionNavigator'
import { ResultView } from '../components/ResultView'
import type { Answers, Question } from '../types/quiz'
import { isAnswerCorrect, loadManifest, loadQuizSet, shuffle } from '../utils/questions'
import { getWrongQuestionIds, updateWrongQuestionIds } from '../utils/storage'

export function WrongQuizPage() {
  const navigate = useNavigate()
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<Answers>({})
  const [current, setCurrent] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function init() {
      try {
        const ids = new Set(getWrongQuestionIds())
        if (!ids.size) throw new Error('저장된 오답이 없습니다.')
        const manifest = await loadManifest()
        const sets = await Promise.all(manifest.sets.map(loadQuizSet))
        const matched = sets.flatMap((set) => set.questions).filter((question) => ids.has(question.id))
        if (!matched.length) throw new Error('현재 문제 파일에서 오답 문제를 찾지 못했습니다. 문제 ID가 변경되었을 수 있습니다.')
        setQuestions(shuffle(matched))
      } catch (err) {
        setError(err instanceof Error ? err.message : '오답을 불러오지 못했습니다.')
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [])

  const answered = useMemo(() => questions.map((question) => (answers[question.id] ?? []).length > 0), [questions, answers])

  const choose = (question: Question, choiceId: string) => {
    setAnswers((currentAnswers) => {
      const existing = currentAnswers[question.id] ?? []
      const next = question.type === 'single' ? [choiceId] : existing.includes(choiceId) ? existing.filter((id) => id !== choiceId) : [...existing, choiceId]
      return { ...currentAnswers, [question.id]: next }
    })
  }

  const submit = () => {
    updateWrongQuestionIds(
      questions.filter((question) => isAnswerCorrect(question, answers)).map((question) => question.id),
      questions.filter((question) => !isAnswerCorrect(question, answers)).map((question) => question.id),
    )
    setSubmitted(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (loading) return <div className="page-shell"><Loading text="오답을 모으는 중..." /></div>
  if (error) return <div className="page-shell"><div className="state-card error">{error}<br /><Link to="/">홈으로</Link></div></div>
  if (submitted) return <div className="page-shell"><ResultView questions={questions} answers={answers} onRetry={() => { setAnswers({}); setCurrent(0); setSubmitted(false) }} onHome={() => navigate('/')} /></div>

  const question = questions[current]
  return (
    <main className="page-shell quiz-page">
      <header className="quiz-header"><div><Link className="back-link" to="/">← 홈</Link><h1>내 오답 다시 풀기</h1></div><div className="progress-text"><b>{current + 1}</b> / {questions.length}</div></header>
      <QuestionNavigator total={questions.length} current={current} answered={answered} onMove={setCurrent} />
      <QuestionCard question={question} selected={answers[question.id] ?? []} onChange={(id) => choose(question, id)} />
      <div className="quiz-footer">
        <button className="secondary-button" disabled={current === 0} onClick={() => setCurrent((value) => Math.max(0, value - 1))}>이전</button>
        {current < questions.length - 1 ? <button className="primary-button" onClick={() => setCurrent((value) => value + 1)}>다음</button> : <button className="submit-button" onClick={submit}>제출하기</button>}
      </div>
    </main>
  )
}
