import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, createMemoryRouter, RouterProvider, Navigate, Outlet, ScrollRestoration, useLocation, useParams } from 'react-router'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/lora/wght.css'
import '@fontsource-variable/nunito/wght.css'
import '@fontsource-variable/playfair-display/wght.css'
import './base.css'
import './landing.css'
import './store.css'
import './admin.css'
import { api, App, DEMO, type Me } from './lib.ts'
import { Wait } from './ui.tsx'
import { Account, Landing } from './landing.tsx'
import { StoreApp } from './store.tsx'
const Admin = lazy(() => import('./admin/index.tsx'))

function Root() {
  const [me, setMe] = useState<Me>(), [error, setError] = useState(''), [note, setNote] = useState(''), t = useRef(0), dirty = useRef(false), { pathname } = useLocation()
  const reload = useCallback(async () => { try { setMe(await api('/me')); setError('') } catch (e) { setError((e as Error).message) } }, [])
  const toast = useCallback((s: string) => { setNote(s); clearTimeout(t.current); t.current = window.setTimeout(() => setNote(''), 3500) }, [])
  useEffect(() => { reload() }, [reload])
  useEffect(() => { if (DEMO) window.scrollTo(0, 0) }, [pathname])
  if (error && !me) return <main className="lost"><h1>Chưa mở được trang</h1><p>{error}</p><button className="btn" onClick={reload}>Thử lại</button></main>
  if (!me) return <Wait />
  return <App.Provider value={{ me, reload, toast, dirty }}>{!DEMO && <ScrollRestoration />}<Suspense fallback={<Wait />}>{me.host ? <StoreApp slug={me.host} /> : <Outlet />}</Suspense><div className="toast" role="status">{note && <p>{note}</p>}</div></App.Provider>
}
const Store = () => { const { slug } = useParams(); return <StoreApp key={slug} slug={slug!} /> }
const routes = [{ element: <Root />, children: [
  { path: '/', element: <Landing /> }, { path: '/dang-ky', element: <Account key="r" /> }, { path: '/dang-nhap', element: <Account key="l" login /> },
  { path: '/quan-tri/*', element: <Admin /> }, { path: '/s/:slug/*', element: <Store /> }, { path: '*', element: <Navigate to="/" replace /> }] }]
// Trên tên miền phụ thì mọi đường dẫn đều thuộc web của shop, nên không để lệnh chuyển hướng ở trên chạy
createRoot(document.getElementById('root')!).render(<RouterProvider router={DEMO ? createMemoryRouter(routes) : createBrowserRouter(routes)} />)
