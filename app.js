// ============================================================
// なぞりえ  ―  画面を動かすプログラム
//
// 【しくみ】
//   1. 絵は「なぞる線」をじゅんばんに ならべたもの(patterns.js)
//   2. いまの線は、うすい点線で出す。スタートの場所には みどりの丸
//   3. 線の上に、こまかい「チェックの点」を ならべておく
//   4. 子どもが描いた線が、チェックの点の近く(config.js の tolerance 以内)を通ると、
//      その点は「なぞれた」になり、そこだけ色がつく
//   5. 点の8わり5ぶ(config.js の complete_ratio)が なぞれたら「できた!」
//      → 子どもの線は消えて、かわりに きれいな線が うかびあがる
//   6. ぜんぶの線ができたら、色がついて「○○が かけたね!」
//
// このiPadの中だけで動きます(インターネットとは通信しません)。
// ============================================================

const DONE_KEY = 'nazori_done';   // 絵ごとに、何回かいたか
const SVG_NS = 'http://www.w3.org/2000/svg';

// ------------------------------------------------------------
// いまの状態
// ------------------------------------------------------------
let pattern = null;        // かいている絵
let stepIndex = 0;         // いま何本目の線か(0から)
let samples = [];          // いまの線の チェックの点 [{x, y, hit:なぞれたか, seg:色をつける線}]
let hitCount = 0;          // なぞれた点の数
let stepBusy = false;      // 「できた!」のあとの動きの間は、描いても数えない
let activePointer = null;  // いま描いている指/ペンの番号
let penSeen = false;       // ペン(Apple Pencil など)を使ったことがあるか
let inkLine = null;        // いま描いている線(<polyline>)
let inkPoints = [];        // その線の点
let lastPt = null;         // ひとつ前の点(あいだを うめるため)
let helperRun = 0;         // おてほんの丸を動かす番号(止めるときに増やす)
let flow = 0;              // 画面の流れの番号(とちゅうで別の画面にしたら、古い動きを止める)

// よく使う小道具 ---------------------------------------------
const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

// SVG の部品を作る
function svgEl(tag, attrs) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  return el;
}

// 画面を切り替える(name: menu / draw)
function showScreen(name) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  $('screen-' + name).classList.add('active');
}

// 何回かいたかの記録
function loadDone() {
  try { return JSON.parse(localStorage.getItem(DONE_KEY)) || {}; } catch (e) { return {}; }
}
function addDone(id) {
  const d = loadDone();
  d[id] = (d[id] || 0) + 1;
  try { localStorage.setItem(DONE_KEY, JSON.stringify(d)); } catch (e) { }
}

// ============================================================
// おと(音のファイルは使わず、その場で作る)
// ============================================================
let audioCtx = null;
function tone(freq, start, dur, type = 'sine', vol = 0.25) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const t0 = audioCtx.currentTime + start;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + dur);
  } catch (e) { }
}
let lastTick = 0;
// なぞれていくときの「ポッ」。なぞれた割合で音が高くなる(多すぎないよう 0.09秒に1回まで)
function sndTick(ratio) {
  const now = performance.now();
  if (now - lastTick < 90) return;
  lastTick = now;
  tone(500 + 600 * ratio, 0, .07, 'sine', .12);
}
const sndTap    = () => tone(660, 0, .08);
const sndStep   = () => { tone(784, 0, .12); tone(988, .1, .12); tone(1175, .2, .25); };
const sndFinish = () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .15, .3)); tone(1047, .65, .7); tone(1319, .65, .7, 'sine', .15); };

// iPadは「画面を1回タッチしてから」でないと音を出せないので、最初のタッチで音の準備をする
document.addEventListener('pointerdown', () => {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch (e) { }
});

