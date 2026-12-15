/* =========================================================
   DOPASUU (ドパスウ) Animated SVG Mathematical Diagrams (25 units)
   Mathematically accurate, mobile-legible SVG diagrams for
   STEP 1 lessons, Gemini Notebook podcast slides, and drills.
   ========================================================= */
window.DopasugakuViz = (function () {
  'use strict';

  function wrapSvg(viewBox, inner, title) {
    return (
      '<svg class="math-svg-diagram" viewBox="' + viewBox + '" role="img" aria-label="' +
      (title || '数学図解').replace(/"/g, '&quot;') + '" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' +
      '<marker id="mArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9 z" fill="#4f46e5"/></marker>' +
      '<marker id="mArrSlate" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9 z" fill="#475569"/></marker>' +
      '<marker id="mArrBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9 z" fill="#0284c7"/></marker>' +
      '<marker id="mArrRed" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9 z" fill="#dc2626"/></marker>' +
      '<marker id="mArrGreen" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9 z" fill="#059669"/></marker>' +
      '</defs>' + inner + '</svg>'
    );
  }

  // Exact parabola polyline generator: y_svg = oy - a * (x_math^2) * scaleY
  function parabolaPoints(ox, oy, scaleX, scaleY, a, xMin, xMax, step) {
    const pts = [];
    for (let xm = xMin; xm <= xMax + 1e-6; xm += step) {
      const px = (ox + xm * scaleX).toFixed(1);
      const py = (oy - a * xm * xm * scaleY).toFixed(1);
      pts.push(px + ',' + py);
    }
    return pts.join(' ');
  }

  // Exact hyperbola branch generator: y = k / x
  function hyperbolaPoints(ox, oy, scale, k, xStart, xEnd, steps) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const xm = xStart + (xEnd - xStart) * (i / steps);
      const ym = k / xm;
      const px = (ox + xm * scale).toFixed(1);
      const py = (oy - ym * scale).toFixed(1);
      pts.push(px + ',' + py);
    }
    return pts.join(' ');
  }

  // Precompute mathematically exact curves
  const hyperPos = hyperbolaPoints(312, 86, 18, 2.2, 0.62, 3.8, 24);
  const hyperNeg = hyperbolaPoints(312, 86, 18, 2.2, -3.8, -0.62, 24);
  // Point on hyperPos: xm = 1.6 -> ym = 2.2 / 1.6 = 1.375 -> px = 312 + 28.8 = 340.8, py = 86 - 24.75 = 61.25
  const hPtX = 340.8, hPtY = 61.25;

  // Parabola for func_g3_u1: vertex EXACTLY at (210, 140), scaleX=34, scaleY=11, a=1 => x=-3..3 -> y=0..99px
  const para1Full = parabolaPoints(210, 140, 34, 11, 1, -3.1, 3.1, 0.1);
  // Highlighted domain: -2.6 <= x <= 1.4 (crosses 0!)
  const para1Dom = parabolaPoints(210, 140, 34, 11, 1, -2.6, 1.4, 0.1);
  // Endpoints: x=-2.6 -> px=121.6, py=140 - 6.76*11 = 65.64; x=1.4 -> px=257.6, py=140 - 1.96*11 = 118.44

  // Parabola for func_g3_u2: vertex EXACTLY at (185, 142), scaleX=38, scaleY=14, a=0.5
  // A: x=-1.6 -> y=0.5*2.56=1.28 -> px=124.2, py=142 - 17.92 = 124.08
  // B: x=2.6  -> y=0.5*6.76=3.38 -> px=283.8, py=142 - 47.32 = 94.68
  // Wait: let's make a=1, scaleX=36, scaleY=20:
  // A(-1, 1) -> px=149, py=122; B(2, 4) -> px=257, py=62; y-intercept (0, 2) -> px=185, py=102!
  const para2Full = parabolaPoints(185, 142, 36, 20, 1, -2.4, 2.4, 0.08);
  // Exact line through A(149, 122) and B(257, 62): slope = -60/108 = -5/9
  // At x=95 (dx=-54): y = 122 + 30 = 152; at x=302 (dx=+45 from B): y = 62 - 25 = 37

  const DIAGRAMS = {
    math_flow_guide: {
      title: '中学数学4分野のつながりマップ',
      caption: '「数と式」を土台に「関数」「図形」「データ・確率」が高校入試で融合する',
      svg: wrapSvg('0 0 420 190', `
        <rect x="10" y="14" width="172" height="62" rx="12" fill="#eef2ff" stroke="#4f46e5" stroke-width="2"/>
        <text x="96" y="40" text-anchor="middle" font-size="13" font-weight="700" fill="#312e81">数と式（計算・方程式）</text>
        <text x="96" y="60" text-anchor="middle" font-size="11" fill="#4338ca">正負→文字→連立→√→2次</text>
        <rect x="238" y="14" width="172" height="62" rx="12" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
        <text x="324" y="40" text-anchor="middle" font-size="13" font-weight="700" fill="#0c4a6e">関数（グラフ・変化）</text>
        <text x="324" y="60" text-anchor="middle" font-size="11" fill="#0369a1">比例→1次関数→y=ax²</text>
        <rect x="10" y="114" width="172" height="62" rx="12" fill="#ecfdf5" stroke="#059669" stroke-width="2"/>
        <text x="96" y="140" text-anchor="middle" font-size="13" font-weight="700" fill="#064e3b">図形（証明・計量）</text>
        <text x="96" y="160" text-anchor="middle" font-size="11" fill="#047857">合同→相似→円周角→三平方</text>
        <rect x="238" y="114" width="172" height="62" rx="12" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
        <text x="324" y="140" text-anchor="middle" font-size="13" font-weight="700" fill="#78350f">データ・確率</text>
        <text x="324" y="160" text-anchor="middle" font-size="11" fill="#b45309">代表値→箱ひげ→確率→標本</text>
        <line x1="184" y1="45" x2="232" y2="45" stroke="#4f46e5" stroke-width="2.5" marker-end="url(#mArr)"/>
        <line x1="96" y1="78" x2="96" y2="108" stroke="#4f46e5" stroke-width="2.5" marker-end="url(#mArr)"/>
        <line x1="324" y1="78" x2="324" y2="108" stroke="#0284c7" stroke-width="2.5" marker-end="url(#mArrBlue)"/>
        <circle cx="210" cy="95" r="26" fill="#4f46e5" class="viz-pulse"/>
        <text x="210" y="92" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">高校入試</text>
        <text x="210" y="106" text-anchor="middle" font-size="10.5" font-weight="700" fill="#e0e7ff">融合大問</text>
      `, '中学数学4分野マップ')
    },

    // --- NUM (6) ---
    num_g1_u1: {
      title: '数直線と絶対値（原点0からの距離）',
      caption: '−3 と +3 は向きが反対だが、原点0からの距離（絶対値）はどちらも 3',
      svg: wrapSvg('0 0 420 155', `
        <line x1="26" y1="90" x2="394" y2="90" stroke="#334155" stroke-width="2.4" marker-end="url(#mArrSlate)"/>
        ${[-4,-3,-2,-1,0,1,2,3,4].map((n,i)=>{const x=56+i*38.5;return `<line x1="${x}" y1="83" x2="${x}" y2="97" stroke="#334155" stroke-width="2"/><text x="${x}" y="116" text-anchor="middle" font-size="12.5" font-weight="${n===0?700:600}" fill="${n<0?'#dc2626':n>0?'#2563eb':'#0f172a'}">${n>0?'+'+n:n}</text>`;}).join('')}
        <path d="M210 74 Q152 34 94.5 74" fill="none" stroke="#dc2626" stroke-width="2.4" stroke-dasharray="5 3"/>
        <path d="M210 74 Q268 34 325.5 74" fill="none" stroke="#2563eb" stroke-width="2.4" stroke-dasharray="5 3"/>
        <circle cx="94.5" cy="90" r="6" fill="#dc2626" class="viz-pulse"/>
        <circle cx="325.5" cy="90" r="6" fill="#2563eb" class="viz-pulse"/>
        <circle cx="210" cy="90" r="5" fill="#0f172a"/>
        <text x="152" y="40" text-anchor="middle" font-size="12.5" font-weight="700" fill="#dc2626">絶対値 3</text>
        <text x="268" y="40" text-anchor="middle" font-size="12.5" font-weight="700" fill="#2563eb">絶対値 3</text>
        <text x="210" y="143" text-anchor="middle" font-size="11.5" fill="#475569">負の数は左へ行くほど小さい（−4 ＜ −3 ＜ −2）</text>
      `, '数直線と絶対値')
    },
    num_g1_u2: {
      title: '1次方程式の「移項」（符号を変えて反対の辺へ）',
      caption: '−7 を右辺へ移すと +7、+x を左辺へ移すと −x に変わる',
      svg: wrapSvg('0 0 420 185', `
        <rect x="24" y="28" width="154" height="44" rx="10" fill="#eef2ff" stroke="#4f46e5" stroke-width="2"/>
        <text x="74" y="56" text-anchor="middle" font-size="17" font-weight="700" fill="#1e1b4b">3x</text>
        <text x="134" y="56" text-anchor="middle" font-size="17" font-weight="800" fill="#dc2626">− 7</text>
        <text x="210" y="57" text-anchor="middle" font-size="22" font-weight="700" fill="#4f46e5">＝</text>
        <rect x="242" y="28" width="154" height="44" rx="10" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
        <text x="282" y="56" text-anchor="middle" font-size="17" font-weight="800" fill="#059669">x</text>
        <text x="342" y="56" text-anchor="middle" font-size="17" font-weight="700" fill="#0c4a6e">+ 5</text>

        <path d="M134 26 Q240 2 346 98" fill="none" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="5 3" marker-end="url(#mArrRed)"/>
        <rect x="210" y="6" width="82" height="20" rx="10" fill="#fef2f2" stroke="#fca5a5"/>
        <text x="251" y="20" text-anchor="middle" font-size="11" font-weight="700" fill="#dc2626">−7 → +7</text>

        <path d="M278 74 Q210 92 146 102" fill="none" stroke="#059669" stroke-width="2.2" stroke-dasharray="5 3" marker-end="url(#mArrGreen)"/>
        <rect x="172" y="77" width="76" height="20" rx="10" fill="#ecfdf5" stroke="#6ee7b7"/>
        <text x="210" y="91" text-anchor="middle" font-size="11" font-weight="700" fill="#047857">+x → −x</text>

        <rect x="24" y="106" width="154" height="44" rx="10" fill="#f8fafc" stroke="#64748b" stroke-width="1.8"/>
        <text x="101" y="134" text-anchor="middle" font-size="17" font-weight="700" fill="#0f172a">3x <tspan fill="#059669">− x</tspan></text>
        <text x="210" y="135" text-anchor="middle" font-size="20" font-weight="700" fill="#4f46e5">＝</text>
        <rect x="242" y="106" width="154" height="44" rx="10" fill="#f8fafc" stroke="#64748b" stroke-width="1.8"/>
        <text x="319" y="134" text-anchor="middle" font-size="17" font-weight="700" fill="#0f172a">5 <tspan fill="#dc2626">+ 7</tspan></text>
        <text x="210" y="174" text-anchor="middle" font-size="13" font-weight="700" fill="#4f46e5">⇒ 2x = 12 ⇒ x = 6</text>
      `, '1次方程式の移項')
    },
    num_g2_u1: {
      title: '連立方程式：1文字消去のしくみ（加減法）',
      caption: '係数をそろえて足し引きすると、未知数が1つの1次方程式になる',
      svg: wrapSvg('0 0 420 165', `
        <rect x="18" y="18" width="170" height="66" rx="10" fill="#eef2ff" stroke="#4f46e5" stroke-width="2"/>
        <text x="103" y="44" text-anchor="middle" font-size="15" font-weight="700" fill="#1e1b4b">① 2x + y = 7</text>
        <text x="103" y="68" text-anchor="middle" font-size="15" font-weight="700" fill="#1e1b4b">② 3x − y = 8</text>
        <line x1="192" y1="51" x2="232" y2="51" stroke="#4f46e5" stroke-width="2.5" marker-end="url(#mArr)"/>
        <text x="212" y="42" text-anchor="middle" font-size="11.5" font-weight="700" fill="#dc2626">①+②</text>
        <rect x="238" y="22" width="164" height="58" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/>
        <text x="320" y="46" text-anchor="middle" font-size="14" font-weight="700" fill="#991b1b">y が消去！</text>
        <text x="320" y="68" text-anchor="middle" font-size="14.5" font-weight="700" fill="#dc2626">5x = 15 ⇒ x = 3</text>
        <rect x="64" y="106" width="292" height="44" rx="10" fill="#ecfdf5" stroke="#059669" stroke-width="2"/>
        <text x="210" y="133" text-anchor="middle" font-size="14" font-weight="700" fill="#065f46">①に代入：2(3) + y = 7 ⇒ y = 1</text>
      `, '連立方程式の加減法')
    },
    num_g3_u1: {
      title: '展開と因数分解の面積モデル (x+a)(x+b)',
      caption: '長方形の4つの面積の和が x² + (a+b)x + ab になる',
      svg: wrapSvg('0 0 420 175', `
        <rect x="64" y="30" width="116" height="76" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
        <rect x="180" y="30" width="76" height="76" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
        <rect x="64" y="106" width="116" height="48" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
        <rect x="180" y="106" width="76" height="48" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
        <text x="122" y="74" text-anchor="middle" font-size="16" font-weight="700" fill="#1e3a8a">x²</text>
        <text x="218" y="74" text-anchor="middle" font-size="15" font-weight="700" fill="#92400e">bx</text>
        <text x="122" y="135" text-anchor="middle" font-size="15" font-weight="700" fill="#92400e">ax</text>
        <text x="218" y="135" text-anchor="middle" font-size="15" font-weight="700" fill="#166534">ab</text>
        <text x="122" y="21" text-anchor="middle" font-size="13.5" font-weight="700" fill="#1e293b">x</text>
        <text x="218" y="21" text-anchor="middle" font-size="13.5" font-weight="700" fill="#1e293b">b</text>
        <text x="48" y="74" text-anchor="middle" font-size="13.5" font-weight="700" fill="#1e293b">x</text>
        <text x="48" y="135" text-anchor="middle" font-size="13.5" font-weight="700" fill="#1e293b">a</text>
        <rect x="272" y="42" width="136" height="92" rx="10" fill="#f8fafc" stroke="#c7d2fe" stroke-width="1.6"/>
        <text x="340" y="66" text-anchor="middle" font-size="12.5" font-weight="700" fill="#4f46e5">展開 ⇄ 因数分解</text>
        <text x="340" y="92" text-anchor="middle" font-size="12.5" font-weight="700" fill="#1e293b">(x+a)(x+b)</text>
        <text x="340" y="114" text-anchor="middle" font-size="11.5" fill="#334155">= x²+(a+b)x+ab</text>
      `, '面積モデル展開と因数分解')
    },
    num_g3_u2: {
      title: '平方根の意味：面積2の正方形の1辺＝√2',
      caption: '2乗して a になる正の数が √a。a の平方根は ±√a の2つある',
      svg: wrapSvg('0 0 420 170', `
        <rect x="38" y="34" width="90" height="90" fill="#eef2ff" stroke="#4f46e5" stroke-width="2.2"/>
        <text x="83" y="84" text-anchor="middle" font-size="15" font-weight="700" fill="#312e81">面積 2</text>
        <text x="83" y="144" text-anchor="middle" font-size="13.5" font-weight="700" fill="#4f46e5">1辺 ＝ √2</text>
        <text x="146" y="84" text-anchor="middle" font-size="13.5" font-weight="700" fill="#4f46e5">√2</text>
        <rect x="186" y="24" width="216" height="122" rx="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.8"/>
        <text x="294" y="50" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">平方根の3大ルール</text>
        <text x="200" y="78" font-size="12.5" fill="#334155">① (√a)² = a（a ≧ 0）</text>
        <text x="200" y="102" font-size="12.5" fill="#334155">② √a × √b = √(ab)</text>
        <text x="200" y="128" font-size="12.5" fill="#dc2626" font-weight="700">③ √a + √b ≠ √(a+b) に注意！</text>
      `, '平方根の意味')
    },
    num_g3_u3: {
      title: '2次方程式の解き方フローチャート',
      caption: '①平方根 → ②因数分解 → ③解の公式 の順で最速判定',
      svg: wrapSvg('0 0 420 165', `
        <rect x="14" y="18" width="114" height="56" rx="10" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
        <text x="71" y="42" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0c4a6e">① (x+p)² = q</text>
        <text x="71" y="61" text-anchor="middle" font-size="11" fill="#0369a1">平方根で一発！</text>
        <line x1="130" y1="46" x2="150" y2="46" stroke="#4f46e5" stroke-width="2.2" marker-end="url(#mArr)"/>
        <rect x="154" y="18" width="114" height="56" rx="10" fill="#eef2ff" stroke="#4f46e5" stroke-width="2"/>
        <text x="211" y="42" text-anchor="middle" font-size="12.5" font-weight="700" fill="#312e81">② 因数分解</text>
        <text x="211" y="61" text-anchor="middle" font-size="11" fill="#4338ca">(x−a)(x−b)=0</text>
        <line x1="270" y1="46" x2="290" y2="46" stroke="#4f46e5" stroke-width="2.2" marker-end="url(#mArr)"/>
        <rect x="294" y="18" width="112" height="56" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
        <text x="350" y="42" text-anchor="middle" font-size="12.5" font-weight="700" fill="#78350f">③ 解の公式</text>
        <text x="350" y="61" text-anchor="middle" font-size="11" fill="#b45309">万能の切り札</text>
        <rect x="42" y="96" width="336" height="48" rx="10" fill="#312e81"/>
        <text x="210" y="126" text-anchor="middle" font-size="15.5" font-weight="700" fill="#ffffff">x = { −b ± √(b² − 4ac) } / 2a</text>
      `, '2次方程式の解法フロー')
    },

    // --- FUNC (6) ---
    func_g1_u1: {
      title: '比例（原点を通る直線）と反比例（双曲線）',
      caption: '比例は y/x = a 一定、反比例は xy = a（長方形の面積）一定',
      svg: wrapSvg('0 0 420 180', `
        <!-- Left: Proportional y = x -->
        <line x1="28" y1="86" x2="188" y2="86" stroke="#475569" stroke-width="1.5" marker-end="url(#mArrSlate)"/>
        <line x1="108" y1="152" x2="108" y2="18" stroke="#475569" stroke-width="1.5" marker-end="url(#mArrSlate)"/>
        <text x="193" y="90" font-size="11" fill="#475569">x</text>
        <text x="114" y="22" font-size="11" fill="#475569">y</text>
        <text x="97" y="100" font-size="11" font-weight="700" fill="#475569">O</text>
        <line x1="54" y1="140" x2="162" y2="32" stroke="#2563eb" stroke-width="2.8"/>
        <circle cx="108" cy="86" r="4.5" fill="#0f172a"/>
        <text x="108" y="172" text-anchor="middle" font-size="12" font-weight="700" fill="#1d4ed8">比例 y = ax（原点を通る）</text>

        <!-- Right: Inverse Proportional y = k/x (exact polyline + tangent rectangle) -->
        <line x1="232" y1="86" x2="392" y2="86" stroke="#475569" stroke-width="1.5" marker-end="url(#mArrSlate)"/>
        <line x1="312" y1="152" x2="312" y2="18" stroke="#475569" stroke-width="1.5" marker-end="url(#mArrSlate)"/>
        <text x="397" y="90" font-size="11" fill="#475569">x</text>
        <text x="318" y="22" font-size="11" fill="#475569">y</text>
        <text x="300" y="100" font-size="11" font-weight="700" fill="#475569">O</text>
        <rect x="312" y="${hPtY.toFixed(1)}" width="${(hPtX - 312).toFixed(1)}" height="${(86 - hPtY).toFixed(1)}" fill="#fecaca" fill-opacity="0.55" stroke="#dc2626" stroke-width="1.4" stroke-dasharray="3 2"/>
        <polyline points="${hyperPos}" fill="none" stroke="#dc2626" stroke-width="2.8"/>
        <polyline points="${hyperNeg}" fill="none" stroke="#dc2626" stroke-width="2.8"/>
        <circle cx="${hPtX.toFixed(1)}" cy="${hPtY.toFixed(1)}" r="4.5" fill="#dc2626" class="viz-pulse"/>
        <text x="358" y="54" font-size="10.5" font-weight="700" fill="#b91c1c">面積=a</text>
        <text x="312" y="172" text-anchor="middle" font-size="12" font-weight="700" fill="#b91c1c">反比例 y = a/x（双曲線）</text>
      `, '比例と反比例のグラフ')
    },
    func_g2_u1: {
      title: '1次関数 y = ax + b の傾きと切片',
      caption: 'xが1増えるとyがa増える（傾きa）。y軸との交点が切片b',
      svg: wrapSvg('0 0 420 180', `
        <line x1="48" y1="140" x2="386" y2="140" stroke="#475569" stroke-width="1.6" marker-end="url(#mArrSlate)"/>
        <line x1="140" y1="164" x2="140" y2="16" stroke="#475569" stroke-width="1.6" marker-end="url(#mArrSlate)"/>
        <text x="392" y="144" font-size="12" fill="#475569">x</text>
        <text x="148" y="22" font-size="12" fill="#475569">y</text>
        <text x="128" y="155" font-size="11.5" font-weight="700" fill="#475569">O</text>
        <!-- Exact line: slope = -0.45, passes through (140, 114) -->
        <line x1="70" y1="145.5" x2="340" y2="24" stroke="#2563eb" stroke-width="3"/>
        <circle cx="140" cy="114" r="5.5" fill="#dc2626" class="viz-pulse"/>
        <text x="130" y="110" text-anchor="end" font-size="12" font-weight="700" fill="#dc2626">切片 (0, b)</text>
        <!-- Exact step triangle on line: x=200 (y=87) to x=260 (y=60) -->
        <polyline points="200,87 260,87 260,60" fill="none" stroke="#059669" stroke-width="2.4" stroke-dasharray="4 2"/>
        <circle cx="200" cy="87" r="3.5" fill="#059669"/>
        <circle cx="260" cy="60" r="3.5" fill="#059669"/>
        <text x="230" y="104" text-anchor="middle" font-size="12" font-weight="700" fill="#047857">+1（xの増加）</text>
        <text x="268" y="78" font-size="12" font-weight="700" fill="#047857">+a（傾き）</text>
        <text x="336" y="18" text-anchor="middle" font-size="13.5" font-weight="700" fill="#1d4ed8">y = ax + b</text>
      `, '1次関数の傾きと切片')
    },
    func_g2_u2: {
      title: '2直線の交点 ＝ 連立方程式の解',
      caption: '2つの1次関数のグラフの交点座標 (p, q) は連立方程式の解と一致する',
      svg: wrapSvg('0 0 420 180', `
        <line x1="48" y1="144" x2="386" y2="144" stroke="#475569" stroke-width="1.5" marker-end="url(#mArrSlate)"/>
        <line x1="120" y1="166" x2="120" y2="16" stroke="#475569" stroke-width="1.5" marker-end="url(#mArrSlate)"/>
        <text x="392" y="148" font-size="12" fill="#475569">x</text>
        <text x="128" y="22" font-size="12" fill="#475569">y</text>
        <text x="108" y="158" font-size="11.5" font-weight="700" fill="#475569">O</text>
        <!-- Two lines intersecting EXACTLY at (220, 86) -->
        <line x1="70" y1="156" x2="340" y2="30" stroke="#2563eb" stroke-width="2.8"/>
        <line x1="80" y1="26" x2="346" y2="140" stroke="#059669" stroke-width="2.8"/>
        <line x1="220" y1="86" x2="220" y2="144" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="4 3"/>
        <line x1="120" y1="86" x2="220" y2="86" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="4 3"/>
        <circle cx="220" cy="86" r="6" fill="#dc2626" class="viz-pulse"/>
        <rect x="176" y="54" width="88" height="22" rx="6" fill="#fef2f2" stroke="#fca5a5"/>
        <text x="220" y="69" text-anchor="middle" font-size="12" font-weight="700" fill="#dc2626">交点 P(p, q)</text>
        <text x="220" y="160" text-anchor="middle" font-size="12" font-weight="700" fill="#dc2626">p</text>
        <text x="110" y="90" text-anchor="end" font-size="12" font-weight="700" fill="#dc2626">q</text>
      `, '2直線の交点と連立方程式')
    },
    func_g3_u1: {
      title: '放物線 y = ax² と「0をまたぐ変域」のワナ',
      caption: 'xが負から正へ0をまたぐとき、最小値(a>0)は必ず原点(0)になる！',
      svg: wrapSvg('0 0 420 180', `
        <line x1="42" y1="140" x2="386" y2="140" stroke="#475569" stroke-width="1.6" marker-end="url(#mArrSlate)"/>
        <line x1="210" y1="164" x2="210" y2="16" stroke="#475569" stroke-width="1.6" marker-end="url(#mArrSlate)"/>
        <text x="392" y="144" font-size="12" fill="#475569">x</text>
        <text x="218" y="22" font-size="12" fill="#475569">y</text>
        <!-- Exact parabola touching (210, 140) -->
        <polyline points="${para1Full}" fill="none" stroke="#cbd5e1" stroke-width="2.2"/>
        <!-- Highlighted domain -2.6 <= x <= 1.4 -->
        <polyline points="${para1Dom}" fill="none" stroke="#4f46e5" stroke-width="4.2" stroke-linecap="round"/>
        <!-- Drop lines to x-axis -->
        <line x1="121.6" y1="65.6" x2="121.6" y2="140" stroke="#dc2626" stroke-width="1.4" stroke-dasharray="3 3"/>
        <line x1="257.6" y1="118.4" x2="257.6" y2="140" stroke="#2563eb" stroke-width="1.4" stroke-dasharray="3 3"/>
        <circle cx="121.6" cy="65.6" r="5.5" fill="#dc2626"/>
        <circle cx="210" cy="140" r="6" fill="#059669" class="viz-pulse"/>
        <circle cx="257.6" cy="118.4" r="5" fill="#2563eb"/>
        <text x="112" y="64" text-anchor="end" font-size="12" font-weight="700" fill="#dc2626">最大値</text>
        <text x="210" y="160" text-anchor="middle" font-size="12" font-weight="700" fill="#059669">最小値 0（原点！）</text>
        <text x="328" y="42" font-size="13" font-weight="700" fill="#4f46e5">y = ax² (a&gt;0)</text>
      `, '放物線と0をまたぐ変域')
    },
    func_g3_u2: {
      title: '放物線 y = ax² と直線の交点・面積公式',
      caption: '直線ABの傾き＝a(p+q)、切片＝−apq、△OAB＝(1/2)×切片×(q−p)',
      svg: wrapSvg('0 0 420 180', `
        <line x1="40" y1="142" x2="386" y2="142" stroke="#475569" stroke-width="1.5" marker-end="url(#mArrSlate)"/>
        <line x1="185" y1="164" x2="185" y2="16" stroke="#475569" stroke-width="1.5" marker-end="url(#mArrSlate)"/>
        <text x="392" y="146" font-size="12" fill="#475569">x</text>
        <text x="193" y="22" font-size="12" fill="#475569">y</text>
        <text x="174" y="156" font-size="11.5" font-weight="700" fill="#475569">O</text>
        <!-- Exact parabola y = x^2 (scaleX=36, scaleY=20, origin=(185,142)) -->
        <polyline points="${para2Full}" fill="none" stroke="#4f46e5" stroke-width="2.6"/>
        <!-- Exact triangle O(185,142), A(149,122), B(257,62) -->
        <polygon points="185,142 149,122 257,62" fill="#dbeafe" fill-opacity="0.72" stroke="#2563eb" stroke-width="2"/>
        <!-- Exact line AB passing through A(149,122), intercept(185,102), B(257,62) -->
        <line x1="95" y1="152" x2="302" y2="37" stroke="#dc2626" stroke-width="2.2"/>
        <circle cx="149" cy="122" r="5" fill="#1d4ed8"/>
        <circle cx="257" cy="62" r="5" fill="#1d4ed8"/>
        <circle cx="185" cy="102" r="5" fill="#dc2626" class="viz-pulse"/>
        <text x="138" y="118" text-anchor="end" font-size="11.5" font-weight="700" fill="#1d4ed8">A(p, ap²)</text>
        <text x="266" y="60" font-size="11.5" font-weight="700" fill="#1d4ed8">B(q, aq²)</text>
        <text x="200" y="114" font-size="11.5" font-weight="700" fill="#dc2626">切片(0, −apq)</text>
      `, '放物線と直線の面積公式')
    },
    func_g3_u3: {
      title: '入試必殺：等積変形（平行線で頂点をスライド）',
      caption: '底辺ABに平行な直線上なら、頂点Pをどこへ動かしても △PAB の面積は等しい',
      svg: wrapSvg('0 0 420 175', `
        <!-- Parallel lines: slope = -40/340 -->
        <line x1="36" y1="132" x2="384" y2="91" stroke="#2563eb" stroke-width="2.6"/>
        <line x1="36" y1="68" x2="384" y2="27" stroke="#059669" stroke-width="2.2" stroke-dasharray="6 3"/>
        <polygon points="100,124.5 270,104.5 155,54" fill="#dbeafe" fill-opacity="0.65" stroke="#2563eb" stroke-width="1.8"/>
        <polygon points="100,124.5 270,104.5 292,37.8" fill="#dcfce7" fill-opacity="0.65" stroke="#059669" stroke-width="1.8"/>
        <circle cx="155" cy="54" r="5" fill="#2563eb"/>
        <circle cx="292" cy="37.8" r="5.5" fill="#059669" class="viz-pulse"/>
        <text x="94" y="146" font-size="12.5" font-weight="700" fill="#1e3a8a">A</text>
        <text x="274" y="124" font-size="12.5" font-weight="700" fill="#1e3a8a">B</text>
        <text x="150" y="42" text-anchor="middle" font-size="12.5" font-weight="700" fill="#1d4ed8">P</text>
        <text x="302" y="29" font-size="12" font-weight="700" fill="#047857">P'（面積同じ！）</text>
        <text x="210" y="165" text-anchor="middle" font-size="12" font-weight="700" fill="#059669">AB // PP' ⇒ △PAB ＝ △P'AB</text>
      `, '等積変形')
    },

    // --- GEO (6) ---
    geo_g1_u1: {
      title: 'おうぎ形と円錐の展開図（側面積＝πRr）',
      caption: '底面の円周 2πr ＝ 側面の弧の長さ。中心角は 360°×(r/R) で一発！',
      svg: wrapSvg('0 0 420 180', `
        <!-- Left: 3D Cone -->
        <path d="M115 28 L60 132 A55 17 0 0 0 170 132 Z" fill="#ecfdf5" stroke="#059669" stroke-width="2.2"/>
        <ellipse cx="115" cy="132" rx="55" ry="17" fill="#d1fae5" stroke="#059669" stroke-width="2"/>
        <text x="58" y="78" font-size="12" font-weight="700" fill="#047857">母線 R</text>
        <line x1="115" y1="132" x2="170" y2="132" stroke="#dc2626" stroke-width="2.2"/>
        <circle cx="115" cy="132" r="3" fill="#059669"/>
        <text x="142" y="126" text-anchor="middle" font-size="12" font-weight="700" fill="#dc2626">r</text>

        <!-- Right: Exact Sector Net (center=(295, 24), R=92, angles 50deg..130deg) + tangent base circle -->
        <!-- x1=295-92*sin40=235.9, y1=24+92*cos40=94.5; x2=295+92*sin40=354.1, y2=94.5; lowest arc pt=(295, 116) -->
        <path d="M295 24 L235.9 94.5 A92 92 0 0 0 354.1 94.5 Z" fill="#fef3c7" stroke="#d97706" stroke-width="2.2"/>
        <!-- Base circle tangent at (295, 116), radius 24 -> center (295, 140) -->
        <circle cx="295" cy="140" r="24" fill="#d1fae5" stroke="#059669" stroke-width="2"/>
        <line x1="295" y1="140" x2="319" y2="140" stroke="#dc2626" stroke-width="2"/>
        <text x="307" y="136" text-anchor="middle" font-size="11" font-weight="700" fill="#dc2626">r</text>
        <text x="295" y="66" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400e">中心角</text>
        <text x="295" y="83" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b45309">360°×r/R</text>
        <text x="358" y="60" font-size="12" font-weight="700" fill="#b45309">R</text>
      `, '円錐と展開図')
    },
    geo_g2_u1: {
      title: '平行線と錯角・同位角（くの字は補助線1本！）',
      caption: '平行線の間の折れ目は、頂点を通る平行線を1本引くだけで錯角の和になる',
      svg: wrapSvg('0 0 420 170', `
        <line x1="36" y1="34" x2="384" y2="34" stroke="#0f172a" stroke-width="2.4"/>
        <line x1="36" y1="138" x2="384" y2="138" stroke="#0f172a" stroke-width="2.4"/>
        <line x1="36" y1="86" x2="384" y2="86" stroke="#dc2626" stroke-width="2" stroke-dasharray="6 4"/>
        <polyline points="116,34 226,86 126,138" fill="none" stroke="#2563eb" stroke-width="3"/>
        <!-- Angle arcs -->
        <path d="M148 34 A32 32 0 0 1 143 47" fill="none" stroke="#2563eb" stroke-width="2"/>
        <path d="M194 86 A32 32 0 0 1 199 73" fill="none" stroke="#dc2626" stroke-width="2"/>
        <path d="M194 86 A32 32 0 0 0 199 100" fill="none" stroke="#059669" stroke-width="2"/>
        <path d="M158 138 A32 32 0 0 0 153 124" fill="none" stroke="#059669" stroke-width="2"/>
        <text x="158" y="50" font-size="12.5" font-weight="700" fill="#2563eb">a°</text>
        <text x="184" y="78" text-anchor="end" font-size="12" font-weight="700" fill="#dc2626">a°(錯角)</text>
        <text x="184" y="106" text-anchor="end" font-size="12" font-weight="700" fill="#059669">b°(錯角)</text>
        <text x="164" y="131" font-size="12.5" font-weight="700" fill="#059669">b°</text>
        <rect x="266" y="68" width="114" height="34" rx="8" fill="#fef2f2" stroke="#fca5a5"/>
        <text x="323" y="90" text-anchor="middle" font-size="14" font-weight="700" fill="#dc2626">x = a + b</text>
        <text x="236" y="91" font-size="13" font-weight="800" fill="#dc2626">x</text>
      `, '平行線と錯角')
    },
    geo_g2_u2: {
      title: '平行四辺形の5つの条件と対角線の性質',
      caption: '2組の対辺が平行・等しい、対角線がそれぞれの中点で交わる',
      svg: wrapSvg('0 0 420 170', `
        <polygon points="105,34 335,34 290,130 60,130" fill="#ecfdf5" stroke="#059669" stroke-width="2.5"/>
        <line x1="105" y1="34" x2="290" y2="130" stroke="#64748b" stroke-width="1.8" stroke-dasharray="5 3"/>
        <line x1="335" y1="34" x2="60" y2="130" stroke="#64748b" stroke-width="1.8" stroke-dasharray="5 3"/>
        <circle cx="197.5" cy="82" r="5" fill="#dc2626" class="viz-pulse"/>
        <text x="94" y="28" font-size="13.5" font-weight="700" fill="#064e3b">A</text>
        <text x="342" y="28" font-size="13.5" font-weight="700" fill="#064e3b">D</text>
        <text x="46" y="142" font-size="13.5" font-weight="700" fill="#064e3b">B</text>
        <text x="296" y="142" font-size="13.5" font-weight="700" fill="#064e3b">C</text>
        <text x="210" y="78" font-size="12" font-weight="700" fill="#dc2626">O (中点)</text>
        <text x="210" y="160" text-anchor="middle" font-size="11.5" font-weight="700" fill="#047857">入試証明では「1組の対辺が平行で等しい」が最強！</text>
      `, '平行四辺形の性質')
    },
    geo_g3_u1: {
      title: '相似の2大基本形（ピラミッド型・砂時計型）',
      caption: 'DE // BC を見たら即座に相似比 m:n、面積比 m²:n²、体積比 m³:n³ へ！',
      svg: wrapSvg('0 0 420 175', `
        <polygon points="105,22 35,142 175,142" fill="#eef2ff" stroke="#4f46e5" stroke-width="2.2"/>
        <line x1="70" y1="82" x2="140" y2="82" stroke="#dc2626" stroke-width="2.8"/>
        <text x="105" y="16" text-anchor="middle" font-size="12" font-weight="700" fill="#312e81">A</text>
        <text x="58" y="84" text-anchor="end" font-size="12" font-weight="700" fill="#dc2626">D</text>
        <text x="150" y="84" font-size="12" font-weight="700" fill="#dc2626">E</text>
        <text x="24" y="148" font-size="12" font-weight="700" fill="#312e81">B</text>
        <text x="182" y="148" font-size="12" font-weight="700" fill="#312e81">C</text>
        <text x="105" y="166" text-anchor="middle" font-size="12" font-weight="700" fill="#312e81">ピラミッド型 (DE // BC)</text>
        <polygon points="250,30 370,30 310,86" fill="#dcfce7" stroke="#059669" stroke-width="2.2"/>
        <polygon points="265,142 355,142 310,86" fill="#fef3c7" stroke="#d97706" stroke-width="2.2"/>
        <circle cx="310" cy="86" r="4.5" fill="#dc2626"/>
        <text x="310" y="166" text-anchor="middle" font-size="12" font-weight="700" fill="#047857">砂時計型 (平行→錯角2組)</text>
      `, '相似のピラミッド型と砂時計型')
    },
    geo_g3_u2: {
      title: '円周角の定理と半円の弧（直径＝90°）',
      caption: '同じ弧の円周角は中心角の半分。直径に対する円周角は常に90°',
      svg: wrapSvg('0 0 420 175', `
        <!-- Left circle: cx=112, cy=88, r=62 -->
        <!-- Points on circle: A(112-46.5, 88+41)= (65.5, 129), B(158.5, 129), P(112-16, 88-59.9)=(96, 28.1) -->
        <circle cx="112" cy="88" r="62" fill="#f8fafc" stroke="#0284c7" stroke-width="2.4"/>
        <circle cx="112" cy="88" r="3.5" fill="#0f172a"/>
        <polyline points="65.5,129 112,88 158.5,129" fill="none" stroke="#dc2626" stroke-width="2.4"/>
        <polyline points="65.5,129 96,28.1 158.5,129" fill="none" stroke="#4f46e5" stroke-width="2.2"/>
        <text x="112" y="114" text-anchor="middle" font-size="13" font-weight="700" fill="#dc2626">2x</text>
        <text x="102" y="56" text-anchor="middle" font-size="13" font-weight="700" fill="#4f46e5">x</text>
        <text x="112" y="166" text-anchor="middle" font-size="11.5" font-weight="700" fill="#312e81">中心角＝2×円周角</text>

        <!-- Right circle: cx=308, cy=88, r=62; diameter (246,88)-(370,88); P on circle: cos120=-0.5 -> (277, 88-53.7)=(277, 34.3) -->
        <circle cx="308" cy="88" r="62" fill="#f8fafc" stroke="#059669" stroke-width="2.4"/>
        <line x1="246" y1="88" x2="370" y2="88" stroke="#0f172a" stroke-width="2.4"/>
        <polyline points="246,88 277,34.3 370,88" fill="none" stroke="#059669" stroke-width="2.4"/>
        <!-- Exact right-angle square at P(277, 34.3) rotated along chord directions (60deg & 30deg) -->
        <polyline points="271.5,43.8 281.0,49.3 286.5,39.8" fill="none" stroke="#dc2626" stroke-width="2"/>
        <text x="292" y="64" font-size="12.5" font-weight="700" fill="#dc2626">90°</text>
        <text x="308" y="106" text-anchor="middle" font-size="11.5" font-weight="700" fill="#334155">直径（180°）</text>
        <text x="308" y="166" text-anchor="middle" font-size="11.5" font-weight="700" fill="#047857">半円の弧の円周角＝90°</text>
      `, '円周角の定理と直径90度')
    },
    geo_g3_u3: {
      title: '三平方の定理と2つの特別な直角三角形',
      caption: 'a² + b² = c²。45°(1:1:√2)と30°・60°(1:√3:2)は入試で毎回登場！',
      svg: wrapSvg('0 0 420 175', `
        <polygon points="32,138 132,138 132,38" fill="#eef2ff" stroke="#4f46e5" stroke-width="2.5"/>
        <rect x="120" y="126" width="12" height="12" fill="none" stroke="#4f46e5" stroke-width="1.6"/>
        <text x="82" y="156" text-anchor="middle" font-size="13" font-weight="700" fill="#312e81">1</text>
        <text x="146" y="92" font-size="13" font-weight="700" fill="#312e81">1</text>
        <text x="72" y="80" font-size="13.5" font-weight="700" fill="#dc2626">√2</text>
        <text x="64" y="130" font-size="11.5" fill="#4338ca">45°</text>
        <polygon points="218,138 368,138 368,51.4" fill="#ecfdf5" stroke="#059669" stroke-width="2.5"/>
        <rect x="356" y="126" width="12" height="12" fill="none" stroke="#059669" stroke-width="1.6"/>
        <text x="293" y="156" text-anchor="middle" font-size="13" font-weight="700" fill="#064e3b">√3</text>
        <text x="382" y="98" font-size="13" font-weight="700" fill="#064e3b">1</text>
        <text x="285" y="84" font-size="13.5" font-weight="700" fill="#dc2626">2</text>
        <text x="252" y="130" font-size="11.5" fill="#047857">30°</text>
        <text x="342" y="80" font-size="11.5" fill="#047857">60°</text>
      `, '特別な直角三角形の辺の比')
    },

    // --- STAT (6) ---
    stat_g1_u1: {
      title: 'ヒストグラムと3つの代表値のズレ（左に裾が長い分布）',
      caption: '小さい側の外れ値に引っ張られ、平均値 ＜ 中央値 ＜ 最頻値 の順にずれる',
      svg: wrapSvg('0 0 420 175', `
        <line x1="36" y1="138" x2="386" y2="138" stroke="#334155" stroke-width="2"/>
        <!-- Left-skewed bars: heights 14, 22, 34, 54, 92, 46 (clear left tail!) -->
        <rect x="52" y="124" width="46" height="14" fill="#fef3c7" stroke="#d97706" stroke-width="1.6"/>
        <rect x="98" y="116" width="46" height="22" fill="#fde68a" stroke="#d97706" stroke-width="1.6"/>
        <rect x="144" y="104" width="46" height="34" fill="#fcd34d" stroke="#d97706" stroke-width="1.6"/>
        <rect x="190" y="84" width="46" height="54" fill="#fbbf24" stroke="#d97706" stroke-width="1.6"/>
        <rect x="236" y="46" width="46" height="92" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>
        <rect x="282" y="92" width="46" height="46" fill="#fcd34d" stroke="#d97706" stroke-width="1.6"/>
        <!-- Mean (~214), Median (~240), Mode (259) -->
        <line x1="210" y1="24" x2="210" y2="138" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="4 3"/>
        <text x="198" y="22" text-anchor="end" font-size="11.5" font-weight="700" fill="#dc2626">平均値</text>
        <line x1="238" y1="30" x2="238" y2="138" stroke="#2563eb" stroke-width="2.2" stroke-dasharray="4 3"/>
        <text x="234" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#2563eb">中央値</text>
        <text x="316" y="38" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b45309">最頻値(頂上)</text>
        <text x="210" y="160" text-anchor="middle" font-size="11.5" font-weight="700" fill="#475569">左に裾が長いと：平均値 ＜ 中央値 ＜ 最頻値</text>
      `, 'ヒストグラムと3つの代表値')
    },
    stat_g2_u1: {
      title: '箱ひげ図の構造（5数要約と四分位範囲）',
      caption: '4つの区間に約25%ずつデータが入る。箱の長さ＝四分位範囲（Q3−Q1）',
      svg: wrapSvg('0 0 420 165', `
        <line x1="45" y1="84" x2="120" y2="84" stroke="#0f172a" stroke-width="2.5"/>
        <line x1="45" y1="68" x2="45" y2="100" stroke="#0f172a" stroke-width="2.5"/>
        <rect x="120" y="56" width="165" height="56" rx="4" fill="#fef3c7" stroke="#d97706" stroke-width="2.5"/>
        <line x1="195" y1="56" x2="195" y2="112" stroke="#dc2626" stroke-width="3.2"/>
        <line x1="285" y1="84" x2="375" y2="84" stroke="#0f172a" stroke-width="2.5"/>
        <line x1="375" y1="68" x2="375" y2="100" stroke="#0f172a" stroke-width="2.5"/>
        <text x="45" y="128" text-anchor="middle" font-size="11.5" font-weight="700" fill="#334155">最小値</text>
        <text x="120" y="128" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b45309">Q1</text>
        <text x="195" y="128" text-anchor="middle" font-size="11.5" font-weight="700" fill="#dc2626">Q2(中央値)</text>
        <text x="285" y="128" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b45309">Q3</text>
        <text x="375" y="128" text-anchor="middle" font-size="11.5" font-weight="700" fill="#334155">最大値</text>
        <line x1="120" y1="36" x2="285" y2="36" stroke="#4f46e5" stroke-width="2" marker-start="url(#mArr)" marker-end="url(#mArr)"/>
        <text x="202" y="26" text-anchor="middle" font-size="12" font-weight="700" fill="#4f46e5">四分位範囲 (Q3 − Q1) 約50%</text>
        <text x="82" y="76" text-anchor="middle" font-size="11" fill="#64748b">25%</text>
        <text x="157" y="88" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400e">25%</text>
        <text x="240" y="88" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400e">25%</text>
        <text x="330" y="76" text-anchor="middle" font-size="11" fill="#64748b">25%</text>
      `, '箱ひげ図と四分位範囲')
    },
    stat_g2_u2: {
      title: '硬貨3枚の樹形図と余事象（1 − すべて裏）',
      caption: '「少なくとも1枚は表」＝ 全体(1) − すべて裏(1/8) ＝ 7/8',
      svg: wrapSvg('0 0 420 175', `
        <text x="64" y="18" text-anchor="middle" font-size="11" font-weight="700" fill="#64748b">1枚目</text>
        <text x="132" y="18" text-anchor="middle" font-size="11" font-weight="700" fill="#64748b">2枚目</text>
        <text x="210" y="18" text-anchor="middle" font-size="11" font-weight="700" fill="#64748b">3枚目(計8通り)</text>
        <circle cx="24" cy="92" r="11" fill="#eef2ff" stroke="#4f46e5" stroke-width="1.8"/>
        <text x="24" y="96" text-anchor="middle" font-size="10.5" font-weight="700" fill="#312e81">始</text>
        <line x1="35" y1="86" x2="54" y2="54" stroke="#2563eb" stroke-width="2"/>
        <line x1="35" y1="98" x2="54" y2="128" stroke="#64748b" stroke-width="2"/>
        <text x="64" y="58" text-anchor="middle" font-size="12" font-weight="700" fill="#2563eb">表</text>
        <text x="64" y="132" text-anchor="middle" font-size="12" font-weight="700" fill="#475569">裏</text>
        <!-- 2nd coin -->
        <line x1="76" y1="52" x2="118" y2="38" stroke="#2563eb" stroke-width="1.6"/>
        <line x1="76" y1="58" x2="118" y2="72" stroke="#2563eb" stroke-width="1.6"/>
        <line x1="76" y1="126" x2="118" y2="112" stroke="#64748b" stroke-width="1.6"/>
        <line x1="76" y1="132" x2="118" y2="148" stroke="#dc2626" stroke-width="2.2"/>
        <text x="132" y="42" text-anchor="middle" font-size="11.5" fill="#2563eb">表</text>
        <text x="132" y="76" text-anchor="middle" font-size="11.5" fill="#2563eb">裏</text>
        <text x="132" y="116" text-anchor="middle" font-size="11.5" fill="#475569">表</text>
        <text x="132" y="152" text-anchor="middle" font-size="11.5" font-weight="700" fill="#dc2626">裏</text>
        <!-- 3rd coin -->
        <text x="164" y="42" font-size="11" fill="#2563eb">→ 表 / 裏（2通り）</text>
        <text x="164" y="76" font-size="11" fill="#2563eb">→ 表 / 裏（2通り）</text>
        <text x="164" y="116" font-size="11" fill="#2563eb">→ 表 / 裏（2通り）</text>
        <text x="164" y="142" font-size="11" fill="#2563eb">→ 表（1通り）</text>
        <text x="164" y="158" font-size="11.5" font-weight="800" fill="#dc2626">→ 裏（全裏 1/8）</text>
        <rect x="280" y="38" width="128" height="102" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/>
        <text x="344" y="64" text-anchor="middle" font-size="12" font-weight="700" fill="#991b1b">余事象の公式</text>
        <text x="344" y="92" text-anchor="middle" font-size="14.5" font-weight="800" fill="#dc2626">1 − 1/8 = 7/8</text>
        <text x="344" y="118" text-anchor="middle" font-size="11" fill="#7f1d1d">少なくとも1枚は表</text>
      `, '樹形図と余事象')
    },
    stat_g2_u3: {
      title: '大小2個のさいころ：6×6の表（全36通り）',
      caption: '斜めのラインが「目の和一定」。和が7のラインが最多の6通り（1/6）',
      svg: wrapSvg('0 0 420 175', `
        ${Array.from({length:6},(_,r)=>Array.from({length:6},(_,c)=>{
          const x=88+c*24, y=22+r*24, is7=(r+1)+(c+1)===7;
          return `<rect x="${x}" y="${y}" width="22" height="22" rx="3" fill="${is7?'#fef08a':'#f8fafc'}" stroke="${is7?'#d97706':'#cbd5e1'}" stroke-width="${is7?2:1}"/><text x="${x+11}" y="${y+15}" text-anchor="middle" font-size="10.5" font-weight="${is7?700:500}" fill="${is7?'#92400e':'#475569'}">${r+c+2}</text>`;
        }).join('')).join('')}
        <text x="76" y="98" text-anchor="end" font-size="11.5" font-weight="700" fill="#334155">大(1〜6)</text>
        <text x="160" y="15" text-anchor="middle" font-size="11.5" font-weight="700" fill="#334155">小(1〜6)</text>
        <rect x="248" y="34" width="156" height="108" rx="10" fill="#eef2ff" stroke="#4f46e5" stroke-width="2"/>
        <text x="326" y="60" text-anchor="middle" font-size="12.5" font-weight="700" fill="#312e81">6×6表の鉄則</text>
        <text x="260" y="84" font-size="11.5" fill="#334155">・全事象は必ず36通り</text>
        <text x="260" y="106" font-size="11.5" fill="#b45309" font-weight="700">・和7が最多(6/36=1/6)</text>
        <text x="260" y="128" font-size="11.5" fill="#334155">・条件に○をつけて数える</text>
      `, 'さいころ6x6の表')
    },
    stat_g3_u1: {
      title: '標本調査と捕獲再捕獲法（比例式で推定）',
      caption: '無作為抽出した標本の割合から母集団全体を推定する（a : x = c : b）',
      svg: wrapSvg('0 0 420 170', `
        <ellipse cx="102" cy="82" rx="76" ry="50" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.2"/>
        <text x="102" y="66" text-anchor="middle" font-size="13" font-weight="700" fill="#0c4a6e">母集団 (全体 x)</text>
        <text x="102" y="88" text-anchor="middle" font-size="11.5" fill="#0369a1">印つき a 匹</text>
        <text x="102" y="108" text-anchor="middle" font-size="10.5" fill="#0369a1">よく混ぜる</text>
        <line x1="182" y1="82" x2="234" y2="82" stroke="#4f46e5" stroke-width="2.5" marker-end="url(#mArr)"/>
        <text x="208" y="72" text-anchor="middle" font-size="11" font-weight="700" fill="#4f46e5">無作為抽出</text>
        <circle cx="298" cy="82" r="46" fill="#fef3c7" stroke="#d97706" stroke-width="2.2"/>
        <text x="298" y="74" text-anchor="middle" font-size="12.5" font-weight="700" fill="#78350f">標本 b 匹</text>
        <text x="298" y="96" text-anchor="middle" font-size="11.5" font-weight="700" fill="#dc2626">うち印 c 匹</text>
        <text x="210" y="156" text-anchor="middle" font-size="13.5" font-weight="700" fill="#312e81">比例式： a : x ＝ c : b  ⇒  x ＝ ab / c</text>
      `, '標本調査と捕獲再捕獲法')
    },
    stat_g3_u2: {
      title: '入試総合：資料批判と融合確率の3ステップ',
      caption: '①反例チェック ②式や図への翻訳 ③対称性・余事象でミスゼロ検算',
      svg: wrapSvg('0 0 420 165', `
        <rect x="14" y="24" width="116" height="94" rx="12" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
        <text x="72" y="52" text-anchor="middle" font-size="12.5" font-weight="700" fill="#78350f">① 反例を探す</text>
        <text x="72" y="78" text-anchor="middle" font-size="10.5" fill="#92400e">箱ひげ・代表値の</text>
        <text x="72" y="96" text-anchor="middle" font-size="10.5" fill="#92400e">『必ず言える』を検証</text>
        <line x1="134" y1="71" x2="150" y2="71" stroke="#4f46e5" stroke-width="2.2" marker-end="url(#mArr)"/>
        <rect x="154" y="24" width="116" height="94" rx="12" fill="#eef2ff" stroke="#4f46e5" stroke-width="2"/>
        <text x="212" y="52" text-anchor="middle" font-size="12.5" font-weight="700" fill="#312e81">② 条件を式化</text>
        <text x="212" y="78" text-anchor="middle" font-size="10.5" fill="#4338ca">関数・図形・整数を</text>
        <text x="212" y="96" text-anchor="middle" font-size="10.5" fill="#4338ca">(a, b)の式に変換</text>
        <line x1="274" y1="71" x2="290" y2="71" stroke="#4f46e5" stroke-width="2.2" marker-end="url(#mArr)"/>
        <rect x="294" y="24" width="112" height="94" rx="12" fill="#ecfdf5" stroke="#059669" stroke-width="2"/>
        <text x="350" y="52" text-anchor="middle" font-size="12.5" font-weight="700" fill="#064e3b">③ 標本×比率</text>
        <text x="350" y="78" text-anchor="middle" font-size="10.5" fill="#047857">比例式・余事象で</text>
        <text x="350" y="96" text-anchor="middle" font-size="10.5" fill="#047857">確実に得点！</text>
        <text x="210" y="148" text-anchor="middle" font-size="11.5" font-weight="700" fill="#4f46e5">ノートに表・図・条件式を書いて整理すれば満点が狙える！</text>
      `, '入試総合攻略ステップ')
    }
  };

  function renderLessonViz(unitId) {
    const d = DIAGRAMS[unitId];
    if (!d) return '';
    return (
      '<div class="viz-card">' +
        '<div class="viz-header"><span class="viz-badge">📐 図解</span><strong>' + d.title + '</strong></div>' +
        '<div class="viz-body">' + d.svg + '</div>' +
        '<div class="viz-caption">' + d.caption + '</div>' +
      '</div>'
    );
  }

  function renderSlideViz(unitId) {
    const d = DIAGRAMS[unitId];
    if (!d) return '';
    return '<div class="slide-viz-wrap">' + d.svg + '<div class="slide-viz-cap">' + d.caption + '</div></div>';
  }

  function renderMiniViz(unitId) {
    const d = DIAGRAMS[unitId];
    if (!d) return '';
    return '<div class="mini-viz-wrap">' + d.svg + '</div>';
  }

  return {
    DIAGRAMS: DIAGRAMS,
    renderLessonViz: renderLessonViz,
    renderSlideViz: renderSlideViz,
    renderMiniViz: renderMiniViz
  };
})();
