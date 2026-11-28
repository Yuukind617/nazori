// ============================================================
// なぞる絵のデータ
//
// 絵はすべて よこ1000 × たて750 のマスの中に描いています。
// 1つの絵は、なぞる線(steps)を じゅんばんに ならべたものです。
//
//   id     : 絵の名前(記録に使う)
//   name   : 画面に出す名前(ひらがな)
//   steps  : なぞる線の一覧。じゅんばんに1本ずつ なぞる
//       d     : 線の形(下の circle / line などで作る)
//       color : できたときの線の色
//       say   : 線をなぞる前に読み上げる文
//   art    : ぜんぶ なぞれたときに出てくる色(線の下にぬる)
//   extras : ぜんぶ なぞれたときに出てくる おまけ(かおなど。線の上に描く)
//
// 絵を足したいときは、PATTERNS の中に同じ形で足してください。
// ============================================================

// ------------------------------------------------------------
// 線の形を作る小道具
// ------------------------------------------------------------
// まる:中心(cx, cy) 半径 r。いちばん上から、時計まわりに1周
function circle(cx, cy, r) {
  return `M${cx} ${cy - r} A${r} ${r} 0 1 1 ${cx} ${cy + r} A${r} ${r} 0 1 1 ${cx} ${cy - r}`;
}
// だえん(よこ長のまる):中心(cx, cy) よこの半径 rx、たての半径 ry
function ellipse(cx, cy, rx, ry) {
  return `M${cx} ${cy - ry} A${rx} ${ry} 0 1 1 ${cx} ${cy + ry} A${rx} ${ry} 0 1 1 ${cx} ${cy - ry}`;
}
// まっすぐな線:(x1, y1) から (x2, y2) まで
function line(x1, y1, x2, y2) {
  return `M${x1} ${y1} L${x2} ${y2}`;
}
// 点をつないだ形:points = [[x, y], [x, y], ...]  close:true でさいごに はじめの点にもどる
function poly(points, close = true) {
  return 'M' + points.map(p => p.join(' ')).join(' L') + (close ? ' Z' : '');
}
// しかく:左上(x, y) よこ w、たて h
function rect(x, y, w, h) {
  return poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
}