// ============================================================
// ① 絵をえらぶ画面
// ============================================================
// 完成した絵(色・線・おまけ)の SVG を作る。メニューの見本に使う
function finishedSvg(p) {
  const lines = p.steps.map(s => `<path d="${s.d}" fill="none" stroke="${s.color}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  return `<svg viewBox="0 0 1000 750" xmlns="${SVG_NS}">${p.art}${lines}${p.extras || ''}</svg>`;
}

function showMenu() {
  flow++;
  hush();
  stopHelper();
  const done = loadDone();
  const grid = $('menu-grid');
  grid.innerHTML = '';
  PATTERNS.forEach(p => {
    const card = document.createElement('div');
    card.className = 'menu-card';
    card.innerHTML = `<div class="pic">${finishedSvg(p)}</div><div class="name">${p.name}</div>` +
                     (done[p.id] ? `<div class="done">✓ ${done[p.id]}</div>` : '');
    card.addEventListener('click', () => { sndTap(); startPattern(p); });
    grid.appendChild(card);
  });
  showScreen('menu');
}

// ============================================================
// ② なぞる画面
// ============================================================
function startPattern(p) {
  flow++;
  pattern = p;
  stepIndex = 0;
  const board = $('board');
  board.classList.remove('finished');
  $('prompt').classList.remove('finish-title');
  $('tools').classList.remove('hidden');
  $('finish-buttons').classList.add('hidden');
  $('layer-art').innerHTML = p.art;
  $('layer-extras').innerHTML = p.extras || '';
  $('layer-done').innerHTML = '';
  // これから なぞる線を、うすく ぜんぶ出しておく(絵の ぜんたいが わかるように)
  $('layer-future').innerHTML = p.steps.map((s, i) =>
    `<path data-i="${i}" d="${s.d}" fill="none" stroke="#eceff1" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  showScreen('draw');
  startStep();
}

// いまの線を なぞる じゅんびをする
function startStep() {
  const myFlow = flow;
  const step = pattern.steps[stepIndex];
  stepBusy = false;
  clearInk();
  stopHelper();

  // 上の文字と、何本目かの丸
  $('prompt').textContent = step.say;
  $('step-dots').innerHTML = pattern.steps.map((s, i) =>
    `<span class="${i < stepIndex ? 'done' : (i === stepIndex ? 'now' : '')}"></span>`).join('');
  // うすい線のうち、いまの線は かくす(点線で出すので)
  $('layer-future').querySelectorAll('path').forEach(el => {
    el.style.display = Number(el.dataset.i) <= stepIndex ? 'none' : '';
  });

  // いまの線:太い点線
  const guide = $('layer-guide');
  guide.innerHTML = '';
  const path = svgEl('path', {
    d: step.d, fill: 'none', stroke: '#b0bec5', 'stroke-width': 16,
    'stroke-linecap': 'round', 'stroke-dasharray': '0.1 30',
  });
  guide.appendChild(path);

  // チェックの点を、線の上に 約10ずつ ならべる。点と点のあいだに、色をつける短い線を用意しておく
  const len = path.getTotalLength();
  const n = Math.max(12, Math.round(len / 10));
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const p = path.getPointAtLength((len * i) / n);
    pts.push({ x: p.x, y: p.y });
  }
  const segGroup = svgEl('g', { stroke: step.color, 'stroke-width': 18, 'stroke-linecap': 'round', opacity: 0.85 });
  guide.appendChild(segGroup);
  samples = pts.slice(0, n).map((p, i) => {
    const q = pts[i + 1];
    const seg = svgEl('line', { x1: p.x, y1: p.y, x2: q.x, y2: q.y, visibility: 'hidden' });
    segGroup.appendChild(seg);
    return { x: p.x, y: p.y, hit: false, seg };
  });
  // とじていない線(まっすぐな線など)は、さいごの点もチェックする
  const closed = Math.hypot(pts[0].x - pts[n].x, pts[0].y - pts[n].y) < 1;
  if (!closed) samples.push({ x: pts[n].x, y: pts[n].y, hit: false, seg: null });
  hitCount = 0;

  // スタートの場所:みどりの丸(ぴこぴこ動く)
  guide.appendChild(svgEl('circle', { cx: pts[0].x, cy: pts[0].y, r: 22, fill: '#43a047', class: 'start-dot' }));

  // おてほん:オレンジの丸が、線の上を スタートから動いて見せる
  startHelper(path, len);

  say(step.say);
}

