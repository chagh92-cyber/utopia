#!/usr/bin/env node
// 릴스 영상 생성기 v2: 애니메이션 + 그림(이모지) + 음성 해설.
//
// 사용법: npm run reel -- content/<id>/reel.json
// 결과:   같은 폴더의 reel/reel.mp4 (1080x1920, 30fps, H.264 + AAC), reel/cover.png
//
// 장면마다 HTML을 한 프레임씩 그려(애니메이션 시간을 직접 지정) 영상으로 만든다.
// 음성은 tools/tts.js(구글 Cloud TTS)로 장면별 해설을 만들고, 해설 길이에 맞춰 장면 길이를 늘린다.
// TTS를 쓸 수 없으면 음성 없이 만든다(경고만 출력).
//
// reel.json 형식:
// {
//   "brand": "@salmal.tech",
//   "notice": "표시 문구(선택)",
//   "theme": "dark" | "light",
//   "accent": "#5b8cff",
//   "bg": "#0d1117", "accent2": "#c0392b",  // 선택: 배경색, 보조 색(움직이는 원)
//   "voice": true,                       // 선택, 기본 true. 해설 음성 사용
//   "voiceName": "ko-KR-Chirp3-HD-Aoede", // 선택(기본: 사용자가 고른 목소리)
//   "speakingRate": 1.12,                // 선택, 말 빠르기
//   장면에 "image": "photos/a.jpg"(reel.json 기준 경로), "credit": "사진: ..." 를 넣으면 실사 배경(천천히 확대) + 출처 표기
//   "style": "hype",                     // 선택: 충격 연출(제목 쾅, 화면 흔들림, 번쩍임, 속도선)
//   "style": "cinema",                   // 선택: 영상미 강화(조명, 케이지, 입자, 그레인, 마스크 등장, 형광 강조, VS 화면, 효과음·비트). 아래 cinemaHtml 설명 참고
//   "music": false,                      // 선택: cinema에서 효과음·배경 비트 끄기
//   "scenes": [
//     {
//       "icon": "📺",                     // 선택. 이모지 그림(튀어나오며 등장, 둥실 움직임)
//       "kicker": "작은 머리말(선택)",
//       "title": "큰 글자. {n}은 count 값으로 바뀌며 숫자가 올라간다",
//       "body": "본문(선택). 줄마다 차례로 등장",
//       "count": { "to": 490800, "from": 0, "format": "comma" },   // 선택
//       "say": "이 장면에서 읽을 해설(선택, 없으면 title + body를 읽는다)",
//       "seconds": 2.5                     // 최소 길이. 해설이 길면 자동으로 늘어난다
//     }
//   ]
// }
// 화면 아래 약 25%와 오른쪽 끝은 인스타그램 UI가 덮으므로 글자를 두지 않는다.
const fs = require('fs');
const path = require('path');
const { execFileSync, spawn } = require('child_process');
const { pathToFileURL } = require('url');
const { synthesize } = require('./tts');

const W = 1080;
const H = 1920;
const FPS = 30;

const esc = (s) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function fontFaces() {
  const dir = path.join(__dirname, '..', 'node_modules', 'pretendard', 'dist', 'web', 'static', 'woff2');
  return [[500, 'Medium'], [700, 'Bold'], [800, 'ExtraBold']]
    .map(([w, n]) => {
      const file = path.join(dir, `Pretendard-${n}.woff2`);
      if (!fs.existsSync(file)) throw new Error('글꼴 파일이 없습니다. 먼저 npm install을 실행하세요.');
      return `@font-face{font-family:"Pretendard";font-weight:${w};src:url("${pathToFileURL(file)}") format("woff2");}`;
    })
    .join('\n');
}

function sceneHtml(spec, scene, index, total, duration) {
  const dark = spec.theme !== 'light';
  const isHex = (v) => /^#[0-9a-fA-F]{3,8}$/.test(v || '');
  const bg = isHex(spec.bg) ? spec.bg : (dark ? '#121216' : '#f7f5f0');
  const fg = dark ? '#f4f4f6' : '#16161a';
  const sub = dark ? '#c2c2cf' : '#45454f';
  const accent = /^#[0-9a-fA-F]{3,8}$/.test(spec.accent || '') ? spec.accent : '#5b8cff';
  const hook = index === 0;
  const titleHtml = esc(scene.title).replace(/\n/g, '<br>').replace('{n}', '<span id="count"></span>');
  const bodyLines = scene.body ? String(scene.body).split('\n') : [];
  const outAt = Math.max(0, duration - 0.22);
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>
${fontFaces()}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden}
body{background:${bg};color:${fg};font-family:"Pretendard","Noto Color Emoji",sans-serif;word-break:keep-all;overflow-wrap:anywhere;position:relative}
.blob{position:absolute;border-radius:50%;filter:blur(90px);opacity:${dark ? 0.35 : 0.25}}
.b1{width:760px;height:760px;background:${accent};left:-220px;top:220px;animation:drift1 6s ease-in-out infinite alternate}
.b2{width:620px;height:620px;background:${isHex(spec.accent2) ? spec.accent2 : (dark ? '#8a5cff' : '#ffb35c')};right:-200px;top:900px;animation:drift2 7s ease-in-out infinite alternate}
@keyframes drift1{to{transform:translate(160px,120px) scale(1.1)}}
@keyframes drift2{to{transform:translate(-140px,-160px) scale(0.92)}}
.wrap{position:absolute;inset:0;padding:0 96px 0 84px;display:flex;flex-direction:column;
  animation:out .22s ease-in ${outAt}s forwards}
@keyframes out{to{opacity:0;transform:translateY(-24px)}}
.notice{margin:0 -96px 0 -84px;padding:150px 84px 26px;background:${accent};color:${dark ? '#0b0b0e' : '#fff'};font-size:34px;font-weight:800;line-height:1.35}
.prog{margin-top:${spec.notice ? 36 : 150}px;height:8px;display:flex;gap:10px}
.prog i{flex:1;border-radius:4px;background:${dark ? '#2a2a33' : '#dedbd3'};overflow:hidden}
.prog i.done{background:${accent}}
.prog i.now::after{content:"";display:block;height:100%;width:100%;background:${accent};transform-origin:left;
  animation:fill ${duration}s linear forwards;transform:scaleX(0)}
