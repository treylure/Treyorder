// Trang chỉnh cửa hàng riêng: nhắn trợ lý hoặc tự chọn, nhìn thấy ngay ở khung xem trước, bấm lưu mới có hiệu lực.
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { ArrowDown, ArrowUp, Check, Copy, ExternalLink, Eye, EyeOff, Monitor, Smartphone, Sparkles } from 'lucide-react'
import { BLOCKS, LAYOUTS, siteOf, TONES, type Site } from '../../server/site.ts'
import { Action, Links } from './agent.tsx'
import { api, coverOf, refreshAll, storeHref, storeWeb, useApp, useData, type Row } from './lib.ts'
import { logoSrc } from './logo.tsx'
import { colorsOf } from './pic.ts'
import { Front, Frame, Mini, SlugField } from './store.tsx'
import { Err, Field, PALETTES, useAct, useTitle } from './ui.tsx'

const same = (a: Site, b: Site) => JSON.stringify(a) === JSON.stringify(b)
export function Studio() {
  useTitle('Cửa hàng riêng')
  const { me, reload, toast } = useApp(), shop = me.shop!, saved = useMemo(() => siteOf(shop), [shop]), [v, setV] = useState(saved), [phone, setPhone] = useState(true), { busy, error, act } = useAct()
  const q = useData('/shops/' + shop.slug), dirty = !same(v, saved), set = (p: Partial<Site>) => setV((o) => ({ ...o, ...p }))
  // Trợ lý ở khung bên phải lưu thẳng thì trang này theo bản mới
  useEffect(() => { setV(saved) }, [saved])
  useEffect(() => { if (!dirty) return; const h = (e: BeforeUnloadEvent) => e.preventDefault(); addEventListener('beforeunload', h); return () => removeEventListener('beforeunload', h) }, [dirty])
  const save = () => act(async () => { await api('/shop/site', v, 'PUT'); await reload(); refreshAll(); toast('Đã lưu, khách thấy ngay') })
  const d = q.data, view = <Frame s={shop} site={v} cart={2}><Front s={shop} shop={shop} site={v} products={d?.products ?? []} vouchers={d?.vouchers ?? []} lives={d?.lives ?? []} reviews={d?.reviews ?? []} /></Frame>
  return <div className="studio"><div className="studio-side">
    <div className="seller-head"><h1>Cửa hàng riêng</h1></div>
    <Address />
    <Helper v={v} apply={set} />
    <section><h2>Kiểu trang</h2><div className="layouts" role="radiogroup" aria-label="Kiểu trang">{Object.entries(LAYOUTS).map(([k, l]) => <label key={k}><input type="radio" name="kieu" checked={v.layout === k} onChange={() => set({ layout: k })} /><span><i className={`sketch s-${k}`} aria-hidden="true"><i /><i /><i /><i /></i><b>{l.name}</b><small>{l.note}</small></span></label>)}</div></section>
    <Colors v={v} set={set} shop={shop} />
    <section className="studio-text"><h2>Chữ trên trang</h2>
      <Field label="Câu chào" hint={`${v.headline.length}/90`}><input maxLength={90} value={v.headline} onChange={(e) => set({ headline: e.target.value })} placeholder={shop.slogan || 'Shop bán gì, hợp với ai'} /></Field>
      <Field label="Giới thiệu shop"><textarea rows={4} maxLength={800} value={v.about} onChange={(e) => set({ about: e.target.value })} placeholder="Shop mở từ khi nào, ai làm, có gì khác" /></Field>
      <Field label="Thông báo trên cùng" hint="Để trống nếu không cần"><input maxLength={120} value={v.notice} onChange={(e) => set({ notice: e.target.value })} placeholder="Nghỉ Tết tới hết mùng 5" /></Field>
      <Field label="Số để khách gọi, nhắn Zalo" hint="Ai vào cửa hàng cũng thấy số này"><input inputMode="tel" maxLength={14} value={v.phone} onChange={(e) => set({ phone: e.target.value })} /></Field></section>
    <Blocks v={v} set={set} />
    <p className="muted">Logo, ảnh bìa, giờ mở cửa, phí giao ở <Link to="/ban-hang/bien-hieu">Cài đặt shop</Link>.</p>
  </div>
  <div className="studio-view"><div className="view-bar"><p className="view-size" role="group" aria-label="Cỡ màn hình"><button aria-pressed={phone} onClick={() => setPhone(true)}><Smartphone size={18} aria-hidden="true" /> Điện thoại</button><button aria-pressed={!phone} onClick={() => setPhone(false)}><Monitor size={18} aria-hidden="true" /> Máy tính</button></p><Err>{error}</Err>
      {dirty ? <p className="row"><button className="btn quiet" disabled={busy} onClick={() => setV(saved)}>Bỏ thay đổi</button><button className="btn" disabled={busy} onClick={save}>Lưu cửa hàng</button></p> : <p className="muted saved"><Check size={16} aria-hidden="true" /> Đã lưu</p>}</div>
    <div className={`view-page ${phone ? 'is-phone' : ''}`}><Mini s={shop} site={v} products={[]} width={phone ? 390 : 1180}>{view}</Mini></div></div></div>
}

