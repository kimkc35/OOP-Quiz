import type { Choice, Question } from '../types/quiz'

type Props = {
  question: Question
  selected: string[]
  onChange: (choiceId: string) => void
}

export function QuestionCard({ question, selected, onChange }: Props) {
  const inputType = question.type === 'single' ? 'radio' : 'checkbox'

  return (
    <section className="question-card">
      <div className="question-heading">
        <span className="eyebrow">{question.type === 'multiple' ? '복수 선택' : '단일 선택'}</span>
        {question.chapter && <span className="muted">{question.chapter}</span>}
      </div>
      <h2>{question.prompt}</h2>
      {question.code && <pre className="question-code"><code>{question.code}</code></pre>}
      <div className="choice-list">
        {question.choices.map((choice: Choice) => (
          <label className={`choice ${selected.includes(choice.id) ? 'selected' : ''}`} key={choice.id}>
            <input
              type={inputType}
              name={question.id}
              value={choice.id}
              checked={selected.includes(choice.id)}
              onChange={() => onChange(choice.id)}
            />
            <span className="choice-letter">{choice.id}.</span>
            {choice.code ? <code className="inline-code">{choice.text}</code> : <span>{choice.text}</span>}
          </label>
        ))}
      </div>
    </section>
  )
}