@keyframes fill{to{transform:scaleX(1)}}
.main{flex:1;display:flex;flex-direction:column;justify-content:center;padding-bottom:${Math.round(H * 0.25)}px}
.icon{font-size:${hook ? 210 : 170}px;line-height:1;margin-bottom:40px;display:inline-block;
  animation:pop ${hook ? '.3s' : '.45s'} cubic-bezier(.2,1.6,.4,1) both, float 2.4s ease-in-out .45s infinite alternate}
@keyframes pop{from{transform:scale(0) rotate(-12deg);opacity:0}to{transform:scale(1) rotate(0);opacity:1}}
@keyframes float{to{transform:translateY(-18px) rotate(3deg)}}
.kicker{font-size:46px;font-weight:700;color:${accent};margin-bottom:30px;animation:fade .35s ease-out .08s both}
.title{font-size:${hook ? 112 : 88}px;font-weight:800;line-height:1.16;letter-spacing:-0.035em;animation:up ${hook ? '.3s' : '.5s'} cubic-bezier(.2,.9,.3,1) ${hook ? '0s' : '.15s'} both}
.body{margin-top:50px;font-size:52px;font-weight:500;line-height:1.55;color:${sub};letter-spacing:-0.015em}
.body div{animation:up .45s cubic-bezier(.2,.9,.3,1) both}
@keyframes up{from{opacity:0;transform:translateY(46px)}to{opacity:1;transform:none}}
@keyframes fade{from{opacity:0}to{opacity:1}}
#count{color:${accent}}
.photo{position:absolute;inset:0;background-size:cover;background-position:center;transform-origin:50% 40%;animation:kb ${duration}s linear both}
@keyframes kb{from{transform:scale(1.08)}to{transform:scale(1.22) translate(-1.5%,-1.5%)}}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.35) 0%,rgba(0,0,0,.15) 35%,rgba(0,0,0,.78) 70%,rgba(0,0,0,.92) 100%)}
.credit{position:absolute;right:40px;bottom:${Math.round(H * 0.25) - 92}px;font-size:24px;color:rgba(255,255,255,.75);max-width:560px;text-align:right}
${spec.style === 'hype' ? `
.speed{position:absolute;inset:-40%;background:repeating-linear-gradient(115deg,transparent 0 46px,rgba(255,255,255,.045) 46px 50px);animation:rush .9s linear infinite}
@keyframes rush{to{transform:translate(-200px,90px)}}
.vig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,transparent 45%,rgba(0,0,0,.75) 100%);pointer-events:none}
.flash{position:absolute;inset:0;background:${isHex(spec.accent2) ? spec.accent2 : accent};mix-blend-mode:screen;animation:flash .28s ease-out both;pointer-events:none}
@keyframes flash{from{opacity:.7}to{opacity:0}}
.main{animation:shake .32s linear .05s both}
@keyframes shake{0%{transform:translate(0,0)}20%{transform:translate(-14px,8px)}40%{transform:translate(12px,-10px)}60%{transform:translate(-8px,6px)}80%{transform:translate(6px,-4px)}100%{transform:none}}
.title{font-weight:900;text-shadow:4px 0 0 ${isHex(spec.accent2) ? spec.accent2 : '#c0392b'},-3px 0 0 rgba(0,200,255,.55);animation:slam .26s cubic-bezier(.2,1.4,.4,1) ${hook ? '0s' : '.08s'} both, zoom ${duration}s linear .3s both}
@keyframes slam{from{opacity:0;transform:scale(1.9);filter:blur(10px)}to{opacity:1;transform:scale(1);filter:none}}
@keyframes zoom{from{transform:scale(1)}to{transform:scale(1.06)}}
.kicker{text-transform:uppercase;letter-spacing:.02em}
` : ''}
.foot{position:absolute;left:84px;bottom:${Math.round(H * 0.25) - 90}px;font-size:34px;font-weight:700;color:${sub}}
</style></head><body>
${scene.image ? `<div class="photo" style="background-image:url('${scene.imageUrl}')"></div><div class="shade"></div>` : '<div class="blob b1"></div><div class="blob b2"></div>'}${spec.style === 'hype' ? '<div class="speed"></div><div class="vig"></div><div class="flash"></div>' : ''}
<div class="wrap">
${spec.notice ? `<div class="notice">${esc(spec.notice)}</div>` : ''}
<div class="prog">${Array.from({ length: total }, (_, i) => `<i class="${i < index ? 'done' : i === index ? 'now' : ''}"></i>`).join('')}</div>
<div class="main">
  ${scene.icon && !scene.art ? `<div><span class="icon">${esc(scene.icon)}</span></div>` : ''}
  ${scene.kicker ? `<div class="kicker">${esc(scene.kicker)}</div>` : ''}
  <div class="title">${titleHtml}</div>
  ${bodyLines.length ? `<div class="body">${bodyLines.map((l, i) => `<div style="animation-delay:${(0.55 + i * 0.28).toFixed(2)}s">${esc(l) || '&nbsp;'}</div>`).join('')}</div>` : ''}