function Address() {
  const { me, reload, toast } = useApp(), slug = me.shop!.slug as string, [edit, setEdit] = useState(false), [name, setName] = useState(slug), { busy, error, act } = useAct(), web = storeWeb(me, slug), href = storeHref(me, slug)
  const copy = async () => { const url = href.startsWith('http') ? href : `https://${web}`; try { await navigator.clipboard.writeText(url); toast('Đã chép đường dẫn') } catch { toast(url) } }
  if (edit) return <form className="address" onSubmit={(e) => { e.preventDefault(); act(async () => { const r = await api('/shop/address', { slug: name }, 'PUT'); await reload(); setEdit(false); toast(`Cửa hàng giờ ở ${r.web}`) }) }}><SlugField value={name} set={setName} skip={slug} /><p className="muted">Đường dẫn cũ vẫn dẫn khách về shop. Mỗi shop đổi được 5 lần.</p><Err>{error}</Err><p className="row"><button className="btn" disabled={busy || !name.trim() || name === slug}>Đổi tên miền</button><button type="button" className="btn quiet" onClick={() => { setEdit(false); setName(slug) }}>Thôi</button></p></form>
  return <div className="address"><a className="address-web" href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" onClick={href.startsWith('http') ? undefined : (e) => e.preventDefault()}>{web}</a>
    <p className="row"><button className="btn quiet" onClick={copy}><Copy size={16} aria-hidden="true" /> Chép</button>{href.startsWith('http') ? <a className="btn quiet" href={href} target="_blank" rel="noreferrer"><ExternalLink size={16} aria-hidden="true" /> Mở</a> : <Link className="btn quiet" to={href}><ExternalLink size={16} aria-hidden="true" /> Mở</Link>}<button className="btn quiet" onClick={() => setEdit(true)}>Đổi tên</button></p></div>
}

/** Trợ lý ngay trong trang chỉnh: đề xuất giao diện thì áp vào bản xem trước, việc khác thì chờ bấm xác nhận */
function Helper({ v, apply }: { v: Site; apply: (p: Partial<Site>) => void }) {
  const { me } = useApp(), builder = me.agents.find((a) => a.id === 'builder')!, [text, setText] = useState(''), [r, setR] = useState<Row | null>(null), [undo, setUndo] = useState<Site | null>(null), { busy, error, act } = useAct()
  const ask = (t: string) => act(async () => {
    const a = await api('/agent/builder', { messages: [{ role: 'user', content: t }], draft: v }), looks = (a.actions as Row[]).filter((x) => x.site)
    setUndo(looks.length ? v : null); looks.forEach((x) => apply(x.site)); setText('')
    setR({ ...a, actions: a.actions.filter((x: Row) => !x.site), looks: looks.map((x) => x.summary) })
  })
  return <section className="helper" data-page-agent-ignore><h2><Sparkles size={18} aria-hidden="true" /> Nhắn để trợ lý dựng</h2>
    <form className="ask" onSubmit={(e: FormEvent) => { e.preventDefault(); if (text.trim() && !busy) ask(text.trim()) }}><input aria-label="Nhắn trợ lý dựng cửa hàng" maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} placeholder="Đổi màu xanh lá, nền tối" /><button aria-label="Gửi" disabled={busy}><ArrowUp /></button></form>
    <p className="chips">{['Dựng giúp cả cửa hàng', 'Kiểu tạp chí, màu hồng', 'Viết giới thiệu shop', 'Còn thiếu gì?', 'Viết mô tả cho món còn thiếu'].map((t) => <button key={t} disabled={busy} onClick={() => ask(t)}>{t}</button>)}</p>
    <Err>{error}</Err>
    <div className="helper-say" aria-live="polite">{busy ? <p className="muted">Đang làm…</p> : r && <>{r.looks.length > 0 ? <p>{r.looks.join('. ')}. Xem ở khung bên cạnh, vừa ý thì bấm Lưu. {undo && <button className="link" onClick={() => { apply(undo); setUndo(null); setR(null) }}>Quay lại như trước</button>}</p> : <p>{r.text}</p>}{r.links?.length > 0 && <Links list={r.links} close={() => {}} />}{r.actions.map((a: Row) => <Action key={a.id} a={a} />)}</>}</div></section>
}

