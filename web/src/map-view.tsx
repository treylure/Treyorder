// Khung bản đồ. Nền tự vẽ từ dữ liệu mở nên không gọi máy chủ bản đồ nào bên ngoài.
import { Map as GL, Marker, NavigationControl, setWorkerUrl, type GeoJSONSource, type StyleSpecification } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import worker from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { useEffect, useRef, useState } from 'react'
import { img, type Row } from './lib.ts'
import { AREAS, GROUPS, type Go, type Place } from './places.ts'
import type { Path } from './route.ts'

setWorkerUrl(new URL(worker, location.href).href)
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const FONT = ['Be Vietnam Pro']
const width = (a: number, b: number): any => ['interpolate', ['exponential', 1.6], ['zoom'], 12, ['match', ['get', 'r'], 0, a * 2.2, 1, a * 2, 2, a * 1.5, 3, a, a * 0.35], 18, ['match', ['get', 'r'], 0, b * 1.6, 1, b * 1.5, 2, b * 1.3, 3, b, b * 0.7]]
const is = (t: string): any => ['==', ['get', 't'], t]
const style = (area: string): StyleSpecification => ({
  version: 8,
  sources: {
    nen: { type: 'geojson', data: new URL(img(`/map/${area}-nen.json`), location.href).href, attribution: 'Nền bản đồ © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, quán từ <a href="https://overturemaps.org">Overture Maps</a>' },
    quan: { type: 'geojson', data: { type: 'FeatureCollection', features: [] }, promoteId: 'id' },
  },
  layers: [
    { id: 'dat', type: 'background', paint: { 'background-color': '#f4ece6' } },
    { id: 'cay', type: 'fill', source: 'nen', filter: is('cay'), paint: { 'fill-color': '#d3e2c4' } },
    { id: 'nuoc', type: 'fill', source: 'nen', filter: is('nuoc'), paint: { 'fill-color': '#a9cfdc' } },
    { id: 'kenh', type: 'line', source: 'nen', filter: is('kenh'), paint: { 'line-color': '#a9cfdc', 'line-width': 2 } },
    { id: 'vien', type: 'line', source: 'nen', filter: is('duong'), layout: { 'line-cap': 'round', 'line-join': 'round' }, minzoom: 13.5, paint: { 'line-color': '#d9c8c0', 'line-width': width(2.2, 19) } },
    { id: 'duong', type: 'line', source: 'nen', filter: is('duong'), layout: { 'line-cap': 'round', 'line-join': 'round', 'line-sort-key': ['-', 0, ['get', 'r']] }, paint: { 'line-color': ['match', ['get', 'r'], 0, '#ffdc8c', 1, '#ffe9b3', '#ffffff'], 'line-width': width(1.7, 16) } },
    { id: 'cham', type: 'circle', source: 'quan', paint: { 'circle-color': ['get', 'c'], 'circle-radius': ['interpolate', ['linear'], ['zoom'], 12, 1.8, 14, 3.2, 16, 6, 18, 9], 'circle-stroke-color': '#fff', 'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 13, 0.4, 16, 1.6] } },
    { id: 'ten-duong', type: 'symbol', source: 'nen', filter: ['all', is('duong'), ['has', 'n'], ['<', ['get', 'r'], 4]], minzoom: 13.5, layout: { 'symbol-placement': 'line', 'text-field': ['get', 'n'], 'text-font': FONT, 'text-size': 12, 'symbol-spacing': 320 }, paint: { 'text-color': '#75605e', 'text-halo-color': '#fff', 'text-halo-width': 1.4 } },
    { id: 'ten-hem', type: 'symbol', source: 'nen', filter: ['all', is('duong'), ['has', 'n'], ['>=', ['get', 'r'], 4]], minzoom: 16, layout: { 'symbol-placement': 'line', 'text-field': ['get', 'n'], 'text-font': FONT, 'text-size': 11 }, paint: { 'text-color': '#8b7572', 'text-halo-color': '#fff', 'text-halo-width': 1.2 } },
    { id: 'ten-khu', type: 'symbol', source: 'nen', filter: is('khu'), maxzoom: 15, layout: { 'text-field': ['get', 'n'], 'text-font': FONT, 'text-size': 14, 'text-max-width': 7 }, paint: { 'text-color': '#4d0b12', 'text-halo-color': '#fff', 'text-halo-width': 1.6 } },
    { id: 'ten-quan', type: 'symbol', source: 'quan', minzoom: 15.2, layout: { 'text-field': ['get', 'n'], 'text-font': FONT, 'text-size': 12.5, 'text-max-width': 9, 'text-variable-anchor': ['left', 'right', 'top', 'bottom'], 'text-radial-offset': 0.8, 'text-justify': 'auto', 'symbol-sort-key': ['get', 's'] }, paint: { 'text-color': ['get', 'c'], 'text-halo-color': '#fff', 'text-halo-width': 1.6 } },
    { id: 'chon', type: 'circle', source: 'quan', filter: ['==', ['get', 'id'], ''], paint: { 'circle-color': ['get', 'c'], 'circle-radius': 12, 'circle-stroke-color': '#ffd166', 'circle-stroke-width': 5 } },
  ],
})
/** Vòng tròn bán kính quanh điểm đến */
const ring = (g: Go, m: number) => ({ type: 'Feature' as const, properties: {}, geometry: { type: 'Polygon' as const, coordinates: [Array.from({ length: 65 }, (_, i) => { const a = (i / 32) * Math.PI; return [g.lng + (m * Math.cos(a)) / (111320 * Math.cos((g.lat * Math.PI) / 180)), g.lat + (m * Math.sin(a)) / 110540] })] } })

export type Box = { w: number; s: number; e: number; n: number }
type Props = { area: string; places: Place[]; shops: Row[]; picked: Place | Row | null; dest: Go | null; radius: number; onPick: (p: Place) => void; onShop: (s: Row) => void; onMove: (b: Box) => void; pin?: { lat: number; lng: number } | null; onPin?: ((p: { lat: number; lng: number }) => void) | null; sights?: Row[]; onSight?: (s: Row) => void; path?: Path | null }
export default function MapView(p: Props) {
  const el = useRef<HTMLDivElement>(null), map = useRef<GL>(null), [ready, setReady] = useState(false), [err, setErr] = useState(''), now = useRef(p)
  now.current = p
  useEffect(() => {
    let on = true, m: GL | undefined
    setReady(false)
    // Chữ trên bản đồ do trình duyệt vẽ, nên phông phải tải xong trước
    Promise.all([document.fonts.load('400 16px "Be Vietnam Pro"', 'Đường ạ'), document.fonts.load('400 16px "Be Vietnam Pro"', 'a')]).catch(() => {}).then(() => {
      if (!on) return
      const a = AREAS[p.area], start = p.pin ?? p.dest ?? { lng: a.at[0], lat: a.at[1] }
      try {
        m = new GL({ container: el.current!, style: style(p.area), center: [start.lng, start.lat], zoom: p.pin || p.dest ? 16 : a.zoom, minZoom: 11.5, maxZoom: 19, maxBounds: a.max, dragRotate: false, pitchWithRotate: false, attributionControl: { compact: false },
          locale: { 'NavigationControl.ZoomIn': 'Phóng to', 'NavigationControl.ZoomOut': 'Thu nhỏ', 'Map.Title': 'Bản đồ quán' } })
      } catch { return setErr('Trình duyệt này không vẽ được bản đồ. Danh sách quán vẫn dùng được.') }
      m.touchZoomRotate.disableRotation()
      m.addControl(new NavigationControl({ showCompass: false }), 'top-right')
      const tell = () => { const b = m!.getBounds(); now.current.onMove({ w: b.getWest(), s: b.getSouth(), e: b.getEast(), n: b.getNorth() }) }
      m.on('load', () => { map.current = m!; setReady(true); tell() })
      m.on('moveend', tell)
      m.on('click', (e) => {
        if (now.current.onPin) return now.current.onPin({ lat: e.lngLat.lat, lng: e.lngLat.lng })
        const r = 9, f = m!.queryRenderedFeatures([[e.point.x - r, e.point.y - r], [e.point.x + r, e.point.y + r]], { layers: ['cham', 'ten-quan'] })[0]
        const hit = f && now.current.places.find((x) => x.id === f.properties.id)
        if (hit) now.current.onPick(hit)
      })
      m.on('mousemove', (e) => { m!.getCanvas().style.cursor = now.current.onPin ? 'crosshair' : m!.queryRenderedFeatures(e.point, { layers: ['cham', 'ten-quan'] }).length ? 'pointer' : '' })
    })
    return () => { on = false; map.current = null; m?.remove() }
  }, [p.area])

  useEffect(() => {
    if (!ready) return
    map.current!.getSource<GeoJSONSource>('quan')!.setData({ type: 'FeatureCollection', features: p.places.map((x, i) => ({ type: 'Feature', properties: { id: x.id, n: x.name, c: GROUPS[x.group].color, s: x.rate ? -1 : i }, geometry: { type: 'Point', coordinates: [x.lng, x.lat] } })) })
  }, [ready, p.places])

  // Shop đã mở quầy treo biển hiệu ngay trên bản đồ
  useEffect(() => {
    if (!ready) return
    const l = p.shops.map((s) => {
      const b = document.createElement('button')
      b.type = 'button'; b.className = `map-sign f-${s.sign_font}`; b.textContent = s.name; b.style.background = s.sign_bg; b.style.color = s.sign_fg
      b.onclick = (e) => { e.stopPropagation(); now.current.onShop(s) }
      return new Marker({ element: b, anchor: 'bottom', offset: [0, -7] }).setLngLat([s.lng, s.lat]).addTo(map.current!)
    })
    return () => l.forEach((x) => x.remove())
  }, [ready, p.shops])

  // Di tích, điểm du lịch: ảnh tròn nhỏ
  useEffect(() => {
    if (!ready || !p.sights) return
    const l = p.sights.map((s) => {
      const b = document.createElement('button'), i = document.createElement('img')
      b.type = 'button'; b.className = 'map-sight'; b.title = s.name; b.setAttribute('aria-label', s.name); i.src = img(`/photos/noi/${s.slug}.webp`); i.alt = ''; b.append(i)
      b.onclick = (e) => { e.stopPropagation(); now.current.onSight?.(s) }
      return new Marker({ element: b }).setLngLat([s.lng, s.lat]).addTo(map.current!)
    })
    return () => l.forEach((x) => x.remove())
  }, [ready, p.sights])

  useEffect(() => {
    if (!ready || !p.path) return
    const m = map.current!, l = p.path.line, d = document.createElement('div')
    d.className = 'map-start'
    m.addSource('loi', { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: l } } })
    for (const [id, color, w] of [['loi-vien', '#ffffff', 11], ['loi', '#1767d2', 6.5]] as const) m.addLayer({ id, type: 'line', source: 'loi', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': color, 'line-width': w } }, 'cham')
    const mark = new Marker({ element: d }).setLngLat(l[0]).addTo(m), x = l.map((c) => c[0]), y = l.map((c) => c[1])
    m.fitBounds([[Math.min(...x), Math.min(...y)], [Math.max(...x), Math.max(...y)]], { padding: 56, maxZoom: 17, duration: calm.matches ? 0 : 900 })
    return () => { mark.remove(); if (map.current === m) { m.removeLayer('loi'); m.removeLayer('loi-vien'); m.removeSource('loi') } }
  }, [ready, p.path])

  useEffect(() => {
    if (!ready || !p.dest) return
    const m = map.current!, d = document.createElement('div')
    d.className = 'map-dest'; d.textContent = p.dest.name
    const mark = new Marker({ element: d, anchor: 'bottom' }).setLngLat([p.dest.lng, p.dest.lat]).addTo(m)
    m.addSource('vong', { type: 'geojson', data: ring(p.dest, p.radius) })
    m.addLayer({ id: 'vong', type: 'fill', source: 'vong', paint: { 'fill-color': '#a31621', 'fill-opacity': 0.07 } }, 'vien')
    m.addLayer({ id: 'vong-vien', type: 'line', source: 'vong', paint: { 'line-color': '#a31621', 'line-width': 2, 'line-dasharray': [2, 2] } }, 'cham')
    const dx = p.radius / (111320 * Math.cos((p.dest.lat * Math.PI) / 180)), dy = p.radius / 110540
    m.fitBounds([[p.dest.lng - dx, p.dest.lat - dy], [p.dest.lng + dx, p.dest.lat + dy]], { padding: 24, duration: calm.matches ? 0 : 1100 })
    return () => { mark.remove(); if (map.current === m) { m.removeLayer('vong'); m.removeLayer('vong-vien'); m.removeSource('vong') } }
  }, [ready, p.dest, p.radius])

  useEffect(() => {
    if (!ready) return
    const m = map.current!, x = p.picked
    m.setFilter('chon', ['==', ['get', 'id'], x?.id ?? ''])
    if (x) m.easeTo({ center: [x.lng, x.lat], zoom: Math.max(m.getZoom(), 16), duration: calm.matches ? 0 : 700 })
  }, [ready, p.picked])

  useEffect(() => {
    if (!ready || !p.pin) return
    const mark = new Marker({ color: '#a31621' }).setLngLat([p.pin.lng, p.pin.lat]).addTo(map.current!)
    return () => void mark.remove()
  }, [ready, p.pin])

  return <div className="map-box"><div ref={el} className="map-gl" />{!ready && <p className="map-wait" role="status">{err || 'Đang vẽ bản đồ…'}</p>}</div>
}