// ------------------------------------------------------------
// 絵の一覧
// ------------------------------------------------------------
const PATTERNS = [
  // ---------------- ぴざ ----------------
  {
    id: 'pizza', name: 'ぴざ',
    steps: [
      { d: circle(500, 375, 290), color: '#8d4e1a', say: 'おおきな まるを なぞろう。ぴざの ふちだよ' },
      { d: circle(500, 375, 230), color: '#e69a00', say: 'うちがわの まるも なぞろう' },
      { d: line(500, 85, 500, 665), color: '#8d4e1a', say: 'たての せんを ひこう' },
      { d: line(210, 375, 790, 375), color: '#8d4e1a', say: 'よこの せんを ひこう' },
      { d: circle(385, 265, 45), color: '#b71c1c', say: 'ちいさい まるを かこう' },
      { d: circle(620, 255, 45), color: '#b71c1c', say: 'もう ひとつ ちいさい まる' },
      { d: circle(615, 490, 45), color: '#b71c1c', say: 'さいごの ちいさい まる' },
    ],
    art: `<circle cx="500" cy="375" r="290" fill="#e0a050"/>
          <circle cx="500" cy="375" r="230" fill="#fdd835"/>
          <g fill="#e53935"><circle cx="385" cy="265" r="45"/><circle cx="620" cy="255" r="45"/><circle cx="615" cy="490" r="45"/></g>`,
    extras: `<g fill="none" stroke="#43a047" stroke-width="9"><circle cx="400" cy="470" r="20"/><circle cx="575" cy="170" r="16"/><circle cx="700" cy="380" r="18"/><circle cx="300" cy="380" r="16"/></g>`,
  },

  // ---------------- おうち ----------------
  {
    id: 'house', name: 'おうち',
    steps: [
      { d: poly([[500, 90], [790, 320], [210, 320]]), color: '#b71c1c', say: 'さんかくの やねを なぞろう' },
      { d: rect(260, 320, 480, 330), color: '#6d4c41', say: 'しかくい かべを なぞろう' },
      { d: rect(450, 480, 110, 170), color: '#5d3a1a', say: 'しかくい ドアを かこう' },
      { d: circle(345, 430, 50), color: '#1565c0', say: 'まるい まどを かこう' },
    ],
    art: `<path d="${poly([[500, 90], [790, 320], [210, 320]])}" fill="#ef5350"/>
          <rect x="260" y="320" width="480" height="330" fill="#fff3d6"/>
          <rect x="450" y="480" width="110" height="170" fill="#a1663a"/>
          <circle cx="345" cy="430" r="50" fill="#90caf9"/>`,
    extras: `<circle cx="535" cy="570" r="9" fill="#ffd54f"/>
             <path d="M345 380 V480 M295 430 H395" stroke="#1565c0" stroke-width="6"/>`,
  },

  // ---------------- あいす ----------------
  {
    id: 'aisu', name: 'あいす',
    steps: [
      { d: circle(500, 290, 150), color: '#c2185b', say: 'おおきな まるを なぞろう。あいすだよ' },
      { d: poly([[375, 380], [625, 380], [500, 700]]), color: '#8d5a2b', say: 'さんかくの コーンを なぞろう' },
      { d: circle(500, 115, 38), color: '#b71c1c', say: 'うえに ちいさい まるを かこう' },
    ],
    art: `<path d="${poly([[375, 380], [625, 380], [500, 700]])}" fill="#e0b070"/>
          <circle cx="500" cy="290" r="150" fill="#f8bbd0"/>
          <circle cx="500" cy="115" r="38" fill="#e53935"/>`,
    extras: `<g stroke="#a1662f" stroke-width="6" stroke-linecap="round"><path d="M430 470 L560 560 M455 540 L530 600 M570 470 L440 560 M545 540 L470 600"/></g>
             <g fill="#fff"><circle cx="430" cy="250" r="10"/><circle cx="560" cy="300" r="10"/><circle cx="480" cy="350" r="10"/></g>`,
  },

  // ---------------- おひさま ----------------
  {
    id: 'sun', name: 'おひさま',
    steps: [
      { d: circle(500, 375, 170), color: '#ef6c00', say: 'まるい おひさまを なぞろう' },
      ...[0, 60, 120, 180, 240, 300].map((deg, i) => {
        const a = deg * Math.PI / 180;
        const x1 = Math.round(500 + 215 * Math.cos(a)), y1 = Math.round(375 + 215 * Math.sin(a));
        const x2 = Math.round(500 + 330 * Math.cos(a)), y2 = Math.round(375 + 330 * Math.sin(a));
        return { d: line(x1, y1, x2, y2), color: '#ef6c00', say: i === 0 ? 'ひかりの せんを ひこう' : (i === 5 ? 'さいごの いっぽん' : 'もう いっぽん') };
      }),
    ],
    art: `<circle cx="500" cy="375" r="170" fill="#ffd54f"/>`,
    extras: `<circle cx="440" cy="340" r="16" fill="#5d4037"/><circle cx="560" cy="340" r="16" fill="#5d4037"/>
             <path d="M425 410 Q500 470 575 410" fill="none" stroke="#5d4037" stroke-width="10" stroke-linecap="round"/>
             <circle cx="405" cy="400" r="20" fill="#ff8a80" opacity=".6"/><circle cx="595" cy="400" r="20" fill="#ff8a80" opacity=".6"/>`,
  },

  // ---------------- くるま ----------------
  {
    id: 'car', name: 'くるま',
    steps: [
      { d: rect(170, 330, 660, 190), color: '#b71c1c', say: 'しかくい くるまを なぞろう' },
      { d: poly([[310, 330], [380, 190], [620, 190], [690, 330]], false), color: '#b71c1c', say: 'うえの やねを なぞろう' },
      { d: circle(330, 530, 80), color: '#263238', say: 'まるい タイヤを かこう' },
      { d: circle(670, 530, 80), color: '#263238', say: 'もう ひとつ タイヤ' },
    ],
    art: `<path d="${poly([[310, 330], [380, 190], [620, 190], [690, 330]])}" fill="#ef5350"/>
          <path d="${poly([[345, 320], [395, 215], [490, 215], [490, 320]])}" fill="#bbdefb"/>
          <path d="${poly([[520, 320], [520, 215], [605, 215], [655, 320]])}" fill="#bbdefb"/>
          <rect x="170" y="330" width="660" height="190" fill="#ef5350"/>
          <circle cx="330" cy="530" r="80" fill="#455a64"/><circle cx="670" cy="530" r="80" fill="#455a64"/>`,
    extras: `<circle cx="330" cy="530" r="32" fill="#cfd8dc"/><circle cx="670" cy="530" r="32" fill="#cfd8dc"/>
             <rect x="795" y="370" width="35" height="28" rx="8" fill="#fff59d"/>`,
  },

  // ---------------- さかな ----------------
  {
    id: 'fish', name: 'さかな',
    steps: [
      { d: ellipse(430, 375, 250, 160), color: '#1565c0', say: 'まるい さかなの からだを なぞろう' },
      { d: poly([[670, 375], [850, 230], [850, 520]]), color: '#1565c0', say: 'さんかくの しっぽを なぞろう' },
      { d: circle(300, 335, 38), color: '#263238', say: 'ちいさい まるで めを かこう' },
    ],
    art: `<path d="${poly([[670, 375], [850, 230], [850, 520]])}" fill="#64b5f6"/>
          <ellipse cx="430" cy="375" rx="250" ry="160" fill="#64b5f6"/>
          <circle cx="300" cy="335" r="38" fill="#fff"/>`,
    extras: `<circle cx="305" cy="338" r="18" fill="#263238"/>
             <path d="M420 290 Q450 375 420 460" fill="none" stroke="#1565c0" stroke-width="8" stroke-linecap="round"/>
             <g fill="none" stroke="#bbdefb" stroke-width="7" stroke-linecap="round"><path d="M500 330 q20 20 0 40 M560 360 q20 20 0 40 M500 400 q20 20 0 40"/></g>`,
  },

  // ---------------- ゆきだるま ----------------
  {
    id: 'snowman', name: 'ゆきだるま',
    steps: [
      { d: circle(500, 510, 190), color: '#546e7a', say: 'おおきな まるを なぞろう' },
      { d: circle(500, 210, 125), color: '#546e7a', say: 'うえに まるを なぞろう。あたまだよ' },
      { d: line(330, 450, 170, 330), color: '#6d4c41', say: 'てを かこう' },
      { d: line(670, 450, 830, 330), color: '#6d4c41', say: 'もう かたほうの て' },
    ],
    art: `<circle cx="500" cy="510" r="190" fill="#fff"/><circle cx="500" cy="210" r="125" fill="#fff"/>`,
    extras: `<path d="M405 110 H595 L575 40 H425Z" fill="#37474f"/><rect x="390" y="100" width="220" height="22" rx="8" fill="#e53935"/>
             <circle cx="455" cy="200" r="13" fill="#263238"/><circle cx="545" cy="200" r="13" fill="#263238"/>
             <path d="M500 225 L560 245 L500 255Z" fill="#fb8c00"/>
             <g fill="#263238"><circle cx="500" cy="440" r="13"/><circle cx="500" cy="510" r="13"/><circle cx="500" cy="580" r="13"/></g>`,
  },

  // ---------------- ふうせん ----------------
  {
    id: 'balloon', name: 'ふうせん',
    steps: [
      { d: ellipse(370, 250, 115, 140), color: '#c62828', say: 'まるい ふうせんを なぞろう' },
      { d: line(370, 390, 470, 660), color: '#757575', say: 'ひもの せんを ひこう' },
      { d: ellipse(630, 230, 115, 140), color: '#1565c0', say: 'もう ひとつ ふうせんを なぞろう' },
      { d: line(630, 370, 530, 660), color: '#757575', say: 'ひもの せんを ひこう' },
    ],
    art: `<ellipse cx="370" cy="250" rx="115" ry="140" fill="#ef5350"/><ellipse cx="630" cy="230" rx="115" ry="140" fill="#42a5f5"/>`,
    extras: `<path d="M355 390 H385 L370 405Z" fill="#c62828"/><path d="M615 370 H645 L630 385Z" fill="#1565c0"/>
             <g fill="#fff" opacity=".7"><ellipse cx="320" cy="190" rx="22" ry="38" transform="rotate(25 320 190)"/><ellipse cx="580" cy="170" rx="22" ry="38" transform="rotate(25 580 170)"/></g>`,
  },

  // ---------------- はな ----------------
  {
    id: 'flower', name: 'はな',
    steps: [
      { d: circle(500, 270, 62), color: '#ef6c00', say: 'まんなかの まるを なぞろう' },
      ...[-90, -18, 54, 126, 198].map((deg, i) => {
        const a = deg * Math.PI / 180;
        return { d: circle(Math.round(500 + 128 * Math.cos(a)), Math.round(270 + 128 * Math.sin(a)), 64), color: '#c2185b',
                 say: i === 0 ? 'はなびらの まるを かこう' : (i === 4 ? 'さいごの はなびら' : 'もう ひとつ はなびら') };
      }),
      { d: line(500, 420, 500, 710), color: '#2e7d32', say: 'くきの せんを ひこう' },
    ],
    art: `${[-90, -18, 54, 126, 198].map(deg => { const a = deg * Math.PI / 180;
            return `<circle cx="${Math.round(500 + 128 * Math.cos(a))}" cy="${Math.round(270 + 128 * Math.sin(a))}" r="64" fill="#f48fb1"/>`; }).join('')}
          <circle cx="500" cy="270" r="62" fill="#fdd835"/>`,
    extras: `<path d="M500 610 Q590 540 650 580 Q590 650 500 620Z" fill="#66bb6a"/><path d="M500 660 Q410 590 350 630 Q410 700 500 670Z" fill="#66bb6a"/>`,
  },

  // ---------------- くま ----------------
  {
    id: 'bear', name: 'くま',
    steps: [
      { d: circle(500, 410, 210), color: '#5d3a1a', say: 'おおきな まるで かおを なぞろう' },
      { d: circle(320, 220, 78), color: '#5d3a1a', say: 'まるい みみを かこう' },
      { d: circle(680, 220, 78), color: '#5d3a1a', say: 'もう ひとつ みみ' },
      { d: ellipse(500, 490, 95, 72), color: '#5d3a1a', say: 'くちの まわりの まるを かこう' },
    ],
    art: `<circle cx="320" cy="220" r="78" fill="#a1663a"/><circle cx="680" cy="220" r="78" fill="#a1663a"/>
          <circle cx="500" cy="410" r="210" fill="#a1663a"/><ellipse cx="500" cy="490" rx="95" ry="72" fill="#f3d2a8"/>`,
    extras: `<circle cx="320" cy="220" r="38" fill="#f3d2a8"/><circle cx="680" cy="220" r="38" fill="#f3d2a8"/>
             <circle cx="420" cy="370" r="22" fill="#263238"/><circle cx="580" cy="370" r="22" fill="#263238"/>
             <ellipse cx="500" cy="465" rx="28" ry="20" fill="#263238"/>
             <path d="M500 485 V515 M460 520 Q500 550 540 520" fill="none" stroke="#263238" stroke-width="8" stroke-linecap="round"/>`,
  },

  // ---------------- ろけっと ----------------
  {
    id: 'rocket', name: 'ろけっと',
    steps: [
      { d: rect(420, 230, 160, 340), color: '#455a64', say: 'ながい しかくを なぞろう' },
      { d: poly([[420, 230], [500, 80], [580, 230]]), color: '#c62828', say: 'うえに さんかくを なぞろう' },
      { d: poly([[420, 440], [320, 590], [420, 570]]), color: '#c62828', say: 'よこの さんかくを なぞろう' },
      { d: poly([[580, 440], [680, 590], [580, 570]]), color: '#c62828', say: 'はんたいの さんかくも なぞろう' },
      { d: circle(500, 340, 48), color: '#1565c0', say: 'まるい まどを かこう' },
    ],
    art: `<path d="${poly([[420, 440], [320, 590], [420, 570]])}" fill="#ef5350"/><path d="${poly([[580, 440], [680, 590], [580, 570]])}" fill="#ef5350"/>
          <rect x="420" y="230" width="160" height="340" fill="#eceff1"/>
          <path d="${poly([[420, 230], [500, 80], [580, 230]])}" fill="#ef5350"/>
          <circle cx="500" cy="340" r="48" fill="#90caf9"/>`,
    extras: `<path d="M445 575 Q470 650 500 700 Q530 650 555 575Z" fill="#ff9800"/><path d="M470 575 Q485 620 500 650 Q515 620 530 575Z" fill="#ffeb3b"/>
             <g fill="#fdd835"><path d="M200 150 l12 28 30 4 -22 20 6 30 -26 -15 -26 15 6 -30 -22 -20 30 -4Z"/><path d="M780 260 l9 21 23 3 -17 15 5 23 -20 -12 -20 12 5 -23 -17 -15 23 -3Z"/></g>`,
  },

  // ---------------- でんしゃ ----------------
  {
    id: 'train', name: 'でんしゃ',
    steps: [
      { d: rect(150, 220, 700, 300), color: '#2e7d32', say: 'おおきな しかくを なぞろう。でんしゃだよ' },
      { d: rect(220, 280, 170, 120), color: '#1565c0', say: 'しかくい まどを かこう' },
      { d: rect(610, 280, 170, 120), color: '#1565c0', say: 'もう ひとつ まど' },
      { d: circle(300, 560, 62), color: '#263238', say: 'まるい タイヤを かこう' },
      { d: circle(700, 560, 62), color: '#263238', say: 'もう ひとつ タイヤ' },
      { d: line(70, 640, 930, 640), color: '#6d4c41', say: 'さいごに よこの せんを ひこう。せんろだよ' },
    ],
    art: `<rect x="150" y="220" width="700" height="300" fill="#66bb6a"/>
          <rect x="220" y="280" width="170" height="120" fill="#e3f2fd"/><rect x="610" y="280" width="170" height="120" fill="#e3f2fd"/>
          <circle cx="300" cy="560" r="62" fill="#455a64"/><circle cx="700" cy="560" r="62" fill="#455a64"/>`,
    extras: `<rect x="455" y="280" width="90" height="240" fill="#43a047"/><rect x="150" y="440" width="700" height="24" fill="#fdd835"/>
             <circle cx="300" cy="560" r="24" fill="#cfd8dc"/><circle cx="700" cy="560" r="24" fill="#cfd8dc"/>`,
  },

  // ---------------- けーき ----------------
  {
    id: 'cake', name: 'けーき',
    steps: [
      { d: rect(260, 440, 480, 220), color: '#8d5a2b', say: 'したの おおきな しかくを なぞろう' },
      { d: rect(340, 290, 320, 150), color: '#8d5a2b', say: 'うえの しかくを なぞろう' },
      { d: line(500, 280, 500, 160), color: '#1565c0', say: 'ろうそくの せんを ひこう' },
    ],
    art: `<rect x="260" y="440" width="480" height="220" fill="#fff3e0"/><rect x="340" y="290" width="320" height="150" fill="#fff3e0"/>`,
    extras: `<path d="M260 470 Q300 500 340 470 T420 470 T500 470 T580 470 T660 470 T740 470" fill="none" stroke="#f48fb1" stroke-width="16"/>
             <path d="M340 320 Q380 350 420 320 T500 320 T580 320 T660 320" fill="none" stroke="#f48fb1" stroke-width="14"/>
             <g fill="#e53935"><circle cx="400" cy="270" r="26"/><circle cx="600" cy="270" r="26"/><circle cx="330" cy="570" r="24"/><circle cx="500" cy="570" r="24"/><circle cx="670" cy="570" r="24"/></g>
             <path d="M500 150 Q470 110 500 70 Q530 110 500 150Z" fill="#ff9800"/><path d="M500 145 Q485 120 500 95 Q515 120 500 145Z" fill="#ffeb3b"/>`,
  },
];

// id から絵をさがす
const PATTERN_BY_ID = Object.fromEntries(PATTERNS.map(p => [p.id, p]));
