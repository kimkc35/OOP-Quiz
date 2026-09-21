import { useMemo, useState } from 'react'
import type { Answers, Question } from '../types/quiz'
import { isAnswerCorrect } from '../utils/questions'

type Props = {
  questions: Question[]
  answers: Answers
  onRetry: () => void
  onHome: () => void
}

type ChoiceState = 'correct-selected' | 'wrong-selected' | 'missed-correct' | 'neutral'

function getChoiceState(question: Question, selected: string[], choiceId: string): ChoiceState {
  const isSelected = selected.includes(choiceId)
  const isCorrect = question.correctAnswer.includes(choiceId)
  if (isSelected && isCorrect) return 'correct-selected'
  if (isSelected && !isCorrect) return 'wrong-selected'
  if (!isSelected && isCorrect) return 'missed-correct'
  return 'neutral'
}

export function ResultView({ questions, answers, onRetry, onHome }: Props) {
  const [open, setOpen] = useState<string[]>(questions.filter((q) => !isAnswerCorrect(q, answers)).map((q) => q.id))
  const correctCount = useMemo(() => questions.filter((q) => isAnswerCorrect(q, answers)).length, [questions, answers])
  const percent = Math.round((correctCount / Math.max(questions.length, 1)) * 100)

  const toggle = (id: string) => {
    setOpen((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  }

  return (
    <main className="result-page">
      <section className="score-card">
        <span className="eyebrow">결과</span>
        <strong>{correctCount} / {questions.length}</strong>
        <div className="score-percent">{percent}%</div>
        <p>오답은 이 브라우저에 저장되어 홈의 ‘내 오답’에서 다시 풀 수 있습니다.</p>
        <div className="button-row center">
          <button className="secondary-button" onClick={onHome}>홈으로</button>
          <button className="primary-button" onClick={onRetry}>같은 문제 다시 풀기</button>
        </div>
      </section>

      <section className="result-list-card">
        <h2>문제별 결과</h2>
        <div className="result-strip">
          {questions.map((question, index) => (
            <button key={question.id} className={isAnswerCorrect(question, answers) ? 'ok' : 'bad'} onClick={() => toggle(question.id)}>
              문제 {index + 1} {isAnswerCorrect(question, answers) ? 'O' : 'X'}
            </button>
          ))}
        </div>
      </section>

      <div className="result-details">
        {questions.map((question, index) => {
          const selected = answers[question.id] ?? []
          const correct = isAnswerCorrect(question, answers)
          const expanded = open.includes(question.id)
          return (
            <article className={`result-detail ${correct ? 'correct' : 'incorrect'}`} key={question.id}>
              <button className="result-detail-header" onClick={() => toggle(question.id)} aria-expanded={expanded}>
                <span><b>문제 {index + 1}</b> · {correct ? '정답' : '오답'}</span>
                <span>{expanded ? '접기' : '보기'}</span>
              </button>
              {expanded && (
                <div className="result-detail-body">
                  <h3>{question.prompt}</h3>
                  <div className="answer-summary">
                    <span>내 답: <b>{selected.length ? selected.join(', ') : '선택 안 함'}</b></span>
                    <span>정답: <b>{question.correctAnswer.join(', ')}</b></span>
                  </div>
                  <div className="review-choice-list">
                    {question.choices.map((choice) => {
                      const state = getChoiceState(question, selected, choice.id)
                      const label = state === 'correct-selected' ? '✓ 맞게 선택함' : state === 'wrong-selected' ? '✕ 잘못 선택함' : state === 'missed-correct' ? '! 정답인데 선택하지 않음' : ''
                      return (
                        <div key={choice.id} className={`review-choice ${state}`}>
                          <span><b>{choice.id}.</b> {choice.code ? <code>{choice.text}</code> : choice.text}</span>
                          {label && <small>{label}</small>}
                        </div>
                      )
                    })}
                  </div>
                  <div className="explanation"><b>해설</b><p>{question.explanation}</p></div>
                  <div className="meta-row">
                    {question.sourcePage && <span>출처: {question.sourcePage}</span>}
                    {question.tags?.map((tag) => <span className="tag" key={tag}>#{tag}</span>)}
                  </div>
                </div>
              )}
            </article>
          )
        })}
      </div>
    </main>
  )
}