// ------------------------------------------------------------
// おてほんの丸(子どもが描きはじめたら止まる)
// ------------------------------------------------------------
function startHelper(path, len) {
  const run = ++helperRun;
  const dot = svgEl('circle', { r: 16, fill: '#ff7043', opacity: 0.9 });
  $('layer-guide').appendChild(dot);
  const t0 = performance.now();
  const moveMs = Math.min(3000, Math.max(1200, len * 2.2));   // 長い線ほど ゆっくり
  const frame = now => {
    if (run !== helperRun) { dot.remove(); return; }
    const t = ((now - t0) % (moveMs + 1200)) / moveMs;       // 動いて、少し休んで、くりかえし
    if (t <= 1) {
      const p = path.getPointAtLength(len * t);
      dot.setAttribute('cx', p.x);
      dot.setAttribute('cy', p.y);
      dot.setAttribute('visibility', 'visible');
    } else {
      dot.setAttribute('visibility', 'hidden');
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
function stopHelper() { helperRun++; }

// ------------------------------------------------------------
// 子どもが描く
// ------------------------------------------------------------
// 画面の場所 → 絵の中の場所(よこ1000 × たて750)に変える
function toBoard(clientX, clientY) {
  const board = $('board');
  const pt = board.createSVGPoint();
  pt.x = clientX;
  pt.y = clientY;
  const p = pt.matrixTransform(board.getScreenCTM().inverse());
  return { x: p.x, y: p.y };
}

// 描いた線を消す(なぞれた点も もどす)
function clearInk() {
  $('layer-ink').innerHTML = '';
  inkLine = null;
  inkPoints = [];
  lastPt = null;
  samples.forEach(s => { s.hit = false; if (s.seg) s.seg.setAttribute('visibility', 'hidden'); });
  hitCount = 0;
}

// 1つの点を描き足して、近くのチェックの点を「なぞれた」にする
function addPoint(p) {
  inkPoints.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
  // ひとつ前の点とのあいだも、こまかく調べる(ペンを はやく動かしても ぬけないように)
  const from = lastPt || p;
  const dist = Math.hypot(p.x - from.x, p.y - from.y);
  const steps = Math.max(1, Math.ceil(dist / 8));
  const tol = CONFIG.tolerance || 55;
  let newHit = false;
  for (let k = 1; k <= steps; k++) {
    const x = from.x + ((p.x - from.x) * k) / steps;
    const y = from.y + ((p.y - from.y) * k) / steps;
    for (const s of samples) {
      if (!s.hit && Math.abs(s.x - x) < tol && Math.abs(s.y - y) < tol && Math.hypot(s.x - x, s.y - y) < tol) {
        s.hit = true;
        hitCount++;
        newHit = true;
        if (s.seg) s.seg.setAttribute('visibility', 'visible');
      }
    }
  }
  lastPt = p;
  if (newHit) {
    const ratio = hitCount / samples.length;
    sndTick(ratio);
    if (ratio >= (CONFIG.complete_ratio || 0.8)) completeStep();
  }
}

// 描いた点を、まとめて線に反映する(1こま に1回)
let inkDirty = false;
function redrawInk() {
  if (inkDirty) return;
  inkDirty = true;
  requestAnimationFrame(() => {
    inkDirty = false;
    if (inkLine) inkLine.setAttribute('points', inkPoints.join(' '));
  });
}

const board = $('board');
board.addEventListener('pointerdown', e => {
  // ペンを使ったことがあれば、手のひら(指)が画面にふれても描かないようにする
  if (e.pointerType === 'pen') penSeen = true;
  if (penSeen && e.pointerType === 'touch') return;
  if (activePointer !== null || stepBusy || !pattern) return;
  e.preventDefault();
  activePointer = e.pointerId;
  try { board.setPointerCapture(e.pointerId); } catch (err) { }
  stopHelper();                                      // おてほんの丸は止める
  inkLine = svgEl('polyline', {
    fill: 'none', stroke: '#5c6bc0', 'stroke-width': 11, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.8,
  });
  $('layer-ink').appendChild(inkLine);
  inkPoints = [];
  lastPt = null;
  addPoint(toBoard(e.clientX, e.clientY));
  redrawInk();
});
board.addEventListener('pointermove', e => {
  if (e.pointerId !== activePointer) return;
  e.preventDefault();
  // ペンの細かい動きも ひろう(使えるブラウザだけ)
  const events = (e.getCoalescedEvents && e.getCoalescedEvents().length) ? e.getCoalescedEvents() : [e];
  for (const ev of events) {
    if (stepBusy) break;
    addPoint(toBoard(ev.clientX, ev.clientY));
  }
  redrawInk();
});
const endStroke = e => {
  if (e.pointerId !== activePointer) return;
  activePointer = null;
  lastPt = null;
};
board.addEventListener('pointerup', endStroke);
board.addEventListener('pointercancel', endStroke);

// ------------------------------------------------------------
// 1本 できたとき
// ------------------------------------------------------------
async function completeStep() {
  if (stepBusy) return;
  stepBusy = true;
  activePointer = null;
  const myFlow = flow;
  const step = pattern.steps[stepIndex];
  stopHelper();

  // 子どもの線は ふわっと消して、きれいな線を書いていく
  $('layer-ink').querySelectorAll('polyline').forEach(el => el.classList.add('ink-fade'));
  $('layer-guide').innerHTML = '';
  $('layer-done').appendChild(svgEl('path', {
    d: step.d, fill: 'none', stroke: step.color, 'stroke-width': 14,
    'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1, class: 'draw-in',
  }));
  sndStep();
  const dots = $('step-dots').children;
  if (dots[stepIndex]) dots[stepIndex].className = 'done';

  const last = stepIndex === pattern.steps.length - 1;
  if (!last) await say(pick(['じょうず！', 'できたね！', 'すごいね！', 'いいね！']));
  await sleep(last ? 700 : 300);
  if (myFlow !== flow) return;
  $('layer-ink').innerHTML = '';

  if (last) finishPattern();
  else { stepIndex++; startStep(); }
}

// ぜんぶ できたとき:色がついて「○○が かけたね!」
function finishPattern() {
  const myFlow = flow;
  stopHelper();
  $('layer-guide').innerHTML = '';
  $('board').classList.add('finished');
  $('layer-future').innerHTML = '';
  $('prompt').textContent = `${pattern.name}が かけたね！`;
  $('prompt').classList.add('finish-title');
  $('step-dots').innerHTML = '';
  $('tools').classList.add('hidden');
  $('finish-buttons').classList.remove('hidden');
  addDone(pattern.id);
  sndFinish();
  sleep(700).then(() => { if (myFlow === flow) say(`${pattern.name}が かけたね！ すごい！`); });
}

// ============================================================
// ボタンに「押されたらすること」を結びつける
// ============================================================
$('btn-back').addEventListener('click', () => { sndTap(); showMenu(); });
$('btn-menu').addEventListener('click', () => { sndTap(); showMenu(); });
$('btn-again').addEventListener('click', () => { sndTap(); startPattern(pattern); });
$('btn-erase').addEventListener('click', () => { if (stepBusy) return; sndTap(); clearInk(); });
$('btn-skip').addEventListener('click', () => { if (!stepBusy && pattern) completeStep(); });   // おうちの人用:この線をとばす
document.addEventListener('contextmenu', e => e.preventDefault());

// オフラインでも開けるようにする仕組み(sw.js)を登録する(https のときだけ働く)
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

// ============================================================
// スタート
// ============================================================
showMenu();
