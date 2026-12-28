import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useParams } from 'react-router'
import { Heart, Mic, MicOff, Pin, Send, Volume2, Video, VideoOff, X } from 'lucide-react'
import { coverOf, DEMO, useApp, useData, vnd, when, type Row } from './lib.ts'
import { Err, Load, Pic, Sign, Sure, Ticket, useTitle } from './ui.tsx'
import { Report } from './legal.tsx'
import { BuyBox } from './buyer.tsx'

export function Live() {
  const { id } = useParams(), q = useData('/lives/' + id)
  useTitle(q.data?.live.title ?? 'Livestream')
  return <Load q={q}>{(d) => <Room key={d.live.id} d={d} />}</Load>
}

function Room({ d }: { d: Row }) {
  const { live: l, mine, products, vouchers } = d, { me, toast } = useApp()
  const video = useRef<HTMLVideoElement>(null), ws = useRef<WebSocket | null>(null), stream = useRef<MediaStream | null>(null), pcs = useRef(new Map<string, RTCPeerConnection>()), log = useRef<HTMLUListElement>(null)
  const [status, setStatus] = useState<string>(l.status), [chat, setChat] = useState<Row[]>([]), [viewers, setViewers] = useState(0), [hearts, setHearts] = useState(0), [pinned, setPinned] = useState<number | null>(l.pinned_id)
  const [cam, setCam] = useState(false), [on, setOn] = useState({ mic: true, video: true }), [err, setErr] = useState(''), [text, setText] = useState(''), [buying, setBuying] = useState<number | null>(null), [muted, setMuted] = useState(true), [watching, setWatching] = useState(false), [pops, setPops] = useState<number[]>([])
  const send = (m: Row) => ws.current?.readyState === 1 && ws.current.send(JSON.stringify(m))

  useEffect(() => {
    let stop = false, retry = 0, timer = 0
    const drop = (k: string) => { pcs.current.get(k)?.close(); pcs.current.delete(k) }
    const peer = (k: string) => {
      drop(k)
      const pc = new RTCPeerConnection({ iceServers: me.ice })
      pcs.current.set(k, pc)
      pc.onicecandidate = (e) => e.candidate && send({ t: 'signal', to: k, data: { ice: e.candidate } })
      return pc
    }
    // ICE có thể tới trước khi đặt xong mô tả phiên, nên xử lý tuần tự từng tin
    let chain = Promise.resolve()
    const onSignal = async (from: string, s: Row) => {
      if (s.sdp?.type === 'offer') {
        const pc = peer(from)
        pc.ontrack = (e) => { if (video.current) { video.current.srcObject = e.streams[0]; setWatching(true) } }
        await pc.setRemoteDescription(s.sdp); await pc.setLocalDescription(await pc.createAnswer())
        send({ t: 'signal', to: from, data: { sdp: pc.localDescription } })
      } else if (s.sdp) await pcs.current.get(from)?.setRemoteDescription(s.sdp)
      else if (s.ice) await pcs.current.get(from)?.addIceCandidate(s.ice)
    }
    const callViewer = async (k: string) => {
      if (!stream.current) return
      const pc = peer(k)
      for (const t of stream.current.getTracks()) pc.addTrack(t, stream.current)
      await pc.setLocalDescription(await pc.createOffer())
      send({ t: 'signal', to: k, data: { sdp: pc.localDescription } })
    }
    const queue = (f: () => Promise<void>) => { chain = chain.then(f).catch((e) => console.warn('live', e)) }
    const connect = async () => {
      const s: WebSocket = DEMO ? await (await import('./demo/server.ts')).openLive(l.id) : new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws/live/${l.id}`)
      if (stop) return s.close()
      ws.current = s
      s.onmessage = (e) => {
        const m = JSON.parse(e.data)
        if (m.t === 'hello') { retry = 0; setErr(''); setChat(m.chat); setHearts(m.hearts); setPinned(m.pinned); setStatus(m.status); if (m.host) { if (stream.current && m.status === 'live') send({ t: 'start' }) } else if (m.status === 'live') send({ t: 'watch' }) }
        else if (m.t === 'chat') setChat((c) => [...c.slice(-99), m.c])
        else if (m.t === 'order') setChat((c) => [...c.slice(-99), { id: 'o' + Math.random(), order: true, text: `${m.name} vừa chốt ${m.n} món` }])
        else if (m.t === 'viewers') setViewers(m.n)
        else if (m.t === 'heart') { setHearts(m.n); setPops((p) => [...p.slice(-9), m.n]) }
        else if (m.t === 'pin') setPinned(m.id)
        else if (m.t === 'started') setStatus('live')
        else if (m.t === 'paused') { setWatching(false) }
        else if (m.t === 'ended') { setStatus('ended'); setWatching(false); stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; setCam(false) }
        else if (m.t === 'signal') queue(() => onSignal(m.from, m.data))
        else if (m.t === 'viewer') queue(() => callViewer(m.id))
        else if (m.t === 'left') drop(m.id)
        else if (m.t === 'error') toast(m.text)
      }
      s.onclose = (e) => {
        if (stop) return
        if (e.code === 4002) return setErr('Phòng live đã đầy, bạn thử lại sau ít phút')
        if (e.code === 4001) return setErr('Bạn đang phát live ở một tab khác')
        setErr('Mất kết nối, đang nối lại…'); timer = window.setTimeout(connect, Math.min(10000, 1000 * 2 ** retry++))
      }
    }
    connect()
    const all = pcs.current
    return () => { stop = true; clearTimeout(timer); ws.current?.close(); all.forEach((p) => p.close()); all.clear(); stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null }
  }, [l.id])
  useEffect(() => { log.current?.scrollTo({ top: 1e6 }) }, [chat])

  const openCam = async () => {
    setErr('')
    if (DEMO) return setErr('Bản xem trên web không mở được camera. Cài bản đầy đủ theo README để phát live thật; bình luận, thả tim và ghim món ở đây vẫn dùng được.')
    if (!navigator.mediaDevices) return setErr('Trình duyệt chỉ cho mở camera trên địa chỉ https hoặc localhost')
    try { stream.current = await navigator.mediaDevices.getUserMedia({ audio: true, video: { facingMode: 'environment', width: { ideal: 720 }, height: { ideal: 1280 } } }); video.current!.srcObject = stream.current; setCam(true); if (status === 'live') send({ t: 'start' }) }
    catch { setErr('Chưa mở được camera. Cho phép trang này dùng camera và micro rồi bấm lại') }
  }
  const toggle = (k: 'mic' | 'video') => { const v = !on[k]; setOn({ ...on, [k]: v }); (k === 'mic' ? stream.current?.getAudioTracks() : stream.current?.getVideoTracks())?.forEach((t) => (t.enabled = v)) }
  const say = (e: FormEvent) => { e.preventDefault(); if (text.trim()) { send({ t: 'chat', text }); setText('') } }
  const pin = products.find((p: Row) => p.id === pinned), item = products.find((p: Row) => p.id === buying), showing = mine ? cam : watching

  return <main className="live-room">
    <div className="screen">
      <video ref={video} autoPlay playsInline muted={mine || muted} className={showing ? '' : 'off'} />
      {!showing && <div className="wait"><img src={coverOf(l)} alt="" /><Sign s={{ ...l, name: l.shop_name }} /><p>{status === 'ended' ? 'Phiên live đã kết thúc. Hàng vẫn đặt được ở bên cạnh.' : status === 'live' ? (mine ? 'Bật lại camera để phát tiếp.' : 'Đang chờ hình từ shop…') : mine ? 'Bật camera, xem thử, rồi bấm phát.' : `Shop lên sóng ${when(l.starts_at)}`}</p>{mine && status !== 'ended' && <button className="btn sun" onClick={openCam}>Bật camera</button>}</div>}
      {l.warning && <p className="live-warning"><b>Cảnh báo:</b> {l.warning}</p>}<div className="screen-top"><span className={status === 'live' ? 'live-tag' : 'live-tag idle'}>{status === 'live' ? 'Đang live' : status === 'ended' ? 'Đã tắt' : 'Chưa phát'}</span><span>{viewers} người xem</span></div>
      {!mine && watching && muted && <button className="unmute" onClick={() => setMuted(false)}><Volume2 size={20} />Bật tiếng</button>}
      {pin && <div className="pinned"><span className="thumb"><Pic p={pin} /></span><span><b>{pin.name}</b><span>{vnd(pin.price)}</span></span>{!mine && <button className="btn sun" onClick={() => setBuying(pin.id)}>Chốt</button>}</div>}
      {mine && cam && <div className="host-bar"><button className="icon" aria-pressed={on.mic} aria-label="Micro" onClick={() => toggle('mic')}>{on.mic ? <Mic /> : <MicOff />}</button><button className="icon" aria-pressed={on.video} aria-label="Camera" onClick={() => toggle('video')}>{on.video ? <Video /> : <VideoOff />}</button>{status === 'live' ? <Sure className="btn danger" onSure={() => send({ t: 'end' })}>Tắt live</Sure> : <button className="btn sun" onClick={() => send({ t: 'start' })}>Bắt đầu phát</button>}</div>}
      <div className="pops" aria-hidden="true">{pops.map((p) => <Heart key={p} style={{ '--x': `${(p * 37) % 50}px` } as any} />)}</div>
    </div>
    <section className="live-chat" aria-label="Bình luận"><header><h1>{l.title}</h1><p>{l.shop_name}</p>{!mine && <Report kind="live" target={l.id} label={l.title} text="Phản ánh phiên live" />}</header><Err>{err}</Err>
      <ul ref={log} aria-live="polite">{!chat.length && <li className="muted">Chưa có bình luận. Hỏi shop về size, giá, giao hàng ở đây.</li>}{chat.map((c) => <li key={c.id} className={c.order ? 'order' : c.host ? 'host' : ''}>{!c.order && <b>{c.name}{c.host && ' (chủ shop)'}</b>} {c.text}</li>)}</ul>
      <form onSubmit={say}><input aria-label="Bình luận" maxLength={200} value={text} onChange={(e) => setText(e.target.value)} placeholder={me.user ? 'Viết bình luận' : 'Đăng nhập để bình luận'} disabled={!me.user} /><button className="icon" aria-label="Gửi bình luận" disabled={!text.trim()}><Send size={20} /></button><button type="button" className="icon heart" aria-label={`Thả tim, đã có ${hearts}`} onClick={() => send({ t: 'heart' })}><Heart size={20} />{hearts}</button></form></section>
    <section className="live-goods"><h2>{mine ? 'Ghim món đang nói tới' : 'Hàng trong live'}</h2>
      {item && !mine && <div className="buy-live"><header><b>{item.name}</b><button className="icon" aria-label="Đóng" onClick={() => setBuying(null)}><X size={20} /></button></header><BuyBox key={item.id} p={item} liveId={l.id} onDone={() => setBuying(null)} /></div>}
      <ul>{products.map((p: Row) => <li key={p.id} className={p.id === pinned ? 'on' : ''}><span className="thumb"><Pic p={p} /></span><span><b>{p.name}</b><span>{vnd(p.price)}, còn {p.stock}</span></span>{mine ? <button className="btn quiet" aria-pressed={p.id === pinned} onClick={() => send({ t: 'pin', id: p.id === pinned ? null : p.id })}><Pin size={16} />{p.id === pinned ? 'Bỏ ghim' : 'Ghim'}</button> : <button className="btn quiet" disabled={!p.stock} onClick={() => setBuying(p.id)}>{p.stock ? 'Chọn' : 'Hết'}</button>}</li>)}</ul>
      {!!vouchers.length && <div className="tickets">{vouchers.map((v: Row) => <Ticket key={v.id} v={v} />)}</div>}</section>
  </main>
}
