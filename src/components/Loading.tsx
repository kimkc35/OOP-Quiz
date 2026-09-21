export function Loading({ text = '불러오는 중...' }: { text?: string }) {
  return <div className="state-card">{text}</div>
}