</div>
<div class="foot">${esc(spec.brand)}</div>
${scene.credit ? `<div class="credit">${esc(scene.credit)}</div>` : ''}
</div>
<script>
const C = ${JSON.stringify(scene.count || null)};
window.__seek = (t) => {
  for (const a of document.getAnimations()) { a.pause(); a.currentTime = t * 1000; }
  if (C) {
    const k = Math.min(1, Math.max(0, (t - 0.3) / 1.0));
    const e = 1 - Math.pow(1 - k, 3);
    const v = Math.round((C.from || 0) + ((C.to) - (C.from || 0)) * e);
    document.getElementById('count').textContent = C.format === 'plain' ? String(v) : v.toLocaleString('ko-KR');
  }
};
</script>
</body></html>`;
}


// ── cinema 스타일: 영상미 강화(조명·케이지 실루엣·불씨 입자·필름 그레인·글자 마스크 등장·형광 강조·VS 분할 화면) ──
// reel.json에 "style": "cinema"를 넣으면 쓴다. 장면 필드 추가:
//   "big": "D-7"        배경에 크게 깔리는 글자(선택)
//   "image": "img/1.png" AI 이미지 배경(선택, reel.json 기준 경로). 확대·이동·빛 줄기·흔들림으로 움직인다.
//   "imageFocus": "top"|"center"|"bottom"  이미지에서 보일 위치(선택)
//   제목/본문 안의 *단어*  강조색 형광펜으로 칠해진다
//   "vs": { "left": {"name":"황인수","sub":"9승 2패","flag":"🇰🇷"}, "right": {...} }  좌우 대결 화면(선택)

// ── 선수별 그래픽(코드로 그리는 네온 라인 일러스트, 실존 인물 얼굴·공식 이미지 없음) ──
// 장면에 "art": {"type": ..., ...}를 넣으면 화면 아래쪽에 그려진다(아이콘 대신).
//   medal   {label, sub}          메달(예: label "U23", sub "GOLD")
//   belt    {label}               챔피언 벨트(가운데 판에 글자)
//   counter {to, unit, label}     숫자가 0부터 올라가는 달력(출처 있는 숫자만)
//   fist    {label}               주먹 + 충격 파열(예: "KO")
//   scale   {label}               체급 저울
//   stages  {items:["UFC",...]}   무대 기둥이 차례로 솟음
//   rank    {label}               막대그래프 맨 위 1위
//   streak  {items:["W","W","?"]} 연승 도장
//   fighter {label}               파이팅 자세 실루엣(얼굴 없음)
//   duo     {left, right}         마주 선 두 실루엣
function artSvg(art, accent, red) {
  const e = (t) => esc(String(t == null ? '' : t));
  const L = (d, extra = '') => `<path class="dr" pathLength="1" d="${d}" ${extra}/>`;
  const T = (x, y, t, size, cls = 'at', anchor = 'middle') => `<text class="${cls}" x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}">${e(t)}</text>`;
  const figure = (x, flip, col) => `<g class="fig" transform="translate(${x},0) scale(${flip ? -1 : 1},1)" style="stroke:${col}">
    <circle class="dr" pathLength="1" cx="0" cy="70" r="34"/>
    ${L('M0 108 L-10 240')}${L('M-2 130 L55 160 L88 112')}<circle class="dr" pathLength="1" cx="96" cy="100" r="17"/>
    ${L('M-2 130 L-45 170 L5 150')}${L('M-10 240 L-58 330 L-74 420')}${L('M-10 240 L42 330 L68 420')}</g>`;
  switch (art.type) {
    case 'medal': return `${L('M430 20 L500 200 L570 20', `style="stroke:${red}"`)}${L('M470 20 L500 110 L530 20', `style="stroke:${red}"`)}
      <circle class="dr" pathLength="1" cx="500" cy="300" r="130"/><circle class="dr d2" pathLength="1" cx="500" cy="300" r="100"/>
      ${T(500, 322, art.label || '', 74)}${art.sub ? T(500, 482, art.sub, 46, 'as') : ''}<g class="spark">${[0, 1, 2, 3, 4, 5].map((k) => { const a = k * Math.PI / 3; return L(`M${500 + 155 * Math.cos(a)} ${300 + 155 * Math.sin(a)} L${500 + 185 * Math.cos(a)} ${300 + 185 * Math.sin(a)}`); }).join('')}</g>`;
    case 'belt': return `${L('M60 210 Q500 150 940 210 L940 330 Q500 270 60 330 Z')}
      ${L('M330 140 L670 140 L700 240 L670 400 L330 400 L300 240 Z', `class="dr d2" style="fill:${accent}22"`)}
      <circle class="dr d2" pathLength="1" cx="160" cy="265" r="40"/><circle class="dr d2" pathLength="1" cx="840" cy="265" r="40"/>
      ${T(500, 292, art.label || 'CHAMP', 76)}`;
    case 'counter': { const n = parseInt(art.to, 10) || 0; return `${L('M250 60 L750 60 L750 440 L250 440 Z')}${L('M250 140 L750 140', 'class="dr d2"')}
      ${L('M330 30 L330 90', 'class="dr d2"')}${L('M670 30 L670 90', 'class="dr d2"')}
      <foreignObject x="250" y="150" width="500" height="200"><div xmlns="http://www.w3.org/1999/xhtml" class="cnt" style="--to:${n}"></div></foreignObject>
      ${T(500, 410, art.unit || '', 52, 'as')}${art.label ? T(500, 112, art.label, 40, 'ak') : ''}`; }
    case 'fist': return `<g class="burst">${Array.from({ length: 12 }, (_, k) => { const a = k * Math.PI / 6; return L(`M${500 + 150 * Math.cos(a)} ${240 + 150 * Math.sin(a)} L${500 + 260 * Math.cos(a)} ${240 + 260 * Math.sin(a)}`, `style="stroke:${k % 2 ? red : accent}"`); }).join('')}</g>
      ${L('M410 180 Q410 130 455 130 L560 130 Q600 130 600 175 L600 300 Q600 350 550 350 L450 350 Q410 350 410 300 Z', `style="fill:#0b0b0e"`)}${L('M455 130 L455 220 M505 130 L505 220 M555 130 L555 220', 'class="dr d2"')}${L('M410 260 L520 260 Q545 260 545 235', 'class="dr d2"')}
      ${art.label ? T(500, 470, art.label, 80) : ''}`;
    case 'scale': return `${L('M500 60 L500 400 M380 420 L620 420')}${L('M200 140 L800 140', 'class="dr swing"')}
      ${L('M200 140 L140 290 L260 290 Z M800 140 L740 290 L860 290 Z', 'class="dr d2 swing"')}<circle class="dr" pathLength="1" cx="500" cy="60" r="18"/>
      ${art.label ? T(500, 250, art.label, 60) : ''}`;
    case 'stages': { const it = (art.items || []).slice(0, 4), n = it.length || 1, w = 800 / n; return it.map((t, k) => { const x = 100 + k * w + 20, h = 170 + k * 70; return `<g class="rise" style="animation-delay:${(0.5 + k * 0.25).toFixed(2)}s"><rect class="dr" pathLength="1" x="${x}" y="${440 - h}" width="${w - 40}" height="${h}" style="fill:${accent}${k === n - 1 ? '33' : '14'}"/>${T(x + (w - 40) / 2, 440 - h - 22, t, 54)}</g>`; }).join('') + L('M80 440 L920 440'); }
    case 'rank': return [0.35, 0.55, 0.45, 1].map((v, k) => { const x = 170 + k * 180, h = 330 * v; return `<rect class="dr gro${k === 3 ? ' top' : ''}" pathLength="1" x="${x}" y="${420 - h}" width="120" height="${h}" style="animation-delay:${(0.4 + k * 0.15).toFixed(2)}s"/>`; }).join('') + T(770, 60, '#1', 80) + (art.label ? T(500, 490, art.label, 44, 'as') : '') + L('M120 420 L900 420');
    case 'streak': { const it = (art.items || ['W', 'W', '?']).slice(0, 4), n = it.length; return it.map((t, k) => { const x = 500 + (k - (n - 1) / 2) * 230; return `<g class="stamp" style="animation-delay:${(0.5 + k * 0.3).toFixed(2)}s;transform-origin:${x}px 240px"><rect x="${x - 95}" y="145" width="190" height="190" rx="22" style="fill:${t === '?' ? '#0b0b0e' : accent};stroke:${accent};stroke-width:8"/>${T(x, 280, t, 120, t === '?' ? 'at' : 'aw')}</g>`; }).join('') + (art.label ? T(500, 450, art.label, 46, 'as') : ''); }
    case 'duo': return `${figure(300, false, red)}${figure(700, true, '#3b82f6')}${T(300, 478, art.left || '', 46, 'as')}${T(700, 478, art.right || '', 46, 'as')}<g class="spark">${L('M480 140 L520 200 M520 140 L480 200')}</g>`;
    case 'fighter': default: return `${figure(500, false, accent)}${art.label ? T(500, 478, art.label, 46, 'as') : ''}`;
  }
}

