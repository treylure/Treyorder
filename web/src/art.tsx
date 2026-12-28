// Hình vẽ cho hàng mẫu. Shop thật tải ảnh của mình lên thay thế.
import type { ReactNode } from 'react'

const steam = <g fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".85"><path d="M78 52c-8-10 8-16 0-28" /><path d="M102 48c-8-10 8-16 0-28" /><path d="M126 52c-8-10 8-16 0-28" /></g>
const flowers = (pts: number[][], a: string, b: string) => pts.map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><g fill={a}><circle cx="-3.5" cy="-2" r="3.6" /><circle cx="3.5" cy="-2" r="3.6" /><circle cx="0" cy="3.6" r="3.6" /></g><circle r="2" fill={b} /></g>)

const ART: Record<string, [string, ReactNode]> = {
  pho: ['#f4b63f', <>
    <ellipse cx="100" cy="170" rx="70" ry="9" fill="#00000022" />{steam}
    <path d="M24 86h152c0 40-22 68-46 78H70c-24-10-46-38-46-78z" fill="#fff" /><path d="M130 164c24-10 46-38 46-78h-26c0 40-14 66-40 78z" fill="#dbe6ea" />
    <path d="M27 106c40 12 106 12 146 0" fill="none" stroke="#2b5fa8" strokeWidth="4" /><path d="M31 118c38 11 100 11 138 0" fill="none" stroke="#2b5fa8" strokeWidth="1.8" />
    <ellipse cx="100" cy="86" rx="76" ry="22" fill="#fff" /><ellipse cx="100" cy="87" rx="68" ry="17.5" fill="#c9802f" />
    <g fill="none" stroke="#fdf4e0" strokeWidth="4" strokeLinecap="round"><path d="M44 90c18-10 30 8 50-2" /><path d="M52 97c20-8 30 5 46-2" /><path d="M48 83c14-6 24 5 38-2" /></g>
    <path d="M94 78c14-9 34-6 38 3-10 9-28 9-38-3z" fill="#b8473d" /><path d="M112 88c14-8 32-5 36 3-10 8-26 8-36-3z" fill="#cf6a5b" /><path d="M99 78c10-4 20-3 27 2" stroke="#e9a79b" strokeWidth="2" fill="none" />
    <g fill="none" stroke="#3f8a3b" strokeWidth="4"><circle cx="78" cy="79" r="3.5" /><circle cx="92" cy="98" r="3.5" /><circle cx="140" cy="80" r="3.5" /></g>
    <path d="M150 74 190 40M156 78l40-32" stroke="#6b3a1d" strokeWidth="5" strokeLinecap="round" /></>],
  'com-tam': ['#2f8f83', <>
    <ellipse cx="100" cy="150" rx="84" ry="16" fill="#00000026" /><ellipse cx="100" cy="116" rx="88" ry="52" fill="#fff" /><ellipse cx="100" cy="114" rx="72" ry="40" fill="#e5eeea" />
    <path d="M44 112c0-28 22-44 44-44s40 16 40 42c-18 16-62 18-84 2z" fill="#fffdf4" /><g stroke="#e3dbc3" strokeWidth="2.5" strokeLinecap="round"><path d="M64 88l6 3M80 80l6-2M92 92l6 3M74 102l7-1M104 84l4 4M56 104l6 1M100 106l6-2" /></g>
    <path d="M98 122c-4-22 18-36 40-32 22 3 34 18 26 32-10 16-60 18-66 0z" fill="#8f4a1e" /><path d="M106 118c0-14 14-22 30-20 14 2 24 10 20 18-8 10-44 12-50 2z" fill="#b8642a" /><path d="M114 102l10 20M128 99l10 22M144 102l7 15" stroke="#6a3112" strokeWidth="3" strokeLinecap="round" />
    <path d="M70 124c-6 10 6 20 20 18 14 2 26-6 22-16-4-12-36-14-42-2z" fill="#fff" stroke="#e8dfc8" strokeWidth="1.5" /><circle cx="91" cy="129" r="9" fill="#f7a81b" /><circle cx="88" cy="126" r="2.6" fill="#ffd982" />
    <g strokeWidth="4" strokeLinecap="round"><path d="M42 120l14 10M40 128l16 6" stroke="#f0803c" /><path d="M46 114l12 10" stroke="#fff" /></g><g fill="#79b35a"><circle cx="146" cy="130" r="8" /><circle cx="134" cy="136" r="8" /></g><g fill="#c7e0a8"><circle cx="146" cy="130" r="5" /><circle cx="134" cy="136" r="5" /></g></>],
  'banh-mi': ['#d9573a', <>
    <ellipse cx="100" cy="152" rx="82" ry="10" fill="#00000028" /><g transform="rotate(-14 100 108)">
    <path d="M18 118c0 20 26 28 82 28s82-8 82-28z" fill="#c97b2c" /><path d="M20 112c18-8 142-8 160 0l-4 12H24z" fill="#5f9e45" /><path d="M24 114c10 10 18-4 28 5s18-5 28 4 18-4 28 4 18-5 28 4 18-4 26 0l8-8H28z" fill="#86c25c" />
    <path d="M28 106h144v7H28z" fill="#e98d86" /><path d="M36 101h130v6H36z" fill="#f7d9c8" /><path d="M16 104c-4-30 34-44 84-44s88 14 84 44z" fill="#e39a3e" /><path d="M28 92c6-18 36-25 72-25 22 0 40 3 52 8-36-3-94-2-124 17z" fill="#f3bb66" />
    <g stroke="#b56a22" strokeWidth="5" strokeLinecap="round" fill="none"><path d="M62 72c4 7 10 12 18 15" /><path d="M94 68c4 8 11 14 19 17" /><path d="M126 70c4 7 10 13 18 16" /></g></g></>],
  'ca-phe': ['#8cc3dd', <>
    <ellipse cx="100" cy="176" rx="46" ry="7" fill="#00000024" /><path d="M58 62h84l-10 112H68z" fill="#ffffff66" /><path d="M61 90h78l-7 80H69z" fill="#c58a52" /><path d="M61 90h78l-3 34c-20 8-50-6-72 2z" fill="#53280f" /><path d="M64 126c22-8 52 6 72-2l-1 9c-20 8-50-5-70 2z" fill="#8a5329" />
    <g fill="#ffffffa8" stroke="#ffffffd0" strokeWidth="2"><rect x="70" y="80" width="24" height="24" rx="5" transform="rotate(-12 82 92)" /><rect x="100" y="78" width="24" height="24" rx="5" transform="rotate(14 112 90)" /><rect x="86" y="102" width="22" height="22" rx="5" transform="rotate(6 97 113)" /></g>
    <path d="M58 62h84l-10 112H68z" fill="none" stroke="#fff" strokeWidth="4" strokeLinejoin="round" /><path d="M72 74l6 90" stroke="#ffffffb0" strokeWidth="5" strokeLinecap="round" />
    <path d="M72 48h56v12H72z" fill="#9fa9ad" /><path d="M78 26h44v22H78z" fill="#c9d1d4" /><path d="M78 26h12v22H78z" fill="#e6ebec" /><path d="M90 18h20v8H90z" fill="#9fa9ad" /></>],
  'so-mi': ['#e8b9a4', <>
    <path d="M72 34 34 54 16 108l26 10 10-26v82h96V92l10 26 26-10-18-54-38-20-14 8H86z" fill="#5f7a52" /><path d="M128 174h20V92l10 26 26-10-18-54-20-10c-4 40-6 90-18 130z" fill="#4c6542" /><path d="M86 42c4 10 24 10 28 0l8-6-6-6H84l-6 6z" fill="#728e64" />
    <path d="M100 50v124" stroke="#3e5436" strokeWidth="3" /><g fill="#d8b483"><circle cx="100" cy="64" r="3.4" /><circle cx="100" cy="86" r="3.4" /><circle cx="100" cy="108" r="3.4" /><circle cx="100" cy="130" r="3.4" /><circle cx="100" cy="152" r="3.4" /></g>
    <path d="M114 78h22v22l-11 6-11-6z" fill="none" stroke="#3e5436" strokeWidth="2.5" /><path d="M62 100c2 24 2 48 0 72M78 120c1 18 1 34 0 52" stroke="#4c6542" strokeWidth="2.5" fill="none" /></>],
  'ao-thun': ['#a9d3c4', <>
    <path d="M70 36 30 56 14 98l32 14 8-14v78h92V98l8 14 32-14-16-42-40-20c-8 14-52 14-60 0z" fill="#b9452f" /><path d="M126 176h20V98l8 14 32-14-16-42-22-11c0 40-4 92-22 131z" fill="#9c3623" /><path d="M70 36c8 14 52 14 60 0l-8-4c-8 9-36 9-44 0z" fill="#d1614a" />
    <path d="M66 112c2 20 1 42-1 62M84 140c1 12 1 24 0 34" stroke="#9c3623" strokeWidth="2.5" fill="none" /></>],
  vay: ['#7ea7cf', <>
    <path d="M78 22v14M122 22v14" stroke="#e9ae2c" strokeWidth="6" /><path d="M74 34c8 10 44 10 52 0l6 44c8 30 24 70 28 100-34 12-86 12-120 0 4-30 20-70 28-100z" fill="#f6c445" /><path d="M126 34l6 44c8 30 24 70 28 100-9 3-20 6-32 7 6-50 0-100-14-148 5-1 9-2 12-3z" fill="#dfa529" />
    <path d="M68 78c18 7 46 7 64 0" stroke="#c78b16" strokeWidth="4" fill="none" />{flowers([[84, 56], [112, 62], [78, 100], [104, 96], [126, 108], [66, 134], [92, 128], [118, 138], [60, 166], [84, 160], [108, 170], [138, 162]], '#fff', '#d9573a')}</>],
  quan: ['#f1cf73', <>
    <path d="M62 24h76l14 154h-42l-10-96-10 96H48z" fill="#24395c" /><path d="M112 24h26l14 154h-22c2-54-4-104-18-154z" fill="#1a2b47" /><path d="M62 24h76l1 13H61z" fill="#3a5480" /><path d="M66 40c2 14-2 22-8 26M134 40c-2 14 2 22 8 26" stroke="#3a5480" strokeWidth="3" fill="none" /><path d="M100 38v42" stroke="#14223a" strokeWidth="3" /><path d="M74 60l-6 116M126 60l6 116" stroke="#3a5480" strokeWidth="2" /></>],
  'nuoc-mam': ['#efd9a0', <>
    <ellipse cx="100" cy="182" rx="38" ry="6" fill="#00000026" /><path d="M88 14h24v18H88z" fill="#c8281c" /><path d="M90 32h20v22c0 10 22 14 22 34v88c0 4-3 6-6 6H74c-3 0-6-2-6-6V88c0-20 22-24 22-34z" fill="#9a3f12" /><path d="M110 32v22c0 10 22 14 22 34v88c0 4-3 6-6 6h-14c4-50 4-100-8-150z" fill="#7a2e0b" /><path d="M78 92c0-12 8-18 14-24" stroke="#d98a4d" strokeWidth="5" strokeLinecap="round" fill="none" />
    <path d="M68 102h64v56H68z" fill="#fff6d8" /><path d="M68 102h64v8H68zM68 150h64v8H68z" fill="#c8281c" /><path d="M80 130c10-12 28-12 36 0-8 12-26 12-36 0zM114 130l12-8v16z" fill="#1d3f8f" /><circle cx="90" cy="128" r="2.4" fill="#fff" /></>],
  gao: ['#7fb48f', <>
    <ellipse cx="100" cy="178" rx="58" ry="8" fill="#00000026" /><path d="M56 48c-12 40-14 92-6 126 30 8 70 8 100 0 8-34 6-86-6-126z" fill="#f7efdc" /><path d="M128 48h16c12 40 14 92 6 126-12 3-24 5-38 6 14-40 20-90 16-132z" fill="#e2d5b6" /><path d="M56 48c8-8 4-18 14-26 20 6 40 6 60 0 10 8 6 18 14 26-28 8-60 8-88 0z" fill="#efe3c6" /><path d="M56 48c28 8 60 8 88 0" stroke="#c8281c" strokeWidth="5" fill="none" />
    <circle cx="100" cy="114" r="34" fill="#1f7a4d" /><path d="M100 138c0-20 0-30 2-46" stroke="#ffe08a" strokeWidth="3.5" fill="none" strokeLinecap="round" /><g fill="#ffe08a"><ellipse cx="93" cy="98" rx="4" ry="8" transform="rotate(-30 93 98)" /><ellipse cx="110" cy="97" rx="4" ry="8" transform="rotate(32 110 97)" /><ellipse cx="91" cy="113" rx="4" ry="8" transform="rotate(-32 91 113)" /><ellipse cx="110" cy="112" rx="4" ry="8" transform="rotate(32 110 112)" /><ellipse cx="102" cy="88" rx="3.6" ry="8" /></g></>],
  'non-la': ['#d98aa0', <>
    <ellipse cx="100" cy="152" rx="86" ry="12" fill="#00000022" /><path d="M100 34 14 140c30 18 142 18 172 0z" fill="#f3e2b0" /><path d="M100 34l86 106c-14 8-40 12-70 13z" fill="#dcc588" /><g fill="none" stroke="#c0a45e" strokeWidth="2"><path d="M86 52c8 4 20 4 28 0M70 72c16 7 44 7 60 0M54 92c24 10 68 10 92 0M37 113c34 14 92 14 126 0" /><path d="M100 34 62 150M100 34v120M100 34l38 116" opacity=".6" /></g><path d="M44 146c10 34 100 34 112 0" fill="none" stroke="#8c2f5e" strokeWidth="6" strokeLinecap="round" /></>],
  'am-tra': ['#c4573b', <>
    <ellipse cx="96" cy="156" rx="84" ry="10" fill="#00000028" /><path d="M150 82c26-6 36 8 28 26-6 14-22 20-34 18" fill="none" stroke="#8fbfa9" strokeWidth="9" /><path d="M48 96 18 68l-6 8 30 50z" fill="#8fbfa9" /><path d="M42 106c0-30 24-44 56-44s56 14 56 44-20 48-56 48-56-18-56-48z" fill="#a9d4be" /><path d="M118 65c22 5 36 19 36 41 0 30-20 48-56 48 26-18 34-56 20-89z" fill="#86b89f" /><ellipse cx="98" cy="64" rx="30" ry="7" fill="#7aad94" /><path d="M72 62c4-14 48-14 52 0z" fill="#b9dfcb" /><circle cx="98" cy="46" r="7" fill="#7aad94" /><path d="M60 90c4-10 12-15 20-17" stroke="#dff2e7" strokeWidth="5" strokeLinecap="round" fill="none" />
    <g><path d="M118 134h42c0 16-8 26-21 26s-21-10-21-26z" fill="#c9e6d6" /><ellipse cx="139" cy="134" rx="21" ry="6" fill="#e5f4ec" /><ellipse cx="139" cy="135" rx="16" ry="4" fill="#b98a35" /></g></>],
  'to-gom': ['#f0e2c0', <>
    <ellipse cx="100" cy="164" rx="50" ry="8" fill="#00000024" /><path d="M20 76h160c-2 46-30 76-54 84H74c-24-8-52-38-54-84z" fill="#fdfaf0" /><path d="M180 76c-2 46-30 76-54 84h-22c26-18 42-46 46-84z" fill="#e3dcc7" /><ellipse cx="100" cy="76" rx="80" ry="16" fill="#fffef8" stroke="#2f6d7c" strokeWidth="4" /><ellipse cx="100" cy="78" rx="66" ry="10" fill="#e9e2ce" />
    <path d="M78 122c-4-12 4-20 14-18 4-8 14-8 16 0 14 2 20 12 14 24-8 12-38 10-44-6z" fill="#c8281c" /><path d="M118 116c10-14 22-14 26-8-8 0-10 4-10 10 4-2 8 0 8 4-10 0-14 6-22 4z" fill="#1f5b4d" /><path d="M78 118c-6-4-8-12-4-18 6 2 12 6 14 12z" fill="#e59a24" /><path d="M72 98c-2-6 2-8 4-6 0-4 6-4 5 0 4-1 4 4 1 6z" fill="#c8281c" /><path d="m70 102-6 3 7 2z" fill="#e59a24" /><path d="M92 136v10M104 136v10" stroke="#e59a24" strokeWidth="3" /></>],
  'binh-hoa': ['#3f7f8c', <>
    <ellipse cx="100" cy="184" rx="40" ry="6" fill="#00000030" /><g stroke="#2d5a34" strokeWidth="4" fill="none" strokeLinecap="round"><path d="M98 84C96 60 84 46 70 38M102 84c0-26 2-44 6-58M104 84c6-20 18-30 32-36" /></g><g fill="#f6c445"><circle cx="68" cy="36" r="12" /><circle cx="109" cy="24" r="13" /><circle cx="138" cy="46" r="12" /></g><g fill="#a65a12"><circle cx="68" cy="36" r="4.5" /><circle cx="109" cy="24" r="5" /><circle cx="138" cy="46" r="4.5" /></g>
    <path d="M86 82h28v14c0 10 28 20 28 50 0 24-14 38-42 38s-42-14-42-38c0-30 28-40 28-50z" fill="#d8c7a3" /><path d="M114 82v14c0 10 28 20 28 50 0 24-14 38-42 38 24-20 28-62 4-102z" fill="#b8a37a" /><path d="M86 82h28v14c0 6 12 12 20 24-6 6-10-2-16 6s-10-4-16 4-12-6-18 0-12-2-16-4c8-14 18-22 18-30z" fill="#6d8a72" /><ellipse cx="100" cy="82" rx="14" ry="4" fill="#4f6a55" /></>],
}
const PLAIN = ['#c3dccf', <><path d="M50 74h100l8 100H42z" fill="#fff" /><path d="M128 74h22l8 100h-34z" fill="#e2ebe6" /><path d="M74 88V60c0-34 52-34 52 0v28" fill="none" stroke="#0b5a4f" strokeWidth="6" strokeLinecap="round" /></>] as [string, ReactNode]

export function Art({ name, bare }: { name: string; bare?: boolean }) {
  const [bg, body] = ART[name] ?? PLAIN
  return <svg className="art" viewBox={bare ? '4 8 192 182' : '-14 -10 228 214'} preserveAspectRatio={bare ? 'xMidYMax meet' : 'xMidYMid slice'} style={bare ? undefined : { background: bg }} aria-hidden="true">{body}</svg>
}
