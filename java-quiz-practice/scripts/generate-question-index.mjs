import { readdir, readFile, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const questionsRoot = path.join(root, 'public', 'questions')
const output = path.join(questionsRoot, 'index.json')

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) files.push(...await walk(full))
    else if (entry.isFile() && entry.name.endsWith('.json') && full !== output) files.push(full)
  }
  return files
}

function assertString(value, field, file) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${file}: ${field} must be a non-empty string`)
}

function validate(set, file) {
  if (set.schemaVersion !== 1) throw new Error(`${file}: schemaVersion must be 1`)
  assertString(set.id, 'id', file)
  assertString(set.title, 'title', file)
  assertString(set.subject, 'subject', file)
  if (!Array.isArray(set.questions) || !set.questions.length) throw new Error(`${file}: questions must be a non-empty array`)
  const ids = new Set()
  for (const question of set.questions) {
    assertString(question.id, 'question.id', file)
    if (ids.has(question.id)) throw new Error(`${file}: duplicated question id ${question.id}`)
    ids.add(question.id)
    if (!['single', 'multiple'].includes(question.type)) throw new Error(`${file}: ${question.id} has invalid type`)
    assertString(question.prompt, `${question.id}.prompt`, file)
    if (!Array.isArray(question.choices) || question.choices.length < 2) throw new Error(`${file}: ${question.id} needs at least 2 choices`)
    if (!Array.isArray(question.correctAnswer) || question.correctAnswer.length < 1) throw new Error(`${file}: ${question.id} needs correctAnswer`)
    if (question.type === 'single' && question.correctAnswer.length !== 1) throw new Error(`${file}: ${question.id} is single but has ${question.correctAnswer.length} answers`)
    const choiceIds = new Set(question.choices.map((choice) => choice.id))
    if (choiceIds.size !== question.choices.length) throw new Error(`${file}: ${question.id} has duplicated choice ids`)
    for (const answer of question.correctAnswer) if (!choiceIds.has(answer)) throw new Error(`${file}: ${question.id} answer ${answer} is not a choice`)
  }
}

const files = await walk(questionsRoot)
const sets = []
const setIds = new Set()
const questionIds = new Set()
for (const file of files) {
  const raw = await readFile(file, 'utf8')
  const data = JSON.parse(raw)
  validate(data, file)
  if (setIds.has(data.id)) throw new Error(`Duplicated quiz set id: ${data.id}`)
  setIds.add(data.id)
  for (const question of data.questions) {
    if (questionIds.has(question.id)) throw new Error(`Question id must be globally unique: ${question.id}`)
    questionIds.add(question.id)
  }
  const info = await stat(file)
  sets.push({
    id: data.id,
    title: data.title,
    subject: data.subject,
    description: data.description ?? '',
    chapters: Array.isArray(data.chapters) ? data.chapters : [],
    questionCount: data.questions.length,
    professorStyleCount: data.questions.filter((question) => question.tags?.includes('professor-style')).length,
    updatedAt: data.updatedAt ?? info.mtime.toISOString(),
    file: path.relative(path.join(root, 'public'), file).split(path.sep).join('/'),
  })
}

sets.sort((a, b) => a.title.localeCompare(b.title, 'ko'))
await writeFile(output, `${JSON.stringify({ generatedAt: new Date().toISOString(), sets }, null, 2)}\n`, 'utf8')
console.log(`Generated questions/index.json with ${sets.length} set(s), ${questionIds.size} question(s).`)
