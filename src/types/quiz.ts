export type QuestionType = 'single' | 'multiple'

export interface Choice {
  id: string
  text: string
  code?: boolean
}

export interface Question {
  id: string
  type: QuestionType
  prompt: string
  code?: string
  choices: Choice[]
  correctAnswer: string[]
  explanation: string
  chapter?: string
  sourcePage?: string
  tags?: string[]
}

export interface QuizSetFile {
  schemaVersion: 1
  id: string
  title: string
  subject: string
  description?: string
  chapters?: string[]
  updatedAt?: string
  questions: Question[]
}

export interface QuizManifestEntry {
  id: string
  title: string
  subject: string
  description?: string
  chapters: string[]
  questionCount: number
  professorStyleCount: number
  updatedAt: string
  file: string
}

export interface QuizManifest {
  generatedAt: string
  sets: QuizManifestEntry[]
}

export type Answers = Record<string, string[]>

export interface QuestionResult {
  question: Question
  selected: string[]
  isCorrect: boolean
}
