type Props = {
  total: number
  current: number
  answered: boolean[]
  onMove: (index: number) => void
}

export function QuestionNavigator({ total, current, answered, onMove }: Props) {
  return (
    <nav className="question-nav" aria-label="문제 번호 이동">
      {Array.from({ length: total }, (_, index) => (
        <button
          type="button"
          key={index}
          onClick={() => onMove(index)}
          className={`${index === current ? 'current' : ''} ${answered[index] ? 'answered' : ''}`}
          aria-label={`${index + 1}번 문제${answered[index] ? ', 답변 완료' : ''}`}
        >
          {index + 1}
        </button>
      ))}
    </nav>
  )
}