function cinemaHtml(spec, scene, index, total, duration, grainUrl) {
  const isHex = (v) => /^#[0-9a-fA-F]{3,8}$/.test(v || '');
  const bg = isHex(spec.bg) ? spec.bg : '#0b0d12';
  const accent = isHex(spec.accent) ? spec.accent : '#f5b700';
  const red = isHex(spec.accent2) ? spec.accent2 : '#c0392b';
  const hook = index === 0;
  const last = index === total - 1;
  const mark = (t) => esc(t).replace(/\*(.+?)\*/g, '<b class="hl"><span>$1</span></b>');
  const titleLines = String(scene.title).split('\n');
  const bodyLines = scene.body ? String(scene.body).split('\n') : [];
  const outAt = Math.max(0, duration - 0.2);
  // 장면마다 고정된 무작위(같은 장면은 항상 같은 그림)
  let seed = (index + 1) * 9973;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const embers = Array.from({ length: 26 }, () => {
    const x = Math.round(rnd() * W), sz = (2 + rnd() * 6).toFixed(1), d = (3 + rnd() * 5).toFixed(2), dl = (-rnd() * 8).toFixed(2), dx = Math.round((rnd() - 0.5) * 220);
    return `<i style="left:${x}px;width:${sz}px;height:${sz}px;animation-duration:${d}s;animation-delay:${dl}s;--dx:${dx}px"></i>`;
  }).join('');
  const octa = (r) => {
    const pts = Array.from({ length: 8 }, (_, k) => { const a = Math.PI / 8 + (k * Math.PI) / 4; return `${(500 + r * Math.cos(a)).toFixed(1)},${(500 + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
    return `<polygon points="${pts}"/>`;
  };
  const vs = scene.vs;
  const side = (o, cls) => `<div class="side ${cls}"><div class="sflag">${esc(o.flag || '')}</div><div class="sname">${mark(o.name || '')}</div>${o.sub ? `<div class="ssub">${mark(o.sub)}</div>` : ''}</div>`;
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>
${fontFaces()}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden}
body{background:${bg};color:#f6f6f8;font-family:"Pretendard","Noto Color Emoji",sans-serif;word-break:keep-all;overflow-wrap:anywhere;position:relative}
.bgwrap{position:absolute;inset:-6%;animation:push ${duration}s linear both}
@keyframes push{from{transform:scale(1.02) translateY(10px)}to{transform:scale(1.1) translateY(-20px)}}
.grad{position:absolute;inset:0;background:radial-gradient(ellipse 80% 55% at 50% 38%,${accent}33 0%,transparent 60%),radial-gradient(ellipse 70% 50% at 85% 85%,${red}40 0%,transparent 65%),linear-gradient(180deg,#05060a 0%,${bg} 45%,#05060a 100%)}
.beam{position:absolute;left:50%;top:-30%;width:1400px;height:2600px;margin-left:-700px;background:conic-gradient(from 180deg at 50% 0%,transparent 0deg,transparent 168deg,rgba(255,240,200,.16) 176deg,rgba(255,240,200,.28) 180deg,rgba(255,240,200,.16) 184deg,transparent 192deg);transform-origin:50% 0;animation:sweep ${Math.max(4, duration)}s ease-in-out both;filter:blur(6px)}
@keyframes sweep{from{transform:rotate(-14deg)}to{transform:rotate(12deg)}}
.cage{position:absolute;left:50%;top:44%;width:1500px;height:1500px;margin:-750px 0 0 -750px;opacity:.16;animation:spin 40s linear both}
.cage svg{width:100%;height:100%}.cage polygon{fill:none;stroke:${accent};stroke-width:3}
.cage polygon+polygon{stroke-width:1.5;stroke-dasharray:6 10}
@keyframes spin{from{transform:rotate(${index * 9}deg) scale(.95)}to{transform:rotate(${index * 9 + 18}deg) scale(1.05)}}
.big{position:absolute;left:-2%;right:-2%;top:30%;text-align:center;font-size:${scene.big && String(scene.big).length <= 3 ? 620 : 400}px;font-weight:800;line-height:1;letter-spacing:-.06em;color:transparent;-webkit-text-stroke:3px ${accent}55;opacity:.9;white-space:nowrap;animation:bigin ${duration}s cubic-bezier(.1,.8,.2,1) both}
@keyframes bigin{0%{transform:scale(1.35);opacity:0}12%{opacity:.9}100%{transform:scale(1);opacity:.75}}
.embers i{position:absolute;bottom:-20px;border-radius:50%;background:radial-gradient(circle,#ffd27a 0%,${accent} 40%,transparent 70%);box-shadow:0 0 12px ${accent};animation:rise linear infinite}
@keyframes rise{from{transform:translate(0,0);opacity:0}10%{opacity:.9}to{transform:translate(var(--dx),-${H + 80}px);opacity:0}}
.grain{position:absolute;inset:-50%;background:url('${grainUrl}');opacity:.11;mix-blend-mode:overlay;animation:grain .5s steps(6) infinite;pointer-events:none}
@keyframes grain{0%{transform:translate(0,0)}20%{transform:translate(-7%,4%)}40%{transform:translate(5%,-6%)}60%{transform:translate(-3%,8%)}80%{transform:translate(8%,2%)}100%{transform:translate(-5%,-3%)}}
.vig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 42%,transparent 40%,rgba(0,0,0,.82) 100%);pointer-events:none}
.bars{position:absolute;left:0;right:0;height:70px;background:#000}.bars.t{top:0}.bars.b{bottom:0}
.wipe{position:absolute;inset:0;background:${accent};clip-path:polygon(0 0,0 0,0 100%,0 100%);animation:wipe .42s cubic-bezier(.7,0,.2,1) both;z-index:9}
.wipe::after{content:"";position:absolute;inset:0;background:${red};clip-path:polygon(0 0,0 0,0 100%,0 100%);animation:wipe .42s cubic-bezier(.7,0,.2,1) .06s both}
@keyframes wipe{0%{clip-path:polygon(0 0,0 0,-30% 100%,-30% 100%)}50%{clip-path:polygon(0 0,130% 0,100% 100%,-30% 100%)}100%{clip-path:polygon(130% 0,130% 0,100% 100%,100% 100%)}}
.flash{position:absolute;inset:0;background:#fff;opacity:0;animation:flash .35s ease-out .3s both;z-index:8;pointer-events:none;mix-blend-mode:overlay}
@keyframes flash{0%{opacity:.55}100%{opacity:0}}
.wrap{position:absolute;inset:0;padding:0 96px 0 84px;display:flex;flex-direction:column;animation:out .2s ease-in ${outAt}s forwards;z-index:5}
@keyframes out{to{opacity:0;transform:scale(1.06);filter:blur(8px)}}
.prog{margin-top:150px;height:8px;display:flex;gap:10px}
.prog i{flex:1;border-radius:4px;background:rgba(255,255,255,.16);overflow:hidden}
.prog i.done{background:${accent}}
.prog i.now::after{content:"";display:block;height:100%;width:100%;background:${accent};transform-origin:left;animation:fill ${duration}s linear forwards;transform:scaleX(0)}
@keyframes fill{to{transform:scaleX(1)}}
.main{flex:1;display:flex;flex-direction:column;justify-content:center;padding-bottom:${Math.round(H * (scene.art ? 0.5 : 0.25))}px;animation:drift ${duration}s linear both}
@keyframes drift{from{transform:scale(1)}to{transform:scale(1.04)}}
.icon{font-size:${hook ? 190 : 150}px;line-height:1;margin-bottom:34px;display:inline-block;filter:drop-shadow(0 0 30px ${accent}aa) drop-shadow(0 14px 18px rgba(0,0,0,.6));animation:pop .5s cubic-bezier(.2,1.6,.4,1) .28s both, float 2.6s ease-in-out .8s infinite alternate}
@keyframes pop{from{transform:scale(0) rotate(-20deg);opacity:0}to{transform:scale(1) rotate(0);opacity:1}}
@keyframes float{to{transform:translateY(-16px) rotate(4deg)}}
.kicker{align-self:flex-start;font-size:40px;font-weight:800;color:#0b0b0e;background:${accent};padding:10px 22px 12px;border-radius:6px;margin-bottom:30px;transform:skewX(-8deg);box-shadow:0 8px 30px ${accent}66;animation:kin .4s cubic-bezier(.2,1.2,.3,1) .34s both}
@keyframes kin{from{opacity:0;transform:skewX(-8deg) translateX(-80px)}to{opacity:1;transform:skewX(-8deg)}}
.title{font-size:${hook ? 116 : 92}px;font-weight:800;line-height:1.14;letter-spacing:-.04em;text-shadow:0 6px 30px rgba(0,0,0,.7)}
.title .ln{display:block;overflow:hidden;padding:0 .04em .06em}
.title .ln>span{display:inline-block;animation:rise2 .55s cubic-bezier(.15,.9,.25,1) both}
@keyframes rise2{from{transform:translateY(110%) skewY(6deg);opacity:0}to{transform:none;opacity:1}}
.hl{font-weight:inherit;position:relative;display:inline-block;color:#0b0b0e;padding:0 .12em;margin:0 -.04em}
.hl::before{content:"";position:absolute;inset:.08em -.02em .02em;background:${accent};transform-origin:left;transform:scaleX(0) skewX(-6deg);animation:hl .45s cubic-bezier(.6,0,.2,1) ${hook ? '.45s' : '1s'} both;z-index:-1;box-shadow:0 0 40px ${accent}88}
.hl>span{position:relative;color:#fff;animation:hlc .2s linear ${hook ? '.6s' : '1.15s'} both}
@keyframes hlc{to{color:#0b0b0e}}
@keyframes hl{to{transform:scaleX(1) skewX(-6deg)}}
.body{animation:bfade .25s ease-out ${hook ? '.3s' : '.7s'} both;margin-top:46px;font-size:50px;font-weight:700;line-height:1.5;color:#d9d9e2;letter-spacing:-.015em;border-left:8px solid ${accent};padding-left:28px}
.body div{animation:up .45s cubic-bezier(.2,.9,.3,1) both}
@keyframes bfade{from{opacity:0}to{opacity:1}}
@keyframes up{from{opacity:0;transform:translateX(-40px)}to{opacity:1;transform:none}}
.foot{position:absolute;left:84px;bottom:${Math.round(H * 0.25) - 90}px;font-size:34px;font-weight:800;color:#fff;opacity:.85;letter-spacing:.01em}
.foot::before{content:"";display:inline-block;width:16px;height:16px;border-radius:50%;background:${red};margin-right:12px;box-shadow:0 0 14px ${red};animation:rec 1s steps(2) infinite}
@keyframes rec{50%{opacity:.2}}
/* AI 이미지 장면(scene.image): 켄번스 확대·이동, 원근 흔들림, 빛 줄기, 입자, 색보정 */
.photo{position:absolute;inset:0;z-index:1;overflow:hidden;animation:phin .7s cubic-bezier(.2,.9,.2,1) both}
@keyframes phin{from{opacity:0;filter:blur(14px) brightness(1.8)}to{opacity:1;filter:none}}
.photo .pimg{position:absolute;inset:-9%;background:center ${scene.imageFocus === 'top' ? '20%' : scene.imageFocus === 'bottom' ? '80%' : '50%'}/cover no-repeat url('${scene.imageUrl || ''}');animation:kb ${duration}s cubic-bezier(.25,.1,.25,1) both, sway 3.2s ease-in-out infinite alternate}
@keyframes kb{from{transform:scale(1.22) translate(${index % 2 ? '-3%' : '3%'},2%)}to{transform:scale(1.04) translate(${index % 2 ? '2%' : '-2%'},-1%)}}
@keyframes sway{from{rotate:-.6deg}to{rotate:.6deg}}
.photo .pglow{position:absolute;inset:-9%;background:inherit;background:center/cover no-repeat url('${scene.imageUrl || ''}');filter:blur(26px) saturate(1.6);opacity:.55;mix-blend-mode:screen;animation:kb ${duration}s cubic-bezier(.25,.1,.25,1) both, glow 1.6s ease-in-out infinite alternate}
@keyframes glow{from{opacity:.25}to{opacity:.6}}
.photo .psweep{position:absolute;inset:-20%;background:linear-gradient(110deg,transparent 35%,rgba(255,235,190,.22) 48%,rgba(255,255,255,.34) 50%,rgba(255,235,190,.22) 52%,transparent 65%);animation:psw ${Math.max(2.2, duration * 0.8)}s ease-in-out .5s both}
@keyframes psw{from{transform:translateX(-70%)}to{transform:translateX(70%)}}
.photo .pgrade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,6,10,.55) 0%,rgba(5,6,10,.15) 30%,rgba(5,6,10,.35) 55%,rgba(5,6,10,.92) 100%),radial-gradient(ellipse 90% 60% at 30% 40%,rgba(5,6,10,.55),transparent 70%)}
.photo .ptint{position:absolute;inset:0;background:linear-gradient(160deg,${accent}22,transparent 40%,${red}33);mix-blend-mode:overlay}
.photo .pshake{position:absolute;inset:0;animation:shake .35s steps(4) .05s both}
@keyframes shake{0%{transform:translate(0,0)}25%{transform:translate(-10px,6px)}50%{transform:translate(8px,-8px)}75%{transform:translate(-5px,4px)}100%{transform:none}}
/* 선수별 그래픽 */
.art{position:absolute;left:40px;right:40px;top:${Math.round(H * 0.475)}px;height:500px;z-index:4;animation:artin .5s cubic-bezier(.2,1,.3,1) .45s both}
.art svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 0 18px ${accent}aa) drop-shadow(0 0 40px ${accent}44)}
.art .dr{fill:none;stroke:${accent};stroke-width:12;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1;animation:draw 1.1s cubic-bezier(.5,0,.2,1) .5s forwards}
.art .d2{stroke-width:7;animation-delay:.8s}
.art .fig .dr{stroke:inherit}
@keyframes draw{to{stroke-dashoffset:0}}
@keyframes artin{from{opacity:0;transform:translateY(60px) scale(.9)}to{opacity:1;transform:none}}
.art text{font-family:"Pretendard",sans-serif;font-weight:800;letter-spacing:-.02em;animation:up .4s ease-out 1.1s both}
.art .at{fill:#fff}.art .aw{fill:#0b0b0e}.art .as{fill:#d9d9e2;font-weight:700}.art .ak{fill:${accent}}
.art .spark,.art .burst{transform-origin:500px 260px;animation:pulse 1.2s ease-in-out 1.2s infinite alternate}
@keyframes pulse{from{opacity:.5;transform:scale(.94)}to{opacity:1;transform:scale(1.06)}}
.art .swing{transform-origin:500px 140px;animation:draw 1.1s cubic-bezier(.5,0,.2,1) .5s forwards,swing 2.4s ease-in-out 1.4s infinite alternate}
@keyframes swing{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}
.art .rise{animation:risev .55s cubic-bezier(.2,1.2,.3,1) both;transform-box:fill-box;transform-origin:bottom}
@keyframes risev{from{transform:scaleY(0);opacity:0}to{transform:none;opacity:1}}
.art .gro{transform-box:fill-box;transform-origin:bottom;animation:risev .6s cubic-bezier(.2,1.2,.3,1) both;stroke-dashoffset:0}
.art .gro.top{fill:${accent}55}
.art .stamp{animation:stamp .35s cubic-bezier(.2,1.6,.4,1) both}
@keyframes stamp{from{transform:scale(2.4) rotate(-12deg);opacity:0}to{transform:scale(1) rotate(-3deg);opacity:1}}
@property --n{syntax:"<integer>";inherits:false;initial-value:0}
.art .cnt{--n:0;counter-reset:n var(--n);font:800 150px/200px "Pretendard",sans-serif;color:#fff;text-align:center;letter-spacing:-.04em;animation:count 1s cubic-bezier(.2,.8,.2,1) .5s forwards}
.art .cnt::after{content:counter(n)}
@keyframes count{to{--n:var(--to)}}
/* VS 화면 */
.vs{position:absolute;inset:0;z-index:4}
.vs .side{position:absolute;left:0;right:0;height:50%;display:flex;flex-direction:column;justify-content:center;padding:0 90px}
.vs .l{top:0;background:linear-gradient(160deg,${red}dd,#2a0b0b 80%);clip-path:polygon(0 0,100% 0,100% 82%,0 100%);animation:inL .55s cubic-bezier(.2,1,.3,1) .2s both;padding-top:120px}
.vs .r{bottom:0;background:linear-gradient(200deg,#1d4ed8dd,#08132e 80%);clip-path:polygon(0 18%,100% 0,100% 100%,0 100%);animation:inR .55s cubic-bezier(.2,1,.3,1) .3s both;align-items:flex-end;text-align:right;padding-bottom:${Math.round(H * 0.26)}px}
@keyframes inL{from{transform:translateX(-110%)}to{transform:none}}
@keyframes inR{from{transform:translateX(110%)}to{transform:none}}
.sflag{font-size:120px;line-height:1;margin-bottom:18px}
.sname{font-size:104px;font-weight:800;letter-spacing:-.04em;line-height:1.05;text-shadow:0 8px 30px rgba(0,0,0,.6)}
.ssub{font-size:46px;font-weight:700;color:rgba(255,255,255,.85);margin-top:14px}
.vsmark{position:absolute;left:50%;top:47%;transform:translate(-50%,-50%);font-size:230px;font-weight:800;font-style:italic;color:${accent};-webkit-text-stroke:6px #0b0b0e;text-shadow:0 0 60px ${accent},0 10px 0 #000;z-index:6;animation:vsin .4s cubic-bezier(.2,1.8,.4,1) .65s both}
@keyframes vsin{from{transform:translate(-50%,-50%) scale(3) rotate(-20deg);opacity:0}to{transform:translate(-50%,-50%) scale(1) rotate(-8deg);opacity:1}}
.vshead{position:absolute;left:84px;right:96px;top:190px;z-index:6;font-size:56px;font-weight:800;text-shadow:0 4px 20px #000;animation:up .4s ease-out 1s both}
</style></head><body>
${scene.imageUrl && !vs ? `<div class="photo"><div class="pshake"><div class="pimg"></div><div class="pglow"></div></div><div class="ptint"></div><div class="psweep"></div><div class="pgrade"></div></div>` : ''}
<div class="bgwrap"${scene.imageUrl && !vs ? ' style="opacity:.55;mix-blend-mode:screen;z-index:2"' : ''}><div class="grad"></div><div class="beam"></div><div class="cage"><svg viewBox="0 0 1000 1000">${octa(470)}${octa(400)}</svg></div>
${scene.big ? `<div class="big">${esc(scene.big)}</div>` : ''}<div class="embers">${embers}</div></div>
${vs ? `<div class="vs">${side(vs.left || {}, 'l')}${side(vs.right || {}, 'r')}</div><div class="vsmark">VS</div><div class="vshead">${mark(scene.kicker || '')}</div>` : ''}
${scene.art && !vs ? `<div class="art"><svg viewBox="0 0 1000 500">${artSvg(scene.art, accent, red)}</svg></div>` : ''}
<div class="vig"></div><div class="grain"></div><div class="bars t"></div><div class="bars b"></div>
<div class="wrap">
<div class="prog">${Array.from({ length: total }, (_, i) => `<i class="${i < index ? 'done' : i === index ? 'now' : ''}"></i>`).join('')}</div>
${vs ? '<div class="main"></div>' : `<div class="main">
  ${scene.icon && !scene.art ? `<div><span class="icon">${esc(scene.icon)}</span></div>` : ''}
  ${scene.kicker ? `<div class="kicker">${mark(scene.kicker)}</div>` : ''}
  <div class="title">${titleLines.map((l, i) => `<span class="ln"><span style="animation-delay:${(hook ? -0.4 + i * 0.1 : 0.36 + i * 0.12).toFixed(2)}s">${mark(l)}</span></span>`).join('')}</div>
  ${bodyLines.length ? `<div class="body">${bodyLines.map((l, i) => `<div style="animation-delay:${(0.75 + i * 0.22).toFixed(2)}s">${mark(l) || '&nbsp;'}</div>`).join('')}</div>` : ''}
</div>`}
<div class="foot">${esc(spec.brand)}</div>
</div>
${index > 0 ? '<div class="wipe"></div>' : ''}<div class="flash"></div>
<script>
window.__seek = (t) => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = t * 1000; } };
</script>
</body></html>`;
}

// 효과음·배경 비트(직접 합성, 저작권 문제 없음)
function buildSoundBed(outDir, durations) {
  const total = durations.reduce((a, b) => a + b, 0);
  const bpm = 96, beat = 60 / bpm;
  const starts = []; let acc = 0; for (const d of durations) { starts.push(acc); acc += d; }
  // 킥(낮은 음 하강) + 하이햇(잡음 짧게) + 낮은 드론
  const kick = `0.9*sin(2*PI*(45+90*exp(-mod(t,${beat})*28))*mod(t,${beat}))*exp(-mod(t,${beat})*7)`;
  const hat = `0.12*(random(0)*2-1)*exp(-mod(t+${beat / 2},${beat})*60)`;
  const drone = `0.10*sin(2*PI*55*t)*(0.6+0.4*sin(2*PI*0.25*t))+0.05*sin(2*PI*82.4*t)`;
  const bed = path.join(outDir, 'bed.wav');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', `aevalsrc='${kick}+${hat}+${drone}':s=44100:d=${total.toFixed(3)}`, '-af', 'lowpass=f=5000,afade=t=in:d=0.6,afade=t=out:st=' + Math.max(0, total - 1.2).toFixed(3) + ':d=1.2', '-ac', '2', bed]);
  // 장면 전환 효과음: 휙(잡음 스윕) + 쿵(저음 하강)
  const hit = path.join(outDir, 'hit.wav');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', `aevalsrc='0.5*(random(0)*2-1)*exp(-abs(t-0.12)*30)*lt(t,0.3)+1.0*sin(2*PI*(38+140*exp(-t*18))*t)*exp(-t*5)':s=44100:d=0.9`, '-af', 'lowpass=f=6000', '-ac', '2', hit]);
  const inputs = ['-i', bed];
  const parts = [];
  starts.forEach((s, i) => { inputs.push('-i', hit); parts.push(`[${i + 1}]adelay=${Math.round(s * 1000)}|${Math.round(s * 1000)},volume=${i === 0 ? 0.5 : 0.32}[h${i}]`); });
  const mix = path.join(outDir, 'sfx.wav');
  const filter = `${parts.join(';')};[0]volume=0.16[b];[b]${starts.map((_, i) => `[h${i}]`).join('')}amix=inputs=${starts.length + 1}:normalize=0,alimiter=limit=0.9[o]`;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', filter, '-map', '[o]', '-t', total.toFixed(3), mix]);
  fs.rmSync(bed, { force: true }); fs.rmSync(hit, { force: true });
  return mix;
}

function probeSeconds(file) {
  const out = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', file]).toString();
  return parseFloat(out);
}

const sayText = (s) => s.say || [s.title.replace('{n}', s.count ? String(s.count.to) : ''), s.body || ''].join('. ').replace(/\n/g, ', ').replace(/\*/g, '');

async function main() {
  const input = process.argv[2];
  if (!input) {
    console.error('사용법: npm run reel -- content/<id>/reel.json');
    process.exit(1);
  }
  const spec = JSON.parse(fs.readFileSync(input, 'utf8'));
  if (!Array.isArray(spec.scenes) || spec.scenes.length === 0) throw new Error('scenes가 비어 있습니다.');
  spec.scenes.forEach((s, i) => {
    if (!s.title) throw new Error(`${i + 1}번 장면에 title이 없습니다.`);
    if (!(s.seconds > 0)) s.seconds = 2.5;
    if (s.image) {
      const img = path.resolve(path.dirname(path.resolve(input)), s.image);
      if (!fs.existsSync(img)) throw new Error(`${i + 1}번 장면 이미지가 없습니다: ${img}`);
      s.imageUrl = pathToFileURL(img).href;
    }
  });

  const outDir = path.join(path.dirname(path.resolve(input)), 'reel');
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  // 1) 음성: 장면별 해설을 만들고 길이를 잰다.
  let voiced = false;
  const audio = [];
  if (spec.voice !== false) {
    try {
      for (let i = 0; i < spec.scenes.length; i++) {
        const mp3 = path.join(outDir, `voice-${i}.mp3`);
        synthesize(sayText(spec.scenes[i]), mp3, { voiceName: spec.voiceName, speakingRate: spec.speakingRate });
        audio.push({ file: mp3, seconds: probeSeconds(mp3) });
      }
      voiced = true;
    } catch (e) {
      console.error(`음성 없이 만듭니다: ${e.message}`);
      audio.length = 0;
    }
  }
  const durations = spec.scenes.map((s, i) => Math.max(s.seconds, voiced ? audio[i].seconds + 0.45 : 0));
  const total = durations.reduce((a, b) => a + b, 0);
  if (total > 90) throw new Error(`총 ${total.toFixed(1)}초입니다. 정보 릴스는 90초 안쪽으로 만드세요.`);

  // 2) 영상: 프레임을 하나씩 그려 ffmpeg로 보낸다.
  const silent = path.join(outDir, 'video.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', String(FPS), silent]);
  const ffDone = new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error(`ffmpeg 종료 코드 ${c}`)))));
  const write = (buf) => new Promise((res) => (ff.stdin.write(buf) ? res() : ff.stdin.once('drain', res)));

  const tmp = path.join(outDir, '.render.html');
  const cinema = spec.style === 'cinema';
  const grain = path.join(outDir, '.grain.png');
  if (cinema) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'color=c=gray:s=512x512', '-vf', 'noise=alls=90:allf=u', '-frames:v', '1', grain]);
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const overflowed = [];
  try {
    const page = await browser.newPage({ viewport: { width: W, height: H } });
    for (let i = 0; i < spec.scenes.length; i++) {
      const d = durations[i];
      fs.writeFileSync(tmp, cinema ? cinemaHtml(spec, spec.scenes[i], i, spec.scenes.length, d, pathToFileURL(grain).href) : sceneHtml(spec, spec.scenes[i], i, spec.scenes.length, d));
      await page.goto(pathToFileURL(tmp).href);
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate((t) => window.__seek(t), d - 0.3);
      const fits = await page.evaluate(() => {
        const m = document.querySelector('.main');
        return m.scrollHeight <= m.clientHeight + 1 && document.documentElement.scrollWidth <= innerWidth;
      });
      if (!fits) overflowed.push(i + 1);
      if (i === 0) {
        await page.evaluate((t) => window.__seek(t), Math.min(1.6, d - 0.3));
        await page.screenshot({ path: path.join(outDir, 'cover.png') });
      }
      const n = Math.round(d * FPS);
      for (let f = 0; f < n; f++) {
        await page.evaluate((t) => window.__seek(t), f / FPS);
        await write(await page.screenshot({ type: 'jpeg', quality: 92 }));
      }
    }
  } finally {
    ff.stdin.end();
    await browser.close();
    fs.rmSync(tmp, { force: true });
    fs.rmSync(grain, { force: true });
  }
  await ffDone;
  if (overflowed.length) {
    console.error(`글이 화면 안전 영역을 넘칩니다: ${overflowed.join(', ')}번 장면. 문장을 줄이세요.`);
    process.exit(2);
  }

  // 3) 소리 합치기: 장면 길이에 맞춰 해설 뒤를 무음으로 채워 이어 붙인다.
  const out = path.join(outDir, 'reel.mp4');
  if (voiced) {
    const pads = audio.map((a, i) => {
      const w = path.join(outDir, `pad-${i}.wav`);
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', a.file, '-af', `adelay=150|150,apad`, '-t', durations[i].toFixed(3), '-ar', '44100', '-ac', '2', w]);
      return w;
    });
    const list = path.join(outDir, 'audio.txt');
    fs.writeFileSync(list, pads.map((p) => `file '${p}'`).join('\n'));
    const track = path.join(outDir, 'voice.wav');
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', track]);
    if (cinema && spec.music !== false) {
      const sfx = buildSoundBed(outDir, durations);
      // 해설이 나올 때 배경을 눌러(사이드체인) 목소리가 잘 들리게 한다.
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-i', track, '-i', sfx, '-filter_complex',
        '[1]asplit=2[v][sc];[2][sc]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=300[d];[v]volume=1.15[vv];[vv][d]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[a]',
        '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
      fs.rmSync(sfx, { force: true });
    } else {
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-i', track, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k',
        '-shortest', '-movflags', '+faststart', out]);
    }
    for (const p of [...pads, list, track, ...audio.map((a) => a.file)]) fs.rmSync(p, { force: true });
  } else {
    // 인스타그램이 무음 트랙 없는 영상도 받지만, 일부 플레이어 호환을 위해 무음 오디오를 붙인다.
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo',
      '-c:v', 'copy', '-c:a', 'aac', '-shortest', '-movflags', '+faststart', out]);
  }
  fs.rmSync(silent, { force: true });
  console.log(out);
  console.log(`총 ${total.toFixed(1)}초, 장면 ${spec.scenes.length}개, 음성 ${voiced ? '있음' : '없음'}`);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