function Colors({ v, set, shop }: { v: Site; set: (p: Partial<Site>) => void; shop: Row }) {
  const [own, setOwn] = useState<string[]>([]), src = shop.logo ? logoSrc(shop.logo) : shop.cover ? coverOf(shop) : ''
  useEffect(() => { if (src) colorsOf(src).then(setOwn, () => setOwn([])) }, [src])
  const dot = (c: string, name: string) => <label key={c + name}><input type="radio" name="mau" checked={v.accent === c} onChange={() => set({ accent: c })} /><span style={{ background: c }} aria-hidden="true" /><span className="sr">{name}</span></label>
  return <section><h2>Màu</h2>
    {own.length > 0 && <><h3>Lấy từ {shop.logo ? 'logo' : 'ảnh bìa'} của shop</h3><div className="dots">{own.map((c, i) => dot(c, `Màu ${i + 1} trong ảnh`))}</div><h3>Màu khác</h3></>}
    <div className="dots">{PALETTES.map(([c], i) => dot(c, `Màu ${i + 1}`))}<label className="dot-any"><input type="color" value={v.accent} onChange={(e) => set({ accent: e.target.value })} aria-label="Tự chọn màu" /></label></div>
    <p className="chips" role="group" aria-label="Nền trang">{Object.entries(TONES).map(([k, n]) => <button key={k} aria-pressed={v.tone === k} onClick={() => set({ tone: k })}>Nền {n.toLowerCase()}</button>)}</p></section>
}

function Blocks({ v, set }: { v: Site; set: (p: Partial<Site>) => void }) {
  const off = Object.keys(BLOCKS).filter((b) => !v.blocks.includes(b)), move = (i: number, by: number) => { const l = [...v.blocks]; [l[i], l[i + by]] = [l[i + by], l[i]]; set({ blocks: l }) }
  return <section><h2>Các mục trên trang</h2><ul className="blocks">{v.blocks.map((b, i) => <li key={b}><span>{BLOCKS[b]}</span><button className="icon" aria-label={`Đưa ${BLOCKS[b]} lên`} disabled={!i} onClick={() => move(i, -1)}><ArrowUp size={18} /></button><button className="icon" aria-label={`Đưa ${BLOCKS[b]} xuống`} disabled={i === v.blocks.length - 1} onClick={() => move(i, 1)}><ArrowDown size={18} /></button><button className="icon" aria-label={`Ẩn ${BLOCKS[b]}`} disabled={b === 'hang'} onClick={() => set({ blocks: v.blocks.filter((x) => x !== b) })}><Eye size={18} /></button></li>)}
    {off.map((b) => <li key={b} className="off"><span>{BLOCKS[b]}</span><button className="icon" aria-label={`Hiện ${BLOCKS[b]}`} onClick={() => set({ blocks: [...v.blocks, b] })}><EyeOff size={18} /></button></li>)}</ul></section>
}

/** Việc còn thiếu, đặt ở trang Hôm nay */
export function Todo() {
  const q = useData<Row[]>('/shop/checks'), l: Row[] = q.data ?? [], miss = l.filter((k) => !k.ok)
  if (!miss.length) return null
  return <section className="setup"><h2>Cửa hàng xong {l.length - miss.length} trên {l.length} việc</h2><meter min={0} max={l.length} value={l.length - miss.length} aria-label="Mức hoàn thiện cửa hàng" /><ul>{miss.slice(0, 4).map((k) => <li key={k.title}><Link to={k.to}><b>{k.title}</b><span className="muted">{k.why}</span></Link></li>)}</ul></section>
}
