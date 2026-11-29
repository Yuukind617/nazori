// ============================================================
// 「きる」モードの食べ物のデータ
//
// 絵は よこ1000 × たて750 のマスの中に描いています(なぞる絵と同じ)。
// 線を引くと、その線で食べ物がわかれて、少しすきまを あけて はなれます。
//
//   id     : 名前(記録に使う。なぞる絵と かぶらないよう cut_ で始める)
//   name   : 画面に出す名前(ひらがな)
//   art    : 食べ物の絵
//   cuts   : きる線の一覧。じゅんばんに1本ずつ きる
//       line : [x1, y1, x2, y2]  この2点を通る まっすぐな線で きる
//              (線は 食べ物より少し長めにしておく。子どもは この上をなぞる)
//       say  : きる前に読み上げる文
//   pieces : ぜんぶ きったときの 数(さいごに「○つに きれたね!」と言う)
//
// 食べ物を足したいときは、CUTS の中に同じ形で足してください。
// ============================================================

// まん中(cx, cy)から、角度 deg(右が0度、上が90度)の向きに r だけ進んだ点
function polar(cx, cy, r, deg) {
  const a = deg * Math.PI / 180;
  return [Math.round(cx + r * Math.cos(a)), Math.round(cy - r * Math.sin(a))];
}
// まん中を通る、角度 deg の線(両はしまで r の長さ)
function through(cx, cy, r, deg) {
  return [...polar(cx, cy, r, deg + 180), ...polar(cx, cy, r, deg)];
}

