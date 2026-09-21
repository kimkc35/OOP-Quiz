import type { Answers, Question, QuizManifest, QuizManifestEntry, QuizSetFile } from '../types/quiz'

const withBase = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`

export async function loadManifest(): Promise<QuizManifest> {
  const response = await fetch(withBase('questions/index.json'))
  if (!response.ok) throw new Error('문제 목록을 불러오지 못했습니다.')
  return response.json() as Promise<QuizManifest>
}

export async function loadQuizSet(entry: QuizManifestEntry): Promise<QuizSetFile> {
  const response = await fetch(withBase(entry.file))
  if (!response.ok) throw new Error(`${entry.title} 문제를 불러오지 못했습니다.`)
  return response.json() as Promise<QuizSetFile>
}

export function shuffle<T>(items: T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function pickRandom(items: Question[], count: number): Question[] {
  return shuffle(items).slice(0, Math.min(count, items.length))
}

export function isAnswerCorrect(question: Question, answers: Answers): boolean {
  const selected = [...(answers[question.id] ?? [])].sort()
  const correct = [...question.correctAnswer].sort()
  return selected.length === correct.length && selected.every((value, index) => value === correct[index])
}

export function formatDate(date: string): string {
  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return date
  return new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(parsed)
}
