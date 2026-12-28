// Bộ định tuyến chuyển trang mượt: tải dữ liệu và ảnh trang sau trước, rồi để trình duyệt hoà hai trang vào nhau.
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { Router, UNSAFE_createBrowserHistory as browserHistory, UNSAFE_createMemoryHistory as memoryHistory } from 'react-router'
import { api, DEMO, img, pageData } from './lib.ts'

const history = DEMO ? memoryHistory({ v5Compat: true }) : browserHistory({ v5Compat: true })
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const calm = matchMedia('(prefers-reduced-motion: reduce)')

async function warm(path: string, search: string) {
  const key = pageData(path, search)
  if (!key) return
  const d = await api(key).catch(() => null), src = d?.product?.image
  if (src) { const i = new Image(); i.src = img(src); await i.decode().catch(() => {}) }
}

export function SmoothRouter({ children }: { children: ReactNode }) {
  const [now, setNow] = useState({ action: history.action, location: history.location }), seq = useRef(0), tops = useRef(new Map<string, number>()), shown = useRef(now)
  useLayoutEffect(() => {
    // Trình duyệt chuyển trang bằng ảnh chụp, nên phần nào cùng tên sẽ trượt từ chỗ cũ sang chỗ mới
    const mark = (e: MouseEvent) => {
      const pic = (e.target as Element).closest?.('a.product')?.querySelector<HTMLElement>('.pic')
      document.querySelectorAll<HTMLElement>('a.product .pic').forEach((x) => (x.style.viewTransitionName = ''))
      if (pic && !document.querySelector('.product-page')) pic.style.viewTransitionName = 'mon'
    }
    addEventListener('click', mark, true)
    const off = history.listen(async (next) => {
      const n = ++seq.current, from = shown.current.location
      tops.current.set(from.key, scrollY)
      const same = from.pathname === next.location.pathname
      if (!same) { document.documentElement.classList.add('going'); await Promise.race([warm(next.location.pathname, next.location.search), wait(900)]) }
      if (n !== seq.current) return
      document.documentElement.classList.remove('going')
      const show = () => { flushSync(() => setNow({ action: next.action, location: next.location })); shown.current = next as typeof now; if (!same) scrollTo({ top: next.action === 'POP' ? tops.current.get(next.location.key) ?? 0 : 0, behavior: 'instant' }) }
      if (same || calm.matches || !document.startViewTransition) return show()
      const t = document.startViewTransition(show)
      t.ready.catch(() => {}); t.finished.catch(() => {})
    })
    return () => { off(); removeEventListener('click', mark, true) }
  }, [])
  return <Router location={now.location} navigationType={now.action} navigator={history}>{children}</Router>
}