const CUTS = [
  // ---------------- ぴざ:よこ → たて で 4つ ----------------
  {
    id: 'cut_pizza', name: 'ぴざ', pieces: 4,
    art: `<circle cx="500" cy="375" r="290" fill="#e0a050" stroke="#8d4e1a" stroke-width="10"/>
          <circle cx="500" cy="375" r="235" fill="#fdd835"/>
          <g fill="#e53935" stroke="#b71c1c" stroke-width="5">
            <circle cx="390" cy="270" r="42"/><circle cx="625" cy="255" r="42"/><circle cx="350" cy="470" r="42"/>
            <circle cx="600" cy="480" r="42"/><circle cx="500" cy="200" r="32"/><circle cx="700" cy="380" r="32"/></g>
          <g fill="none" stroke="#43a047" stroke-width="9"><circle cx="440" cy="330" r="18"/><circle cx="560" cy="430" r="18"/><circle cx="300" cy="360" r="16"/><circle cx="520" cy="560" r="16"/></g>`,
    cuts: [
      { line: [160, 375, 840, 375], say: 'よこに まっすぐ きろう' },
      { line: [500, 40, 500, 710], say: 'こんどは たてに きろう' },
    ],
  },

  // ---------------- たまねぎ:くしぎり で 8つ ----------------
  {
    id: 'cut_onion', name: 'たまねぎ', pieces: 8,
    art: `<circle cx="500" cy="375" r="260" fill="#f6e3b4" stroke="#b9792f" stroke-width="16"/>
          <g fill="none" stroke="#e2c27e" stroke-width="7"><circle cx="500" cy="375" r="210"/><circle cx="500" cy="375" r="160"/><circle cx="500" cy="375" r="110"/><circle cx="500" cy="375" r="60"/></g>
          <circle cx="500" cy="375" r="18" fill="#e2c27e"/>`,
    cuts: [
      { line: through(500, 375, 320, 90), say: 'たまねぎを くしぎりに しよう。たてに きろう' },
      { line: through(500, 375, 320, 0), say: 'よこに きろう' },
      { line: through(500, 375, 320, 45), say: 'ななめに きろう' },
      { line: through(500, 375, 320, 135), say: 'はんたいの ななめにも きろう' },
    ],
  },

  // ---------------- にんじん:わぎり で 5つ ----------------
  {
    id: 'cut_carrot', name: 'にんじん', pieces: 5,
    art: `<g stroke="#43a047" stroke-width="18" stroke-linecap="round"><path d="M200 375 L80 290 M200 375 L60 375 M200 375 L80 460"/></g>
          <path d="M200 290 Q150 375 200 460 L860 395 Q880 375 860 355Z" fill="#fb8c00" stroke="#e65100" stroke-width="10" stroke-linejoin="round"/>
          <g stroke="#e65100" stroke-width="7" stroke-linecap="round"><path d="M270 330 H300 M380 420 H410 M480 340 H505 M590 410 H612 M700 360 H720 M780 390 H796"/></g>`,
    cuts: [
      { line: [330, 230, 330, 520], say: 'にんじんを わぎりに しよう。たてに きろう' },
      { line: [450, 240, 450, 510], say: 'となりも きろう' },
      { line: [570, 250, 570, 500], say: 'もう ひとつ きろう' },
      { line: [690, 260, 690, 490], say: 'さいごの ひとつ' },
    ],
  },

  // ---------------- けーき:まんなかを通る線 3本で 6つ ----------------
  {
    id: 'cut_cake', name: 'けーき', pieces: 6,
    art: `<circle cx="500" cy="375" r="250" fill="#6d4c41" stroke="#4e342e" stroke-width="12"/>
          <circle cx="500" cy="375" r="215" fill="none" stroke="#fff3e0" stroke-width="14" stroke-dasharray="1 38" stroke-linecap="round"/>
          ${[0, 60, 120, 180, 240, 300].map(deg => { const [x, y] = polar(500, 375, 140, deg);
            return `<path d="M${x} ${y - 32} Q${x - 30} ${y - 26} ${x - 25} ${y + 2} Q${x - 18} ${y + 26} ${x} ${y + 32} Q${x + 18} ${y + 26} ${x + 25} ${y + 2} Q${x + 30} ${y - 26} ${x} ${y - 32}Z" fill="#e53935" stroke="#b71c1c" stroke-width="4"/>
                    <path d="M${x - 14} ${y - 30} L${x} ${y - 42} L${x + 14} ${y - 30}" fill="#43a047"/>`; }).join('')}
          <circle cx="500" cy="375" r="45" fill="#fff3e0"/>`,
    cuts: [
      { line: through(500, 375, 300, 90), say: 'けーきを みんなで わけよう。たてに きろう' },
      { line: through(500, 375, 300, 30), say: 'ななめに きろう' },
      { line: through(500, 375, 300, 150), say: 'はんたいの ななめにも きろう' },
    ],
  },

  // ---------------- すいか:はんげつ を くしがた に 4つ ----------------
  {
    id: 'cut_watermelon', name: 'すいか', pieces: 4,
    art: `<path d="M170 560 A330 330 0 0 1 830 560Z" fill="#2e7d32"/>
          <path d="M195 560 A305 305 0 0 1 805 560Z" fill="#f1f8e9"/>
          <path d="M215 560 A285 285 0 0 1 785 560Z" fill="#e53935"/>
          <path d="M170 560 H830" stroke="#1b5e20" stroke-width="8"/>
          <g fill="#263238">${[[330, 470], [420, 400], [500, 450], [580, 400], [670, 470], [400, 520], [600, 520], [500, 340], [300, 530], [700, 530], [450, 300], [555, 300]]
            .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="13"/>`).join('')}</g>`,
    cuts: [
      { line: [500, 190, 500, 560], say: 'すいかを きろう。うえから したへ きろう' },
      { line: [...polar(500, 560, 380, 135), 500, 560], say: 'ななめに きろう' },
      { line: [...polar(500, 560, 380, 45), 500, 560], say: 'はんたいの ななめにも きろう' },
    ],
  },

  // ---------------- さんどいっち:ななめ 2本で さんかく 4つ ----------------
  {
    id: 'cut_sandwich', name: 'さんどいっち', pieces: 4,
    art: `<rect x="280" y="155" width="440" height="440" rx="30" fill="#d9963f" stroke="#8d5a2b" stroke-width="10"/>
          <rect x="305" y="180" width="390" height="390" rx="20" fill="#fff3d6"/>
          <g fill="none" stroke="#7cb342" stroke-width="10" stroke-linecap="round"><path d="M300 590 Q330 610 360 590 T420 590 T480 590 T540 590 T600 590 T660 590 T700 590"/></g>`,
    cuts: [
      { line: [240, 115, 760, 635], say: 'ななめに きろう' },
      { line: [760, 115, 240, 635], say: 'はんたいの ななめにも きろう。さんかくに なるよ' },
    ],
  },

  // ---------------- ばなな:ななめぎり で 4つ ----------------
  {
    id: 'cut_banana', name: 'ばなな', pieces: 4,
    art: `<path d="M170 320 Q500 520 830 290 Q855 340 825 380 Q500 610 180 395 Q150 355 170 320Z" fill="#fdd835" stroke="#f9a825" stroke-width="10" stroke-linejoin="round"/>
          <path d="M210 365 Q500 540 800 345" fill="none" stroke="#fbc02d" stroke-width="6" stroke-linecap="round"/>
          <path d="M170 320 L150 300 L165 285 L185 315Z" fill="#6d4c41"/><circle cx="836" cy="300" r="10" fill="#6d4c41"/>`,
    cuts: [
      { line: [330, 270, 380, 560], say: 'ばななを ななめに きろう' },
      { line: [470, 300, 520, 590], say: 'となりも きろう' },
      { line: [610, 280, 660, 570], say: 'もう ひとつ きろう' },
    ],
  },
];

// 「4つ」の読み方
const PIECES_READING = { 2: 'ふたつ', 3: 'みっつ', 4: 'よっつ', 5: 'いつつ', 6: 'むっつ', 7: 'ななつ', 8: 'やっつ', 9: 'ここのつ', 10: 'とお' };

// 「なぞる」と同じしくみで動かせるよう、きる線を steps(d・color・say)の形にもそろえる
CUTS.forEach(f => {
  f.type = 'cut';
  f.steps = f.cuts.map(c => ({ d: `M${c.line[0]} ${c.line[1]} L${c.line[2]} ${c.line[3]}`, color: '#e53935', say: c.say, line: c.line }));
});
