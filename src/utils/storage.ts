const WRONG_KEY = 'java-quiz-practice:v1:wrongQuestionIds'

export function getWrongQuestionIds(): string[] {
  try {
    const raw = localStorage.getItem(WRONG_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

export function updateWrongQuestionIds(correctIds: string[], wrongIds: string[]): string[] {
  const current = new Set(getWrongQuestionIds())
  correctIds.forEach((id) => current.delete(id))
  wrongIds.forEach((id) => current.add(id))
  const next = [...current]
  localStorage.setItem(WRONG_KEY, JSON.stringify(next))
  return next
}

export function clearWrongQuestionIds(): void {
  localStorage.removeItem(WRONG_KEY)
}
