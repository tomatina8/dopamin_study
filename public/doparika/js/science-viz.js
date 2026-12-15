/* ドパリカ (DOPARIKA) — 中学理科 アニメーション図解・イラストエンジン (全25単元＋問題解説ビジュアル) */
(function () {
  'use strict';

  const VIZ_META = {
    phy_g1_u1: {
      title: '光の屈折と凸レンズの実像（2fの基準）',
      caption: '空気→ガラスで法線に近づく屈折（入射角＞屈折角）と、凸レンズを通る2本の光線が倒立実像を結ぶしくみ',
      svg: `
        <svg viewBox="0 0 460 190" class="sv-svg" role="img" aria-label="光の屈折と凸レンズの作図アニメーション">
          <defs>
            <linearGradient id="lensG" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.35"/>
              <stop offset="50%" stop-color="#bae6fd" stop-opacity="0.7"/>
              <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.35"/>
            </linearGradient>
          </defs>
          <!-- 左側：空気→ガラス屈折 -->
          <rect x="8" y="10" width="150" height="170" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
          <text x="83" y="26" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f172a">光の屈折（法線との角）</text>
          <rect x="16" y="96" width="134" height="74" rx="4" fill="#e0f2fe" stroke="#38bdf8" stroke-dasharray="3 2"/>
          <text x="24" y="52" font-size="9" fill="#475569" font-weight="700">空気（速い）</text>
          <text x="24" y="162" font-size="9" fill="#0369a1" font-weight="700">ガラス・水（遅い）</text>
          <line x1="83" y1="36" x2="83" y2="168" stroke="#64748b" stroke-width="1.2" stroke-dasharray="4 3"/>
          <text x="88" y="46" font-size="8.5" fill="#64748b">法線</text>
          <line x1="32" y1="42" x2="83" y2="96" stroke="#f59e0b" stroke-width="2.5" class="sv-dash"/>
          <line x1="83" y1="96" x2="108" y2="164" stroke="#ef4444" stroke-width="2.5" class="sv-dash"/>
          <path d="M 83 72 A 24 24 0 0 0 66 78" fill="none" stroke="#f59e0b" stroke-width="1.5"/>
          <path d="M 83 122 A 26 26 0 0 0 92 120" fill="none" stroke="#ef4444" stroke-width="1.5"/>
          <text x="54" y="72" font-size="8.5" fill="#b45309" font-weight="800">入射角</text>
          <text x="95" y="130" font-size="8.5" fill="#b91c1c" font-weight="800">屈折角</text>

          <!-- 右側：凸レンズの作図 -->
          <rect x="168" y="10" width="284" height="170" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
          <text x="310" y="26" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f172a">凸レンズの2光線と倒立実像（2f → 2f）</text>
          <line x1="178" y1="102" x2="444" y2="102" stroke="#94a3b8" stroke-width="1.2"/>
          <!-- レンズ -->
          <path d="M 310 40 Q 324 102 310 164 Q 296 102 310 40 Z" fill="url(#lensG)" stroke="#0284c7" stroke-width="1.8"/>
          <!-- 焦点 F と 2F -->
          <circle cx="265" cy="102" r="3" fill="#0284c7"/><text x="265" y="116" text-anchor="middle" font-size="8.5" fill="#0284c7" font-weight="700">F</text>
          <circle cx="220" cy="102" r="3" fill="#0284c7"/><text x="220" y="116" text-anchor="middle" font-size="8.5" fill="#0284c7" font-weight="700">2F</text>
          <circle cx="355" cy="102" r="3" fill="#0284c7"/><text x="355" y="116" text-anchor="middle" font-size="8.5" fill="#0284c7" font-weight="700">F</text>
          <circle cx="400" cy="102" r="3" fill="#0284c7"/><text x="400" y="116" text-anchor="middle" font-size="8.5" fill="#0284c7" font-weight="700">2F</text>
          <!-- 物体（ろうそく） -->
          <line x1="220" y1="102" x2="220" y2="62" stroke="#2563eb" stroke-width="3.5"/>
          <polygon points="220,54 215,64 225,64" fill="#f59e0b" class="sv-pulse"/>
          <text x="206" y="84" text-anchor="end" font-size="9" fill="#1d4ed8" font-weight="800">物体</text>
          <!-- 光線1：光軸平行→焦点 -->
          <polyline points="220,62 310,62 400,142" fill="none" stroke="#f59e0b" stroke-width="2" class="sv-dash"/>
          <!-- 光線2：中心直進 -->
          <line x1="220" y1="62" x2="400" y2="142" stroke="#10b981" stroke-width="2" class="sv-dash"/>
          <!-- 倒立実像 -->
          <line x1="400" y1="102" x2="400" y2="142" stroke="#dc2626" stroke-width="3.5"/>
          <polygon points="400,150 395,140 405,140" fill="#dc2626" class="sv-pulse"/>
          <text x="412" y="138" font-size="9" fill="#b91c1c" font-weight="800">倒立実像</text>
          <text x="310" y="172" text-anchor="middle" font-size="8.5" fill="#475569">レンズの上半分を隠しても下半分を通る光で「全体が暗く」映る</text>
        </svg>`
    },
    phy_g1_u2: {
      title: '水圧と浮力（アルキメデスの原理）',
      caption: '水圧は深いほど大きい → 下面の上向き水圧 − 上面の下向き水圧 ＝ 浮力（完全に沈めば深さによらず一定）',
      svg: `
        <svg viewBox="0 0 460 190" class="sv-svg" role="img" aria-label="水圧と浮力のベクトルアニメーション">
          <rect x="8" y="8" width="444" height="174" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
          <!-- ビーカーと水 -->
          <rect x="34" y="42" width="190" height="128" rx="6" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
          <path d="M 34 46 Q 80 40 128 46 T 224 46" fill="none" stroke="#0284c7" stroke-width="2"/>
          <text x="44" y="34" font-size="9.5" fill="#0369a1" font-weight="800">水面（深さ 0）</text>
          <!-- 沈んだ直方体 -->
          <g class="sv-bob">
            <rect x="94" y="78" width="70" height="46" rx="4" fill="#fbbf24" stroke="#b45309" stroke-width="2"/>
            <text x="129" y="105" text-anchor="middle" font-size="10.5" font-weight="900" fill="#78350f">物体</text>
            <!-- 上面水圧（小） -->
            <line x1="129" y1="54" x2="129" y2="74" stroke="#0284c7" stroke-width="2.5"/>
            <polygon points="129,77 124,69 134,69" fill="#0284c7"/>
            <text x="137" y="66" font-size="8.5" fill="#0369a1" font-weight="700">上面水圧(小)</text>
            <!-- 下面水圧（大） -->
            <line x1="129" y1="160" x2="129" y2="128" stroke="#dc2626" stroke-width="4"/>
            <polygon points="129,124 123,134 135,134" fill="#dc2626"/>
            <text x="137" y="150" font-size="8.5" fill="#b91c1c" font-weight="800">下面水圧(大)</text>
            <!-- 左右水圧（つり合い） -->
            <line x1="68" y1="101" x2="90" y2="101" stroke="#0284c7" stroke-width="2"/>
            <polygon points="93,101 86,97 86,105" fill="#0284c7"/>
            <line x1="190" y1="101" x2="168" y2="101" stroke="#0284c7" stroke-width="2"/>
            <polygon points="165,101 172,97 172,105" fill="#0284c7"/>
          </g>
          <!-- 右側：公式まとめ -->
          <rect x="242" y="24" width="198" height="144" rx="8" fill="#ffffff" stroke="#bae6fd" stroke-width="1.5"/>
          <text x="341" y="45" text-anchor="middle" font-size="11" font-weight="900" fill="#0369a1">浮力の正体 ＝ 水圧の差</text>
          <text x="254" y="70" font-size="9.5" fill="#0f172a" font-weight="700">① 圧力 Pa ＝ 力(N) ÷ 面積(m²)</text>
          <text x="254" y="92" font-size="9.5" fill="#0f172a" font-weight="700">② 浮力 ＝ 空気中の重さ − 水中</text>
          <text x="254" y="114" font-size="9.5" fill="#b91c1c" font-weight="800">③ 完全に沈むと深さに関係なく一定！</text>
          <text x="254" y="136" font-size="9.5" fill="#047857" font-weight="700">④ 押しのけた水の体積に比例</text>
          <text x="254" y="156" font-size="8.5" fill="#64748b">※100g ≒ 1N ／ 1m² ＝ 10000cm²</text>
        </svg>`
    },
    phy_g2_u1: {
      title: '直列回路 vs 並列回路 と オームの法則',
      caption: '直列は電流が一定・電圧は和、並列は電圧が一定・電流は和。電子(e⁻)は−極から＋極へ流れる',
      svg: `
        <svg viewBox="0 0 460 190" class="sv-svg" role="img" aria-label="直列並列回路と電子の流れアニメーション">
          <rect x="8" y="8" width="216" height="174" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
          <text x="116" y="26" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1d4ed8">直列回路（1本道）</text>
          <rect x="38" y="46" width="156" height="82" rx="6" fill="none" stroke="#334155" stroke-width="2.2"/>
          <rect x="38" y="46" width="156" height="82" rx="6" fill="none" stroke="#38bdf8" stroke-width="2.5" class="sv-dash"/>
          <!-- 抵抗2つ -->
          <rect x="64" y="38" width="38" height="16" rx="3" fill="#fef3c7" stroke="#d97706" stroke-width="1.8"/>
          <text x="83" y="49" text-anchor="middle" font-size="9" font-weight="800" fill="#92400e">R₁</text>
          <rect x="130" y="38" width="38" height="16" rx="3" fill="#fef3c7" stroke="#d97706" stroke-width="1.8"/>
          <text x="149" y="49" text-anchor="middle" font-size="9" font-weight="800" fill="#92400e">R₂</text>
          <!-- 電源 -->
          <rect x="96" y="120" width="40" height="16" rx="3" fill="#dbeafe" stroke="#2563eb" stroke-width="1.5"/>
          <text x="116" y="131" text-anchor="middle" font-size="9" font-weight="800" fill="#1d4ed8">電源 V</text>
          <text x="116" y="152" text-anchor="middle" font-size="9" font-weight="800" fill="#0f172a">I ＝ I₁ ＝ I₂ （電流一定）</text>
          <text x="116" y="168" text-anchor="middle" font-size="9" font-weight="700" fill="#475569">V ＝ V₁ ＋ V₂ ／ R ＝ R₁ ＋ R₂</text>

          <rect x="236" y="8" width="216" height="174" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
          <text x="344" y="26" text-anchor="middle" font-size="10.5" font-weight="900" fill="#0891b2">並列回路（枝分かれ）</text>
          <rect x="266" y="46" width="156" height="82" rx="6" fill="none" stroke="#334155" stroke-width="2.2"/>
          <line x1="266" y1="84" x2="422" y2="84" stroke="#334155" stroke-width="2.2"/>
          <rect x="266" y="46" width="156" height="82" rx="6" fill="none" stroke="#10b981" stroke-width="2.5" class="sv-dash"/>
          <line x1="266" y1="84" x2="422" y2="84" stroke="#10b981" stroke-width="2.5" class="sv-dash"/>
          <rect x="322" y="38" width="44" height="16" rx="3" fill="#dcfce7" stroke="#059669" stroke-width="1.8"/>
          <text x="344" y="49" text-anchor="middle" font-size="9" font-weight="800" fill="#065f46">R₁</text>
          <rect x="322" y="76" width="44" height="16" rx="3" fill="#dcfce7" stroke="#059669" stroke-width="1.8"/>
          <text x="344" y="87" text-anchor="middle" font-size="9" font-weight="800" fill="#065f46">R₂</text>
          <rect x="324" y="120" width="40" height="16" rx="3" fill="#dbeafe" stroke="#2563eb" stroke-width="1.5"/>
          <text x="344" y="131" text-anchor="middle" font-size="9" font-weight="800" fill="#1d4ed8">電源 V</text>
          <text x="344" y="152" text-anchor="middle" font-size="9" font-weight="800" fill="#0f172a">V ＝ V₁ ＝ V₂ （電圧一定）</text>
          <text x="344" y="168" text-anchor="middle" font-size="9" font-weight="700" fill="#475569">I ＝ I₁ ＋ I₂ ／ Rは元より小</text>
        </svg>`
    },
    phy_g2_u2: {
      title: '電磁誘導（発電機）と 電力・発熱量の関係',
      caption: 'コイル内の磁界が「変化している間だけ」誘導電流が発生。磁石を止めると電流は0Aになる',
      svg: `
        <svg viewBox="0 0 460 190" class="sv-svg" role="img" aria-label="電磁誘導コイルと磁石アニメーション">
          <rect x="8" y="8" width="444" height="174" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
          <text x="135" y="28" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1d4ed8">電磁誘導（コイル＋動く磁石）</text>
          <!-- 動く磁石 -->
          <g class="sv-slide-x">
            <rect x="24" y="74" width="44" height="28" rx="3" fill="#ef4444" stroke="#991b1b" stroke-width="1.5"/>
            <text x="46" y="92" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">N</text>
            <rect x="68" y="74" width="44" height="28" rx="3" fill="#3b82f6" stroke="#1e40af" stroke-width="1.5"/>
            <text x="90" y="92" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">S</text>
          </g>
          <!-- コイル -->
          <rect x="134" y="62" width="84" height="52" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
          <path d="M 146 62 L 146 114 M 160 62 L 160 114 M 174 62 L 174 114 M 188 62 L 188 114 M 202 62 L 202 114" stroke="#b45309" stroke-width="3"/>
          <!-- 検流計 -->
          <polyline points="146,114 146,148 202,148 202,114" fill="none" stroke="#0284c7" stroke-width="2.2" class="sv-dash"/>
          <circle cx="174" cy="148" r="16" fill="#fff" stroke="#0284c7" stroke-width="2"/>
          <text x="174" y="152" text-anchor="middle" font-size="10" font-weight="900" fill="#0284c7">G</text>
          <text x="135" y="176" text-anchor="middle" font-size="8.5" fill="#475569">速く動かす・強い磁石・巻き数増 → 誘導電流 大</text>

          <!-- 右側：電力と発熱量 -->
          <rect x="242" y="24" width="198" height="146" rx="8" fill="#fff" stroke="#fde68a" stroke-width="1.8"/>
          <text x="341" y="45" text-anchor="middle" font-size="11" font-weight="900" fill="#b45309">電力・発熱量の公式</text>
          <text x="254" y="70" font-size="9.5" font-weight="800" fill="#0f172a">電力(W) ＝ 電圧(V) × 電流(A)</text>
          <text x="254" y="92" font-size="9.5" font-weight="800" fill="#dc2626">発熱量(J) ＝ 電力(W) × 時間(秒)</text>
          <text x="254" y="116" font-size="9" font-weight="700" fill="#0369a1">・並列：抵抗が小さいほど発熱大</text>
          <text x="254" y="136" font-size="9" font-weight="700" fill="#059669">・直列：抵抗が大きいほど発熱大</text>
          <text x="254" y="156" font-size="8.5" fill="#64748b">※フレミング左手：中指=電流・人差=磁界・親指=力</text>
        </svg>`
    },
    phy_g3_u1: {
      title: '斜面の力の分解 と 等速直線運動（慣性）',
      caption: '斜面の角度が大きいほど斜面に平行な重力の分力が大きくなり、台車の速さの増え方が急になる',
      svg: `
        <svg viewBox="0 0 460 190" class="sv-svg" role="img" aria-label="斜面の力の分解と台車の運動">
          <rect x="8" y="8" width="444" height="174" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
          <!-- 斜面と水平面 -->
          <polygon points="24,158 24,58 214,158" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/>
          <line x1="214" y1="158" x2="438" y2="158" stroke="#64748b" stroke-width="2.5"/>
          <!-- 台車（斜面上） -->
          <g transform="translate(105,86) rotate(28)">
            <rect x="-20" y="-16" width="40" height="18" rx="4" fill="#3b82f6" stroke="#1d4ed8" stroke-width="1.8"/>
            <circle cx="-12" cy="4" r="5" fill="#1e293b"/>
            <circle cx="12" cy="4" r="5" fill="#1e293b"/>
          </g>
          <defs>
            <clipPath id="svTrackClip"><rect x="220" y="124" width="218" height="38"/></clipPath>
          </defs>
          <!-- 重力と正確な直交2分力（長方形の対角線＝重力） -->
          <line x1="133" y1="99" x2="108" y2="146" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3 2"/>
          <line x1="83" y1="133" x2="108" y2="146" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3 2"/>
          <line x1="108" y1="86" x2="108" y2="142" stroke="#dc2626" stroke-width="2.6"/>
          <polygon points="108,148 103,140 113,140" fill="#dc2626"/>
          <text x="115" y="148" font-size="9" font-weight="800" fill="#dc2626">重力</text>
          <line x1="108" y1="86" x2="130" y2="97.5" stroke="#f59e0b" stroke-width="2.8"/>
          <polygon points="135,100 126,100 130,93" fill="#f59e0b"/>
          <text x="142" y="102" font-size="8.5" font-weight="800" fill="#b45309">斜面に平行な分力</text>
          <line x1="108" y1="86" x2="85" y2="129" stroke="#10b981" stroke-width="2.2"/>
          <polygon points="82,135 82,126 89,130" fill="#10b981"/>
          <text x="76" y="135" text-anchor="end" font-size="8" font-weight="700" fill="#047857">垂直分力</text>
          <!-- 水平面を右へ一定速度で走る台車（一方向の等速直線運動） -->
          <g clip-path="url(#svTrackClip)">
            <g class="sv-glide-x">
              <rect x="276" y="134" width="42" height="18" rx="4" fill="#10b981" stroke="#047857" stroke-width="1.8"/>
              <circle cx="286" cy="154" r="5" fill="#1e293b"/>
              <circle cx="308" cy="154" r="5" fill="#1e293b"/>
            </g>
          </g>
          <text x="330" y="114" text-anchor="middle" font-size="10" font-weight="900" fill="#047857">水平面：等速直線運動</text>
          <text x="330" y="128" text-anchor="middle" font-size="8.5" fill="#475569">（進行方向に力なし → 慣性の法則）</text>
          <rect x="242" y="22" width="198" height="70" rx="8" fill="#fff" stroke="#cbd5e1"/>
          <text x="252" y="40" font-size="9.5" font-weight="800" fill="#1d4ed8">つり合い vs 作用・反作用</text>
          <text x="252" y="58" font-size="8.5" fill="#0f172a">・つり合い：1つの物体にはたらく2力</text>
          <text x="252" y="74" font-size="8.5" fill="#0f172a">・作用反作用：2物体の間で押し合う2力</text>
        </svg>`
    },
    phy_g3_u2: {
      title: '振り子の力学的エネルギー保存 と 仕事の原理',
      caption: '摩擦がなければ「位置エネルギー＋運動エネルギー＝一定」。最下点で速さ・運動Eが最大！',
      svg: `
        <svg viewBox="0 0 460 190" class="sv-svg" role="img" aria-label="振り子の力学的エネルギー保存アニメーション">
          <rect x="8" y="8" width="444" height="174" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
          <text x="125" y="26" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1d4ed8">振り子のエネルギー保存</text>
          <line x1="60" y1="36" x2="190" y2="36" stroke="#334155" stroke-width="3"/>
          <!-- 軌道弧 -->
          <path d="M 65 112 Q 125 155 185 112" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4 3"/>
          <!-- 動く振り子 -->
          <g class="sv-swing" style="transform-origin:125px 36px;">
            <line x1="125" y1="36" x2="125" y2="132" stroke="#475569" stroke-width="2.2"/>
            <circle cx="125" cy="136" r="12" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>
          </g>
          <text x="58" y="102" font-size="8.5" font-weight="800" fill="#dc2626">最高点</text>
          <text x="54" y="114" font-size="8" fill="#64748b">位置E最大</text>
          <text x="125" y="166" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0284c7">最下点：運動E最大・速さ最大</text>

          <!-- 右側：仕事の原理＆公式 -->
          <rect x="234" y="22" width="206" height="148" rx="8" fill="#fff" stroke="#bae6fd" stroke-width="1.6"/>
          <text x="337" y="42" text-anchor="middle" font-size="10.5" font-weight="900" fill="#0369a1">仕事・仕事率・エネルギー</text>
          <text x="246" y="64" font-size="9.5" font-weight="800" fill="#0f172a">仕事(J) ＝ 力(N) × 距離(m)</text>
          <text x="246" y="84" font-size="9.5" font-weight="800" fill="#059669">仕事率(W) ＝ 仕事(J) ÷ 時間(秒)</text>
          <text x="246" y="106" font-size="9" font-weight="700" fill="#b45309">・動滑車：力 1/2 × 距離 2倍 ＝ 仕事同じ</text>
          <text x="246" y="126" font-size="9" font-weight="700" fill="#dc2626">・位置E ∝ 質量×高さ</text>
          <text x="246" y="146" font-size="9" font-weight="700" fill="#2563eb">・運動E ∝ 質量×速さの2乗</text>
          <text x="246" y="162" font-size="8" fill="#64748b">※速さ2倍 → 運動エネルギー4倍！</text>
        </svg>`
    },
    che_g1_u1: {
      title: '気体の3つの集め方（水上・上方・下方置換法）',
      caption: '「水に溶けにくいか」「空気より軽いか重いか」の2条件で捕集法が論理的に決まる',
      svg: `
        <svg viewBox="0 0 460 190" class="sv-svg" role="img" aria-label="気体の3つの捕集法イラスト">
          <!-- 水上置換 -->
          <rect x="8" y="8" width="144" height="174" rx="10" fill="#f0f9ff" stroke="#7dd3fc"/>
          <text x="80" y="26" text-anchor="middle" font-size="10" font-weight="900" fill="#0369a1">① 水上置換法</text>
          <rect x="22" y="102" width="116" height="44" rx="4" fill="#bae6fd" stroke="#0284c7"/>
          <rect x="58" y="52" width="44" height="30" fill="#ffffff"/>
          <rect x="58" y="82" width="44" height="40" fill="#7dd3fc" fill-opacity="0.55"/>
          <path d="M 58 122 L 58 52 L 102 52 L 102 122" fill="none" stroke="#0284c7" stroke-width="2"/>
          <path d="M 20 96 L 44 128 L 74 128 L 74 114" fill="none" stroke="#475569" stroke-width="2.2"/>
          <circle cx="76" cy="108" r="3.5" fill="#ffffff" stroke="#0284c7" class="sv-bubble-up"/>
          <circle cx="86" cy="96" r="3" fill="#ffffff" stroke="#0284c7" class="sv-bubble-up"/>
          <text x="80" y="162" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0f172a">水に溶けにくい</text>
          <text x="80" y="174" text-anchor="middle" font-size="8" fill="#0369a1">O₂・H₂・CO₂（純度◎）</text>
          <!-- 上方置換（底が開いた逆さ集気びん） -->
          <rect x="158" y="8" width="144" height="174" rx="10" fill="#ecfdf5" stroke="#6ee7b7"/>
          <text x="230" y="26" text-anchor="middle" font-size="10" font-weight="900" fill="#047857">② 上方置換法</text>
          <rect x="208" y="46" width="44" height="70" fill="#d1fae5"/>
          <path d="M 208 116 L 208 46 L 252 46 L 252 116" fill="none" stroke="#059669" stroke-width="2"/>
          <path d="M 184 136 L 230 136 L 230 78" fill="none" stroke="#059669" stroke-width="2.4" class="sv-dash"/>
          <polygon points="230,70 225,79 235,79" fill="#059669"/>
          <text x="230" y="162" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0f172a">水に溶け・空気より軽</text>
          <text x="230" y="174" text-anchor="middle" font-size="8" fill="#047857">アンモニア (NH₃)</text>
          <!-- 下方置換（上が開いた正立集気びん） -->
          <rect x="308" y="8" width="144" height="174" rx="10" fill="#fffbeb" stroke="#fcd34d"/>
          <text x="380" y="26" text-anchor="middle" font-size="10" font-weight="900" fill="#b45309">③ 下方置換法</text>
          <rect x="358" y="64" width="44" height="72" fill="#fef3c7"/>
          <path d="M 358 64 L 358 136 L 402 136 L 402 64" fill="none" stroke="#d97706" stroke-width="2"/>
          <path d="M 334 46 L 380 46 L 380 112" fill="none" stroke="#d97706" stroke-width="2.4" class="sv-dash"/>
          <polygon points="380,120 375,111 385,111" fill="#d97706"/>
          <text x="380" y="162" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0f172a">水に溶け・空気より重</text>
          <text x="380" y="174" text-anchor="middle" font-size="8" fill="#b45309">塩化水素(HCl)・塩素(Cl₂)</text>
        </svg>`
    },
    che_g1_u2: {
      title: '溶解度曲線（再結晶）と 状態変化の粒子モデル',
      caption: '固体→液体→気体で粒子数は不変（質量一定）、粒子の間隔が広がり体積が増える（水のみ氷が例外）',
      svg: `
        <svg viewBox="0 0 460 190" class="sv-svg" role="img" aria-label="溶解度曲線と状態変化粒子モデル">
          <rect x="8" y="8" width="214" height="174" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
          <text x="115" y="26" text-anchor="middle" font-size="10" font-weight="900" fill="#0891b2">溶解度曲線（水100gあたり）</text>
          <line x1="36" y1="150" x2="204" y2="150" stroke="#334155" stroke-width="1.6"/>
          <line x1="36" y1="150" x2="36" y2="38" stroke="#334155" stroke-width="1.6"/>
          <!-- 硝酸カリウム -->
          <path d="M 42 138 Q 115 118 188 46" fill="none" stroke="#ef4444" stroke-width="2.6"/>
          <text x="148" y="54" font-size="8.5" font-weight="800" fill="#dc2626">硝酸カリウム</text>
          <!-- 食塩 -->
          <line x1="42" y1="116" x2="194" y2="112" stroke="#2563eb" stroke-width="2.4"/>
          <text x="142" y="106" font-size="8.5" font-weight="800" fill="#1d4ed8">食塩(ほぼ一定)</text>
          <text x="120" y="168" text-anchor="middle" font-size="8.5" fill="#475569">温度(℃) → 冷やすと差が再結晶</text>

          <rect x="232" y="8" width="220" height="174" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
          <text x="342" y="26" text-anchor="middle" font-size="10" font-weight="900" fill="#0f172a">状態変化（粒子モデル）</text>
          <!-- 固体（6粒子が規則正しく並ぶ） -->
          <rect x="242" y="42" width="60" height="60" rx="6" fill="#dbeafe" stroke="#2563eb"/>
          <circle cx="258" cy="66" r="4.8" fill="#2563eb"/><circle cx="272" cy="66" r="4.8" fill="#2563eb"/><circle cx="286" cy="66" r="4.8" fill="#2563eb"/>
          <circle cx="258" cy="80" r="4.8" fill="#2563eb"/><circle cx="272" cy="80" r="4.8" fill="#2563eb"/><circle cx="286" cy="80" r="4.8" fill="#2563eb"/>
          <text x="272" y="116" text-anchor="middle" font-size="9" font-weight="800" fill="#1d4ed8">固体(6個)</text>
          <!-- 液体（同じ6粒子が少し動く） -->
          <rect x="312" y="42" width="60" height="60" rx="6" fill="#cffafe" stroke="#0891b2"/>
          <circle cx="326" cy="64" r="4.8" fill="#0891b2" class="sv-bob"/><circle cx="344" cy="58" r="4.8" fill="#0891b2" class="sv-bob"/><circle cx="358" cy="68" r="4.8" fill="#0891b2" class="sv-bob"/>
          <circle cx="328" cy="84" r="4.8" fill="#0891b2" class="sv-bob"/><circle cx="346" cy="80" r="4.8" fill="#0891b2" class="sv-bob"/><circle cx="360" cy="88" r="4.8" fill="#0891b2" class="sv-bob"/>
          <text x="342" y="116" text-anchor="middle" font-size="9" font-weight="800" fill="#0891b2">液体(6個)</text>
          <!-- 気体（同じ6粒子が広く飛び回る） -->
          <rect x="382" y="42" width="60" height="60" rx="6" fill="#fef3c7" stroke="#d97706"/>
          <circle cx="392" cy="52" r="4.5" fill="#d97706" class="sv-rise"/><circle cx="414" cy="50" r="4.5" fill="#d97706" class="sv-bob"/>
          <circle cx="432" cy="60" r="4.5" fill="#d97706" class="sv-rise"/><circle cx="396" cy="84" r="4.5" fill="#d97706" class="sv-bob"/>
          <circle cx="414" cy="74" r="4.5" fill="#d97706" class="sv-rise"/><circle cx="430" cy="90" r="4.5" fill="#d97706" class="sv-rise"/>
          <text x="412" y="116" text-anchor="middle" font-size="9" font-weight="800" fill="#b45309">気体(6個)</text>
          <text x="342" y="142" text-anchor="middle" font-size="9" font-weight="800" fill="#0f172a">質量は一定 ／ 体積は変化</text>
          <text x="342" y="160" text-anchor="middle" font-size="8.5" fill="#475569">蒸留：沸点の差（エタノール78℃＜水100℃）</text>
        </svg>`
    },
    che_g2_u1: {
      title: '水の電気分解 分子モデル（2H₂O → 2H₂ ＋ O₂）',
      caption: '化学変化では原子の種類と数が変わらない。陰極に水素：陽極に酸素＝体積比 2：1 で発生',
      svg: `
        <svg viewBox="0 0 460 190" class="sv-svg" role="img" aria-label="水の電気分解と分子組み替えアニメーション">
          <rect x="8" y="8" width="444" height="174" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
          <text x="230" y="28" text-anchor="middle" font-size="11" font-weight="900" fill="#0891b2">原子の組み替え：2H₂O → 2H₂ ＋ O₂</text>
          <!-- 左：2H2O -->
          <g class="sv-bob">
            <circle cx="78" cy="78" r="14" fill="#ef4444"/><text x="78" y="82" text-anchor="middle" font-size="10" font-weight="900" fill="#fff">O</text>
            <circle cx="58" cy="66" r="8" fill="#38bdf8"/><text x="58" y="69" text-anchor="middle" font-size="8" font-weight="900" fill="#fff">H</text>
            <circle cx="98" cy="66" r="8" fill="#38bdf8"/><text x="98" y="69" text-anchor="middle" font-size="8" font-weight="900" fill="#fff">H</text>
          </g>
          <g class="sv-bob">
            <circle cx="78" cy="126" r="14" fill="#ef4444"/><text x="78" y="130" text-anchor="middle" font-size="10" font-weight="900" fill="#fff">O</text>
            <circle cx="58" cy="114" r="8" fill="#38bdf8"/><text x="58" y="117" text-anchor="middle" font-size="8" font-weight="900" fill="#fff">H</text>
            <circle cx="98" cy="114" r="8" fill="#38bdf8"/><text x="98" y="117" text-anchor="middle" font-size="8" font-weight="900" fill="#fff">H</text>
          </g>
          <text x="78" y="160" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0f172a">水分子 2個 (H:4, O:2)</text>
          <!-- 矢印 -->
          <line x1="138" y1="100" x2="196" y2="100" stroke="#0284c7" stroke-width="4" class="sv-dash"/>
          <polygon points="202,100 192,94 192,106" fill="#0284c7"/>
          <text x="168" y="90" text-anchor="middle" font-size="9" font-weight="800" fill="#0284c7">電気分解</text>
          <!-- 右：2H2 + O2 -->
          <g class="sv-rise">
            <circle cx="242" cy="76" r="9" fill="#38bdf8"/><circle cx="258" cy="76" r="9" fill="#38bdf8"/>
            <text x="250" y="79" text-anchor="middle" font-size="8" font-weight="900" fill="#fff">H₂</text>
            <circle cx="242" cy="118" r="9" fill="#38bdf8"/><circle cx="258" cy="118" r="9" fill="#38bdf8"/>
            <text x="250" y="121" text-anchor="middle" font-size="8" font-weight="900" fill="#fff">H₂</text>
          </g>
          <text x="250" y="152" text-anchor="middle" font-size="9.5" font-weight="900" fill="#0284c7">陰極：水素 (2)</text>
          <text x="314" y="104" text-anchor="middle" font-size="16" font-weight="900" fill="#64748b">＋</text>
          <g class="sv-rise">
            <circle cx="368" cy="96" r="14" fill="#ef4444"/><circle cx="394" cy="96" r="14" fill="#ef4444"/>
            <text x="381" y="100" text-anchor="middle" font-size="10" font-weight="900" fill="#fff">O₂</text>
          </g>
          <text x="381" y="152" text-anchor="middle" font-size="9.5" font-weight="900" fill="#dc2626">陽極：酸素 (1)</text>
          <text x="230" y="174" text-anchor="middle" font-size="8.5" fill="#475569">左右で H原子4個・O原子2個が完全一致（質量保存の根拠）</text>
        </svg>`
    },
    che_g2_u2: {
      title: '定比例の法則（Cu 4:1:5 ／ Mg 3:2:5）と 酸化・還元同時進行',
      caption: '酸化銅から酸素を奪う「還元」と、炭素が酸素を受け取る「酸化」は必ず同時に起こる',
      svg: `
        <svg viewBox="0 0 460 190" class="sv-svg" role="img" aria-label="酸化と還元の同時進行と質量比図解">
          <rect x="8" y="8" width="444" height="174" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
          <text x="230" y="28" text-anchor="middle" font-size="10.5" font-weight="900" fill="#b45309">酸化と還元の酸素リレー（2CuO ＋ C → 2Cu ＋ CO₂）</text>
          <rect x="28" y="44" width="112" height="36" rx="8" fill="#1e293b"/>
          <text x="84" y="66" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">酸化銅 (2CuO)</text>
          <rect x="28" y="108" width="112" height="36" rx="8" fill="#475569"/>
          <text x="84" y="130" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">炭素 (C)</text>
          <!-- 酸素移動矢印 -->
          <path d="M 146 62 L 226 62" stroke="#0284c7" stroke-width="3" class="sv-dash"/>
          <polygon points="232,62 222,56 222,68" fill="#0284c7"/>
          <text x="186" y="54" text-anchor="middle" font-size="9" font-weight="900" fill="#0284c7">還元（Oを失う）</text>
          <path d="M 146 126 L 226 126" stroke="#dc2626" stroke-width="3" class="sv-dash"/>
          <polygon points="232,126 222,120 222,132" fill="#dc2626"/>
          <text x="186" y="118" text-anchor="middle" font-size="9" font-weight="900" fill="#dc2626">酸化（Oを得る）</text>
          <rect x="236" y="44" width="90" height="36" rx="8" fill="#ea580c"/>
          <text x="281" y="66" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">銅 (2Cu)</text>
          <rect x="236" y="108" width="90" height="36" rx="8" fill="#0891b2"/>
          <text x="281" y="130" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">CO₂ ↑</text>
          <!-- 黄金比ボックス -->
          <rect x="338" y="42" width="106" height="106" rx="8" fill="#fff" stroke="#f59e0b" stroke-width="1.8"/>
          <text x="391" y="60" text-anchor="middle" font-size="9.5" font-weight="900" fill="#b45309">入試必須の質量比</text>
          <text x="391" y="84" text-anchor="middle" font-size="10" font-weight="900" fill="#ea580c">Cu : O : CuO</text>
          <text x="391" y="99" text-anchor="middle" font-size="11" font-weight="900" fill="#0f172a">4 : 1 : 5</text>
          <text x="391" y="122" text-anchor="middle" font-size="10" font-weight="900" fill="#2563eb">Mg : O : MgO</text>
          <text x="391" y="137" text-anchor="middle" font-size="11" font-weight="900" fill="#0f172a">3 : 2 : 5</text>
          <text x="230" y="170" text-anchor="middle" font-size="8.5" fill="#475569">実験注意：火を消す前に石灰水から管を抜く＆ピンチコックで再酸化防止</text>
        </svg>`
    },
    che_g3_u1: {
      title: 'ダニエル電池：電子とイオンの移動アニメーション',
      caption: 'イオン化傾向 Zn＞Cu により、亜鉛板(負極)から電子が導線を通って銅板(正極)へ流れる',
      svg: `
        <svg viewBox="0 0 460 190" class="sv-svg" role="img" aria-label="ダニエル電池の電子とイオン移動アニメーション">
          <rect x="8" y="8" width="444" height="174" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
          <!-- 外部導線と電子の流れ -->
          <polyline points="104,68 104,28 356,28 356,68" fill="none" stroke="#334155" stroke-width="2.5"/>
          <polyline points="104,68 104,28 356,28 356,68" fill="none" stroke="#f59e0b" stroke-width="3" class="sv-dash"/>
          <rect x="176" y="16" width="108" height="22" rx="11" fill="#fef3c7" stroke="#d97706"/>
          <text x="230" y="31" text-anchor="middle" font-size="9.5" font-weight="900" fill="#92400e">電子 e⁻ の流れ →</text>
          <!-- 水槽とセロハン仕切り -->
          <rect x="44" y="64" width="372" height="106" rx="6" fill="#fff" stroke="#64748b" stroke-width="2"/>
          <rect x="46" y="82" width="182" height="86" fill="#f1f5f9"/>
          <rect x="232" y="82" width="182" height="86" fill="#dbeafe"/>
          <line x1="230" y1="64" x2="230" y2="170" stroke="#059669" stroke-width="3" stroke-dasharray="5 3"/>
          <text x="230" y="77" text-anchor="middle" font-size="8.5" font-weight="800" fill="#047857">セロハン膜</text>
          <!-- 亜鉛板（負極） -->
          <rect x="92" y="68" width="24" height="78" rx="3" fill="#94a3b8" stroke="#334155" stroke-width="1.8"/>
          <text x="104" y="108" text-anchor="middle" font-size="10" font-weight="900" fill="#fff">Zn</text>
          <text x="72" y="60" font-size="9.5" font-weight="900" fill="#1d4ed8">負極(−)</text>
          <text x="148" y="114" font-size="9" font-weight="800" fill="#334155">Zn → Zn²⁺＋2e⁻</text>
          <text x="148" y="130" font-size="8.5" fill="#64748b">（溶けて軽くなる）</text>
          <text x="136" y="160" text-anchor="middle" font-size="8.5" font-weight="700" fill="#475569">硫酸亜鉛水溶液</text>
          <!-- 銅板（正極） -->
          <rect x="344" y="68" width="24" height="78" rx="3" fill="#ea580c" stroke="#9a3412" stroke-width="1.8"/>
          <text x="356" y="108" text-anchor="middle" font-size="10" font-weight="900" fill="#fff">Cu</text>
          <text x="358" y="60" font-size="9.5" font-weight="900" fill="#dc2626">正極(＋)</text>
          <text x="288" y="114" text-anchor="middle" font-size="9" font-weight="800" fill="#9a3412">Cu²⁺＋2e⁻ → Cu</text>
          <text x="288" y="130" text-anchor="middle" font-size="8.5" fill="#0369a1">（銅が析出して増量）</text>
          <text x="322" y="160" text-anchor="middle" font-size="8.5" font-weight="700" fill="#1d4ed8">硫酸銅水溶液(青)</text>
        </svg>`
    },
    che_g3_u2: {
      title: '中和反応（H⁺＋OH⁻→H₂O）と 4つのイオン数変化グラフ',
      caption: '塩酸にNaOHを加えると、Cl⁻は一定、Na⁺は増え続け、H⁺は中和点で0、OH⁻は中和点後から増加',
      svg: `
        <svg viewBox="0 0 460 190" class="sv-svg" role="img" aria-label="中和のイオン数変化4本グラフ">
          <rect x="8" y="8" width="268" height="174" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
          <text x="142" y="25" text-anchor="middle" font-size="10" font-weight="900" fill="#0f172a">HClにNaOHを加えたイオン数グラフ</text>
          <line x1="36" y1="154" x2="256" y2="154" stroke="#334155" stroke-width="1.6"/>
          <line x1="36" y1="154" x2="36" y2="36" stroke="#334155" stroke-width="1.6"/>
          <!-- 中和点ライン -->
          <line x1="146" y1="38" x2="146" y2="154" stroke="#94a3b8" stroke-dasharray="4 3"/>
          <text x="146" y="168" text-anchor="middle" font-size="8.5" font-weight="900" fill="#059669">中和点(中性)</text>
          <!-- Cl- 一定 -->
          <line x1="36" y1="96" x2="248" y2="96" stroke="#059669" stroke-width="2.5"/>
          <text x="246" y="89" text-anchor="end" font-size="8.8" font-weight="900" fill="#059669">Cl⁻(一定)</text>
          <!-- Na+ 増え続ける -->
          <line x1="36" y1="154" x2="248" y2="42" stroke="#2563eb" stroke-width="2.5"/>
          <text x="224" y="46" text-anchor="end" font-size="8.8" font-weight="900" fill="#2563eb">Na⁺(増加)</text>
          <!-- H+ 減って0 -->
          <polyline points="36,96 146,154 248,154" fill="none" stroke="#dc2626" stroke-width="2.5"/>
          <text x="64" y="122" font-size="8.8" font-weight="900" fill="#dc2626">H⁺(減少)</text>
          <!-- OH- 中和点後増加 -->
          <polyline points="36,154 146,154 248,100" fill="none" stroke="#d97706" stroke-width="2.5"/>
          <text x="246" y="132" text-anchor="end" font-size="8.8" font-weight="900" fill="#b45309">OH⁻(後増)</text>

          <rect x="284" y="8" width="168" height="174" rx="10" fill="#ffffff" stroke="#cbd5e1"/>
          <text x="368" y="28" text-anchor="middle" font-size="10" font-weight="900" fill="#0891b2">中和の本質</text>
          <rect x="296" y="40" width="144" height="32" rx="8" fill="#e0f2fe" stroke="#0284c7"/>
          <text x="368" y="60" text-anchor="middle" font-size="11" font-weight="900" fill="#0369a1">H⁺ ＋ OH⁻ → H₂O</text>
          <text x="296" y="92" font-size="9" font-weight="800" fill="#0f172a">・BTB：酸黄／中緑／ア青</text>
          <text x="296" y="112" font-size="9" font-weight="800" fill="#0f172a">・フェノール：アのみ赤</text>
          <text x="296" y="132" font-size="9" font-weight="800" fill="#dc2626">・H₂SO₄＋Ba(OH)₂</text>
          <text x="296" y="148" font-size="8.5" fill="#475569">→ BaSO₄白沈殿＋H₂O</text>
          <text x="296" y="164" font-size="8.5" font-weight="800" fill="#0369a1">→ 中和点で電流ほぼ0！</text>
        </svg>`
    },
    bio_g1_u1: {
      title: '双子葉類 vs 単子葉類 の 葉脈・根・茎の維管束比較',
      caption: '双子葉類は「網状脈・主根と側根・輪状の維管束」、単子葉類は「平行脈・ひげ根・散在する維管束」',
      svg: `
        <svg viewBox="0 0 460 190" class="sv-svg" role="img" aria-label="双子葉類と単子葉類の維管束比較イラスト">
          <!-- 双子葉類 -->
          <rect x="8" y="8" width="218" height="174" rx="10" fill="#ecfdf5" stroke="#6ee7b7"/>
          <text x="117" y="27" text-anchor="middle" font-size="11" font-weight="900" fill="#047857">双子葉類（アブラナ・アサガオ）</text>
          <!-- 茎の断面（輪状） -->
          <circle cx="72" cy="90" r="38" fill="#d1fae5" stroke="#059669" stroke-width="2"/>
          <circle cx="72" cy="64" r="6" fill="#0284c7"/><circle cx="94" cy="76" r="6" fill="#0284c7"/>
          <circle cx="94" cy="104" r="6" fill="#0284c7"/><circle cx="72" cy="116" r="6" fill="#0284c7"/>
          <circle cx="50" cy="104" r="6" fill="#0284c7"/><circle cx="50" cy="76" r="6" fill="#0284c7"/>
          <text x="72" y="144" text-anchor="middle" font-size="9" font-weight="800" fill="#065f46">維管束が輪状に並ぶ</text>
          <text x="72" y="158" text-anchor="middle" font-size="8" fill="#0369a1">（内側：道管／外側：師管）</text>
          <text x="166" y="72" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0f172a">・子葉 2枚</text>
          <text x="166" y="94" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0f172a">・網状脈</text>
          <text x="166" y="116" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0f172a">・主根と側根</text>

          <!-- 単子葉類 -->
          <rect x="234" y="8" width="218" height="174" rx="10" fill="#f0f9ff" stroke="#7dd3fc"/>
          <text x="343" y="27" text-anchor="middle" font-size="11" font-weight="900" fill="#0369a1">単子葉類（イネ・トウモロコシ）</text>
          <circle cx="298" cy="90" r="38" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
          <circle cx="282" cy="72" r="5" fill="#0284c7"/><circle cx="310" cy="68" r="5" fill="#0284c7"/>
          <circle cx="296" cy="90" r="5" fill="#0284c7"/><circle cx="318" cy="96" r="5" fill="#0284c7"/>
          <circle cx="278" cy="104" r="5" fill="#0284c7"/><circle cx="300" cy="114" r="5" fill="#0284c7"/>
          <text x="298" y="144" text-anchor="middle" font-size="9" font-weight="800" fill="#0369a1">維管束が散らばる</text>
          <text x="298" y="158" text-anchor="middle" font-size="8" fill="#475569">※シダは維管束あり・コケなし</text>
          <text x="392" y="72" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0f172a">・子葉 1枚</text>
          <text x="392" y="94" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0f172a">・平行脈</text>
          <text x="392" y="116" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0f172a">・ひげ根</text>
        </svg>`
    },
    bio_g1_u2: {
      title: '脊椎動物5綱の陸上進出・進化マップ',
      caption: '水中(えら・殻なし卵・変温)から陸上(肺・殻あり卵・恒温)へ。相同器官と始祖鳥が進化の証拠',
      svg: `
        <svg viewBox="0 0 460 190" class="sv-svg" role="img" aria-label="脊椎動物5綱の進化チャート">
          <rect x="8" y="8" width="444" height="174" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
          <text x="230" y="26" text-anchor="middle" font-size="10.5" font-weight="900" fill="#059669">水中から陸上へ！脊椎動物5綱の進化ストーリー</text>
          <!-- 5つのボックス -->
          <rect x="18" y="42" width="76" height="90" rx="8" fill="#dbeafe" stroke="#2563eb"/>
          <text x="56" y="60" text-anchor="middle" font-size="10" font-weight="900" fill="#1d4ed8">魚類</text>
          <text x="56" y="78" text-anchor="middle" font-size="8" fill="#0f172a">えら呼吸</text>
          <text x="56" y="94" text-anchor="middle" font-size="8" fill="#0f172a">水中・殻なし</text>
          <text x="56" y="110" text-anchor="middle" font-size="8" font-weight="800" fill="#1d4ed8">変温</text>

          <rect x="106" y="42" width="76" height="90" rx="8" fill="#cffafe" stroke="#0891b2"/>
          <text x="144" y="60" text-anchor="middle" font-size="10" font-weight="900" fill="#0e7490">両生類</text>
          <text x="144" y="78" text-anchor="middle" font-size="8" fill="#0f172a">子えら→親肺</text>
          <text x="144" y="94" text-anchor="middle" font-size="8" fill="#0f172a">水中・殻なし</text>
          <text x="144" y="110" text-anchor="middle" font-size="8" font-weight="800" fill="#0e7490">変温</text>

          <rect x="194" y="42" width="76" height="90" rx="8" fill="#dcfce7" stroke="#059669"/>
          <text x="232" y="60" text-anchor="middle" font-size="10" font-weight="900" fill="#047857">爬虫類</text>
          <text x="232" y="78" text-anchor="middle" font-size="8" fill="#0f172a">一生肺呼吸</text>
          <text x="232" y="94" text-anchor="middle" font-size="8" fill="#0f172a">陸上・殻あり</text>
          <text x="232" y="110" text-anchor="middle" font-size="8" font-weight="800" fill="#047857">変温</text>

          <rect x="282" y="42" width="76" height="90" rx="8" fill="#fef3c7" stroke="#d97706"/>
          <text x="320" y="60" text-anchor="middle" font-size="10" font-weight="900" fill="#b45309">鳥類</text>
          <text x="320" y="78" text-anchor="middle" font-size="8" fill="#0f172a">肺・羽毛</text>
          <text x="320" y="94" text-anchor="middle" font-size="8" fill="#0f172a">陸上・殻あり</text>
          <text x="320" y="110" text-anchor="middle" font-size="8" font-weight="900" fill="#dc2626">恒温</text>

          <rect x="370" y="42" width="74" height="90" rx="8" fill="#fee2e2" stroke="#dc2626"/>
          <text x="407" y="60" text-anchor="middle" font-size="10" font-weight="900" fill="#b91c1c">哺乳類</text>
          <text x="407" y="78" text-anchor="middle" font-size="8" fill="#0f172a">肺・体毛</text>
          <text x="407" y="94" text-anchor="middle" font-size="8" fill="#0f172a">胎生・乳</text>
          <text x="407" y="110" text-anchor="middle" font-size="8" font-weight="900" fill="#dc2626">恒温</text>

          <text x="230" y="156" text-anchor="middle" font-size="9" font-weight="800" fill="#0f172a">相同器官（ヒトの腕・クジラのひれ・コウモリの翼）＝ 共通祖先から進化した証拠</text>
          <text x="230" y="172" text-anchor="middle" font-size="8.5" fill="#475569">始祖鳥＝爬虫類（歯・尾骨・爪）＋鳥類（羽毛・翼）の中間化石</text>
        </svg>`
    },
    bio_g2_u1: {
      title: '光合成（昼）と呼吸（24時間）＆ 蒸散のしくみ',
      caption: '呼吸は昼も夜も常に実施。昼は光合成＞呼吸のため見かけ上CO₂を吸収しO₂を放出する',
      svg: `
        <svg viewBox="0 0 460 190" class="sv-svg" role="img" aria-label="光合成と呼吸の物質収支アニメーション">
          <rect x="8" y="8" width="444" height="174" rx="10" fill="#f0fdf4" stroke="#86efac"/>
          <text x="230" y="27" text-anchor="middle" font-size="11" font-weight="900" fill="#15803d">葉緑体での光合成 と 24時間の呼吸</text>
          <!-- 太陽 -->
          <circle cx="56" cy="64" r="18" fill="#fbbf24" class="sv-pulse"/>
          <text x="56" y="68" text-anchor="middle" font-size="9" font-weight="900" fill="#78350f">光</text>
          <line x1="78" y1="68" x2="144" y2="86" stroke="#f59e0b" stroke-width="2.6" class="sv-dash"/>
          <!-- 葉緑体 -->
          <ellipse cx="222" cy="96" rx="74" ry="42" fill="#bbf7d0" stroke="#16a34a" stroke-width="2.5"/>
          <text x="222" y="88" text-anchor="middle" font-size="11" font-weight="900" fill="#14532d">葉緑体（光合成）</text>
          <text x="222" y="106" text-anchor="middle" font-size="9" font-weight="700" fill="#166534">水 ＋ CO₂ → デンプン ＋ O₂</text>
          <!-- 左から入る材料 -->
          <text x="80" y="114" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0369a1">水（道管から）</text>
          <text x="80" y="132" text-anchor="middle" font-size="9.5" font-weight="800" fill="#475569">CO₂（気孔から）</text>
          <!-- 右へ出る生成物 -->
          <line x1="298" y1="86" x2="346" y2="74" stroke="#059669" stroke-width="2.5" class="sv-dash"/>
          <line x1="298" y1="106" x2="346" y2="118" stroke="#0284c7" stroke-width="2.5" class="sv-dash"/>
          <text x="398" y="76" text-anchor="middle" font-size="9.5" font-weight="900" fill="#047857">デンプン（師管へ）</text>
          <text x="398" y="122" text-anchor="middle" font-size="9.5" font-weight="900" fill="#0284c7">酸素 O₂（気孔へ）</text>
          <text x="230" y="158" text-anchor="middle" font-size="9" font-weight="800" fill="#dc2626">注意：呼吸は「昼も夜も1日中」実行！暗いときだけCO₂放出が目立つ</text>
          <text x="230" y="173" text-anchor="middle" font-size="8.5" fill="#475569">BTB実験：光あり→青色（CO₂減）／ 暗所→黄色（呼吸でCO₂増）</text>
        </svg>`
    },
    bio_g2_u2: {
      title: 'ヒトの心臓とダブル循環（肺循環・体循環）アニメーション',
      caption: '左心室→大動脈(動脈血)→全身→大静脈(静脈血)→右心房→右心室→肺動脈(静脈血)→肺→肺静脈(動脈血)→左心房',
      svg: `
        <svg viewBox="0 0 460 190" class="sv-svg" role="img" aria-label="ヒトの肺循環と体循環の血流アニメーション">
          <rect x="8" y="8" width="444" height="174" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
          <!-- 肺 -->
          <rect x="176" y="18" width="108" height="28" rx="14" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
          <text x="230" y="36" text-anchor="middle" font-size="10.5" font-weight="900" fill="#0369a1">肺（O₂受取・CO₂放出）</text>
          <!-- 心臓4部屋 -->
          <rect x="178" y="66" width="52" height="26" fill="#bfdbfe" stroke="#1d4ed8"/><text x="204" y="83" text-anchor="middle" font-size="9" font-weight="900" fill="#1e3a8a">右心房</text>
          <rect x="230" y="66" width="52" height="26" fill="#fecaca" stroke="#dc2626"/><text x="256" y="83" text-anchor="middle" font-size="9" font-weight="900" fill="#991b1b">左心房</text>
          <rect x="178" y="92" width="52" height="28" fill="#93c5fd" stroke="#1d4ed8"/><text x="204" y="110" text-anchor="middle" font-size="9" font-weight="900" fill="#1e3a8a">右心室</text>
          <rect x="230" y="92" width="52" height="28" fill="#fca5a5" stroke="#dc2626"/><text x="256" y="110" text-anchor="middle" font-size="9" font-weight="900" fill="#991b1b">左心室</text>
          <!-- 全身 -->
          <rect x="166" y="146" width="128" height="26" rx="13" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
          <text x="230" y="163" text-anchor="middle" font-size="10" font-weight="900" fill="#92400e">全身の細胞（呼吸）</text>
          <!-- 肺動脈（右心室→肺・静脈血：青、x=136で分離） -->
          <path d="M 178 106 L 136 106 L 136 32 L 176 32" fill="none" stroke="#2563eb" stroke-width="2.8" class="sv-dash"/>
          <polygon points="136,52 131,61 141,61" fill="#2563eb"/>
          <text x="98" y="48" text-anchor="middle" font-size="9" font-weight="900" fill="#1d4ed8">肺動脈</text>
          <text x="98" y="60" text-anchor="middle" font-size="8" fill="#1d4ed8">（静脈血！）</text>
          <!-- 肺静脈（肺→左心房・動脈血：赤） -->
          <path d="M 284 32 L 344 32 L 344 78 L 282 78" fill="none" stroke="#dc2626" stroke-width="2.8" class="sv-dash"/>
          <polygon points="344,60 339,51 349,51" fill="#dc2626"/>
          <text x="396" y="52" text-anchor="middle" font-size="9" font-weight="900" fill="#dc2626">肺静脈</text>
          <text x="396" y="64" text-anchor="middle" font-size="8" fill="#dc2626">（動脈血！）</text>
          <!-- 大動脈（左心室→全身・動脈血：赤） -->
          <path d="M 282 106 L 344 106 L 344 159 L 294 159" fill="none" stroke="#dc2626" stroke-width="2.8" class="sv-dash"/>
          <polygon points="344,138 339,129 349,129" fill="#dc2626"/>
          <text x="396" y="136" text-anchor="middle" font-size="9" font-weight="900" fill="#dc2626">大動脈(動脈血)</text>
          <!-- 大静脈（全身→右心房・静脈血：青、x=96で完全分離） -->
          <path d="M 166 159 L 96 159 L 96 78 L 178 78" fill="none" stroke="#0284c7" stroke-width="2.8" class="sv-dash"/>
          <polygon points="96,118 91,127 101,127" fill="#0284c7"/>
          <text x="54" y="136" text-anchor="middle" font-size="8.8" font-weight="900" fill="#0369a1">大静脈</text>
          <text x="54" y="148" text-anchor="middle" font-size="8" fill="#0369a1">(静脈血)</text>
        </svg>`
    },
    bio_g3_u1: {
      title: 'メンデルの分離の法則（Aa × Aa → 3：1 パネット方陣）',
      caption: '減数分裂で対の遺伝子A・aが別々の生殖細胞に入るため、孫は AA：Aa：aa＝1：2：1（表現型 丸3：しわ1）',
      svg: `
        <svg viewBox="0 0 460 190" class="sv-svg" role="img" aria-label="メンデルの遺伝3対1パネット方陣">
          <rect x="8" y="8" width="444" height="174" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
          <text x="128" y="28" text-anchor="middle" font-size="10.5" font-weight="900" fill="#059669">子(Aa)どうしの自家受粉</text>
          <!-- パネット方陣 -->
          <rect x="34" y="42" width="186" height="120" rx="6" fill="#fff" stroke="#059669" stroke-width="1.8"/>
          <line x1="96" y1="42" x2="96" y2="162" stroke="#94a3b8"/>
          <line x1="158" y1="42" x2="158" y2="162" stroke="#94a3b8"/>
          <line x1="34" y1="82" x2="220" y2="82" stroke="#94a3b8"/>
          <line x1="34" y1="122" x2="220" y2="122" stroke="#94a3b8"/>
          <text x="65" y="66" text-anchor="middle" font-size="9" font-weight="800" fill="#64748b">卵＼精</text>
          <text x="127" y="66" text-anchor="middle" font-size="11" font-weight="900" fill="#2563eb">A</text>
          <text x="189" y="66" text-anchor="middle" font-size="11" font-weight="900" fill="#dc2626">a</text>
          <text x="65" y="106" text-anchor="middle" font-size="11" font-weight="900" fill="#2563eb">A</text>
          <text x="65" y="146" text-anchor="middle" font-size="11" font-weight="900" fill="#dc2626">a</text>
          <!-- 結果4マス -->
          <circle cx="114" cy="102" r="9" fill="#fbbf24" stroke="#b45309"/><text x="137" y="106" font-size="10" font-weight="900" fill="#0f172a">AA</text>
          <circle cx="176" cy="102" r="9" fill="#fbbf24" stroke="#b45309"/><text x="199" y="106" font-size="10" font-weight="900" fill="#0f172a">Aa</text>
          <circle cx="114" cy="142" r="9" fill="#fbbf24" stroke="#b45309"/><text x="137" y="146" font-size="10" font-weight="900" fill="#0f172a">Aa</text>
          <polygon points="170,134 182,136 184,148 172,150 166,142" fill="#94a3b8" stroke="#475569"/><text x="199" y="146" font-size="10" font-weight="900" fill="#dc2626">aa</text>

          <!-- 右側：分裂比較 -->
          <rect x="240" y="26" width="200" height="142" rx="8" fill="#fff" stroke="#a7f3d0" stroke-width="1.6"/>
          <text x="340" y="46" text-anchor="middle" font-size="10.5" font-weight="900" fill="#047857">遺伝と細胞分裂の整理</text>
          <text x="252" y="68" font-size="9.5" font-weight="800" fill="#0f172a">・表現型の比 ＝ 丸 3 ： しわ 1</text>
          <text x="252" y="88" font-size="9.5" font-weight="800" fill="#0f172a">・Aa × aa なら ＝ 丸 1 ： しわ 1</text>
          <text x="252" y="112" font-size="9" font-weight="700" fill="#2563eb">・体細胞分裂：染色体数は同じ</text>
          <text x="252" y="132" font-size="9" font-weight="700" fill="#dc2626">・減数分裂：染色体数が半分に</text>
          <text x="252" y="152" font-size="8.5" fill="#475569">※無性生殖＝親とまったく同じ遺伝子</text>
        </svg>`
    },
    bio_g3_u2: {
      title: '生態系ピラミッド と 炭素の循環アニメーション',
      caption: '物質（炭素）は生産者→消費者→分解者→大気CO₂へと循環するが、エネルギーは一方通行で熱として逃げる',
      svg: `
        <svg viewBox="0 0 460 190" class="sv-svg" role="img" aria-label="生態系ピラミッドと炭素循環アニメーション">
          <rect x="8" y="8" width="444" height="174" rx="10" fill="#f0fdf4" stroke="#86efac"/>
          <!-- 左：ピラミッド -->
          <text x="115" y="26" text-anchor="middle" font-size="10" font-weight="900" fill="#15803d">数量のピラミッド</text>
          <polygon points="115,40 88,74 142,74" fill="#fca5a5" stroke="#dc2626"/>
          <text x="115" y="64" text-anchor="middle" font-size="8.5" font-weight="900" fill="#991b1b">肉食動物</text>
          <polygon points="88,76 142,76 164,112 66,112" fill="#fde68a" stroke="#d97706"/>
          <text x="115" y="98" text-anchor="middle" font-size="9" font-weight="900" fill="#92400e">草食動物（一次消費者）</text>
          <polygon points="66,114 164,114 190,154 40,154" fill="#86efac" stroke="#16a34a"/>
          <text x="115" y="138" text-anchor="middle" font-size="9.5" font-weight="900" fill="#14532d">植物（生産者・最多）</text>
          <text x="115" y="172" text-anchor="middle" font-size="8.5" fill="#475569">一時的に増減しても自然につり合いへ戻る</text>

          <!-- 右：炭素循環 -->
          <text x="334" y="26" text-anchor="middle" font-size="10" font-weight="900" fill="#0369a1">炭素の循環（物質は回る）</text>
          <rect x="284" y="38" width="100" height="24" rx="12" fill="#e0f2fe" stroke="#0284c7"/>
          <text x="334" y="54" text-anchor="middle" font-size="9.5" font-weight="900" fill="#0369a1">大気中の CO₂</text>
          <rect x="234" y="102" width="76" height="26" rx="6" fill="#bbf7d0" stroke="#16a34a"/>
          <text x="272" y="119" text-anchor="middle" font-size="9" font-weight="900" fill="#14532d">生産者</text>
          <rect x="358" y="102" width="76" height="26" rx="6" fill="#fef3c7" stroke="#d97706"/>
          <text x="396" y="119" text-anchor="middle" font-size="9" font-weight="900" fill="#92400e">消費者</text>
          <rect x="294" y="148" width="84" height="24" rx="6" fill="#e2e8f0" stroke="#475569"/>
          <text x="336" y="164" text-anchor="middle" font-size="9" font-weight="900" fill="#1e293b">分解者(菌・細菌)</text>
          <path d="M 300 62 L 272 100" stroke="#16a34a" stroke-width="2.2" class="sv-dash"/>
          <path d="M 310 115 L 356 115" stroke="#d97706" stroke-width="2.2" class="sv-dash"/>
          <path d="M 384 128 L 356 148" stroke="#475569" stroke-width="2.2" class="sv-dash"/>
          <path d="M 334 148 L 334 64" stroke="#0284c7" stroke-width="2.2" class="sv-dash"/>
        </svg>`
    },
    ear_g1_u1: {
      title: '地震のP波・S波の伝わり方 と 初期微動継続時間',
      caption: '速いP波(初期微動)と遅いS波(主要動)が同時発生 → 距離が遠いほど時間差（初期微動継続時間）が比例して広がる',
      svg: `
        <svg viewBox="0 0 460 190" class="sv-svg" role="img" aria-label="地震のP波とS波アニメーション">
          <rect x="8" y="8" width="206" height="174" rx="10" fill="#fffbeb" stroke="#fcd34d"/>
          <text x="111" y="26" text-anchor="middle" font-size="10" font-weight="900" fill="#b45309">P波とS波の同心円モデル</text>
          <circle cx="111" cy="102" r="56" fill="none" stroke="#0284c7" stroke-width="2.5" class="sv-pulse"/>
          <circle cx="111" cy="102" r="32" fill="none" stroke="#dc2626" stroke-width="3" class="sv-pulse"/>
          <circle cx="111" cy="102" r="6" fill="#dc2626"/>
          <text x="111" y="106" text-anchor="middle" font-size="7" font-weight="900" fill="#fff">震</text>
          <text x="160" y="64" font-size="9" font-weight="900" fill="#0284c7">P波(速い)</text>
          <text x="136" y="126" font-size="9" font-weight="900" fill="#dc2626">S波(遅い)</text>
          <text x="111" y="172" text-anchor="middle" font-size="8.5" fill="#475569">初期微動継続時間 ∝ 震源からの距離</text>

          <rect x="224" y="8" width="228" height="174" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
          <text x="338" y="26" text-anchor="middle" font-size="10" font-weight="900" fill="#0f172a">走時グラフ（発生時刻の求め方）</text>
          <line x1="252" y1="148" x2="438" y2="148" stroke="#334155" stroke-width="1.6"/>
          <line x1="252" y1="148" x2="252" y2="38" stroke="#334155" stroke-width="1.6"/>
          <text x="246" y="45" text-anchor="end" font-size="8" font-weight="800" fill="#334155">時刻</text>
          <text x="246" y="56" text-anchor="end" font-size="8" font-weight="800" fill="#334155">↑</text>
          <line x1="252" y1="148" x2="424" y2="96" stroke="#0284c7" stroke-width="2.5"/>
          <line x1="252" y1="148" x2="424" y2="48" stroke="#dc2626" stroke-width="2.5"/>
          <text x="412" y="114" font-size="9" font-weight="900" fill="#0284c7">P波</text>
          <text x="412" y="44" font-size="9" font-weight="900" fill="#dc2626">S波</text>
          <line x1="364" y1="82" x2="364" y2="114" stroke="#f59e0b" stroke-width="3"/>
          <text x="368" y="102" font-size="8.5" font-weight="900" fill="#b45309">時間差</text>
          <text x="274" y="164" font-size="8.5" font-weight="800" fill="#dc2626">↑ 距離0＝発生時刻</text>
          <text x="418" y="164" font-size="8.5" fill="#475569">震源距離 →</text>
        </svg>`
    },
    ear_g1_u2: {
      title: '河口から沖合への堆積（れき→砂→泥）と 柱状図の標高対比',
      caption: '重い粒（れき）から先に海岸近くに沈み、細かい泥が一番沖へ。柱状図は「標高」をそろえてかぎ層を比べる',
      svg: `
        <svg viewBox="0 0 460 190" class="sv-svg" role="img" aria-label="堆積と柱状図のかぎ層対比">
          <rect x="8" y="8" width="234" height="174" rx="10" fill="#f0f9ff" stroke="#7dd3fc"/>
          <text x="125" y="25" text-anchor="middle" font-size="10" font-weight="900" fill="#0369a1">粒の大きさによる堆積の分かれ方</text>
          <rect x="18" y="64" width="214" height="84" fill="#bae6fd"/>
          <polygon points="18,46 68,46 112,92 232,148 18,148" fill="#d6d3d1" stroke="#78716c"/>
          <ellipse cx="90" cy="96" rx="22" ry="10" fill="#a8a29e"/>
          <ellipse cx="144" cy="118" rx="28" ry="10" fill="#fde68a"/>
          <ellipse cx="198" cy="138" rx="30" ry="10" fill="#94a3b8"/>
          <text x="90" y="99" text-anchor="middle" font-size="9" font-weight="900" fill="#fff">れき(大)</text>
          <text x="144" y="121" text-anchor="middle" font-size="9" font-weight="900" fill="#78350f">砂(中)</text>
          <text x="198" y="141" text-anchor="middle" font-size="9" font-weight="900" fill="#fff">泥(小)</text>
          <text x="125" y="168" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0f172a">下から「れき→砂→泥」＝ しだいに海が深く！</text>

          <rect x="250" y="8" width="202" height="174" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
          <text x="351" y="25" text-anchor="middle" font-size="10" font-weight="900" fill="#b45309">柱状図：標高をそろえて対比</text>
          <!-- A地点 -->
          <rect x="278" y="42" width="38" height="104" fill="#e2e8f0" stroke="#475569"/>
          <rect x="278" y="68" width="38" height="18" fill="#f59e0b" stroke="#b45309"/>
          <text x="297" y="80" text-anchor="middle" font-size="8" font-weight="900" fill="#fff">凝灰岩</text>
          <text x="297" y="160" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0f172a">西(A)</text>
          <!-- B地点 -->
          <rect x="382" y="62" width="38" height="84" fill="#e2e8f0" stroke="#475569"/>
          <rect x="382" y="96" width="38" height="18" fill="#f59e0b" stroke="#b45309"/>
          <text x="401" y="108" text-anchor="middle" font-size="8" font-weight="900" fill="#fff">凝灰岩</text>
          <text x="401" y="160" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0f172a">東(B)</text>
          <!-- かぎ層連結線 -->
          <line x1="316" y1="77" x2="382" y2="105" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="4 2"/>
          <text x="351" y="174" text-anchor="middle" font-size="8.5" font-weight="800" fill="#dc2626">東に向かって低くなっている</text>
        </svg>`
    },
    ear_g2_u1: {
      title: '雲のでき方（断熱膨張）と 飽和水蒸気量・露点グラフ',
      caption: '上昇→気圧低下→膨張→温度低下→露点到達→凝結（水滴）。露点の飽和水蒸気量＝現在の水蒸気量',
      svg: `
        <svg viewBox="0 0 460 190" class="sv-svg" role="img" aria-label="断熱膨張による雲の発生と飽和水蒸気量曲線">
          <!-- 左：雲の発生 -->
          <rect x="8" y="8" width="212" height="174" rx="10" fill="#f0f9ff" stroke="#7dd3fc"/>
          <text x="114" y="25" text-anchor="middle" font-size="10" font-weight="900" fill="#0369a1">上昇気流→断熱膨張→雲</text>
          <g class="sv-rise">
            <ellipse cx="114" cy="144" rx="18" ry="12" fill="#fed7aa" stroke="#ea580c" stroke-width="1.5"/>
            <text x="114" y="147" text-anchor="middle" font-size="8" font-weight="800" fill="#9a3412">高温・小</text>
          </g>
          <line x1="114" y1="126" x2="114" y2="96" stroke="#0284c7" stroke-width="2.5" class="sv-dash"/>
          <ellipse cx="114" cy="72" rx="44" ry="22" fill="#ffffff" stroke="#0284c7" stroke-width="2" class="sv-bob"/>
          <text x="114" y="69" text-anchor="middle" font-size="9.5" font-weight="900" fill="#0369a1">膨張して低温</text>
          <text x="114" y="82" text-anchor="middle" font-size="8.5" font-weight="800" fill="#dc2626">露点到達 → 水滴(雲)</text>
          <text x="114" y="172" text-anchor="middle" font-size="8.5" fill="#475569">上空は気圧が低いので空気が膨らむ</text>

          <!-- 右：飽和水蒸気量曲線 -->
          <rect x="228" y="8" width="224" height="174" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
          <text x="340" y="25" text-anchor="middle" font-size="10" font-weight="900" fill="#0f172a">飽和水蒸気量・露点・水滴量</text>
          <line x1="254" y1="150" x2="438" y2="150" stroke="#334155" stroke-width="1.6"/>
          <line x1="254" y1="150" x2="254" y2="38" stroke="#334155" stroke-width="1.6"/>
          <path d="M 258 140 Q 350 124 426 42" fill="none" stroke="#0284c7" stroke-width="2.8"/>
          <!-- 現在の点と露点 -->
          <circle cx="386" cy="108" r="4.5" fill="#dc2626"/>
          <line x1="386" y1="108" x2="328" y2="108" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="3 2"/>
          <circle cx="328" cy="108" r="4" fill="#059669"/>
          <line x1="328" y1="108" x2="328" y2="150" stroke="#059669" stroke-dasharray="3 2"/>
          <text x="328" y="164" text-anchor="middle" font-size="8.5" font-weight="900" fill="#059669">露点</text>
          <text x="386" y="164" text-anchor="middle" font-size="8.5" font-weight="800" fill="#dc2626">現在気温</text>
          <text x="386" y="98" text-anchor="middle" font-size="8" font-weight="800" fill="#0369a1">湿度＝実量÷飽和×100</text>
        </svg>`
    },
    ear_g2_u2: {
      title: '温帯低気圧の温暖前線・寒冷前線 断面図アニメーション',
      caption: '寒冷前線＝寒気がもぐり込み積乱雲（狭い範囲に激しい雨）、温暖前線＝暖気がはい上がり乱層雲（広いおだやかな雨）',
      svg: `
        <svg viewBox="0 0 460 190" class="sv-svg" role="img" aria-label="寒冷前線と温暖前線の断面構造">
          <rect x="8" y="8" width="444" height="174" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
          <text x="230" y="25" text-anchor="middle" font-size="10.5" font-weight="900" fill="#0f172a">温帯低気圧の前線断面（西 → 東 へ移動）</text>
          <!-- 寒気（左） -->
          <path d="M 16 154 L 146 154 Q 124 114 78 96 L 16 96 Z" fill="#bfdbfe" stroke="#2563eb" stroke-width="2"/>
          <text x="64" y="136" text-anchor="middle" font-size="10" font-weight="900" fill="#1e3a8a">寒気</text>
          <!-- 暖気（中央） -->
          <text x="218" y="136" text-anchor="middle" font-size="10.5" font-weight="900" fill="#dc2626">暖気（一時晴れ）</text>
          <!-- 寒気（右） -->
          <polygon points="286,154 444,154 444,104" fill="#bfdbfe" stroke="#2563eb" stroke-width="2"/>
          <text x="394" y="142" text-anchor="middle" font-size="10" font-weight="900" fill="#1e3a8a">寒気</text>
          <!-- 積乱雲（寒冷前線） -->
          <path d="M 112 96 Q 102 48 134 42 Q 168 42 162 96 Z" fill="#64748b" class="sv-bob"/>
          <text x="136" y="74" text-anchor="middle" font-size="8.5" font-weight="900" fill="#fff">積乱雲</text>
          <line x1="126" y1="100" x2="120" y2="146" stroke="#2563eb" stroke-width="2" class="sv-dash"/>
          <line x1="144" y1="100" x2="138" y2="146" stroke="#2563eb" stroke-width="2" class="sv-dash"/>
          <!-- 乱層雲（温暖前線） -->
          <path d="M 294 110 Q 348 72 426 62 L 426 88 Q 354 96 294 128 Z" fill="#94a3b8" class="sv-bob"/>
          <text x="366" y="84" text-anchor="middle" font-size="8.5" font-weight="900" fill="#fff">乱層雲（横に広い）</text>
          <line x1="330" y1="104" x2="324" y2="146" stroke="#0284c7" stroke-width="1.6" stroke-dasharray="3 3"/>
          <line x1="364" y1="98" x2="358" y2="146" stroke="#0284c7" stroke-width="1.6" stroke-dasharray="3 3"/>
          <!-- 地表ライン -->
          <line x1="16" y1="154" x2="444" y2="154" stroke="#334155" stroke-width="2.5"/>
          <text x="142" y="170" text-anchor="middle" font-size="9" font-weight="900" fill="#1d4ed8">▲寒冷前線（激しい雨・急冷）</text>
          <text x="348" y="170" text-anchor="middle" font-size="9" font-weight="900" fill="#dc2626">●温暖前線（長いおだやかな雨）</text>
        </svg>`
    },
    ear_g3_u1: {
      title: '地軸23.4°の傾きと 太陽の南中高度・北の空の回転',
      caption: '日周運動＝1時間15°（北の空は反時計回り）、年周運動＝1か月30°、南中高度＝90°−緯度±23.4°',
      svg: `
        <svg viewBox="0 0 460 190" class="sv-svg" role="img" aria-label="太陽の南中高度と北の空の日周運動アニメーション">
          <!-- 左：季節別太陽の道 -->
          <rect x="8" y="8" width="244" height="174" rx="10" fill="#fffbeb" stroke="#fcd34d"/>
          <text x="130" y="25" text-anchor="middle" font-size="10" font-weight="900" fill="#b45309">季節による太陽の高度（北緯35°）</text>
          <ellipse cx="130" cy="142" rx="104" ry="20" fill="#e2e8f0" stroke="#64748b"/>
          <text x="34" y="146" font-size="8.5" font-weight="900" fill="#334155">東</text>
          <text x="226" y="146" text-anchor="end" font-size="8.5" font-weight="900" fill="#334155">西</text>
          <text x="130" y="160" text-anchor="middle" font-size="8.5" font-weight="900" fill="#dc2626">南</text>
          <!-- 夏至 -->
          <path d="M 48 134 Q 130 22 212 134" fill="none" stroke="#dc2626" stroke-width="2.5"/>
          <circle cx="130" cy="78" r="7" fill="#dc2626" class="sv-pulse"/>
          <text x="130" y="64" text-anchor="middle" font-size="8.5" font-weight="900" fill="#dc2626">夏至 78.4°</text>
          <!-- 春秋 -->
          <path d="M 38 142 Q 130 62 222 142" fill="none" stroke="#059669" stroke-width="2"/>
          <text x="130" y="102" text-anchor="middle" font-size="8.5" font-weight="800" fill="#047857">春秋 55.0°</text>
          <!-- 冬至 -->
          <path d="M 52 148 Q 130 104 208 148" fill="none" stroke="#2563eb" stroke-width="2"/>
          <text x="130" y="128" text-anchor="middle" font-size="8.5" font-weight="800" fill="#1d4ed8">冬至 31.6°</text>

          <!-- 右：北の空（反時計回り） -->
          <rect x="260" y="8" width="192" height="174" rx="10" fill="#0f172a" stroke="#334155"/>
          <text x="356" y="26" text-anchor="middle" font-size="10" font-weight="900" fill="#fde047">北の空：反時計回り(15°/h)</text>
          <circle cx="356" cy="100" r="46" fill="none" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="4 3"/>
          <circle cx="356" cy="100" r="4.5" fill="#fde047" class="sv-pulse"/>
          <text x="356" y="114" text-anchor="middle" font-size="8" font-weight="800" fill="#fde047">北極星</text>
          <g class="sv-spin-ccw" style="transform-origin:356px 100px;">
            <circle cx="402" cy="100" r="4.5" fill="#38bdf8"/>
            <circle cx="394" cy="84" r="3.5" fill="#bae6fd"/>
          </g>
          <text x="356" y="168" text-anchor="middle" font-size="8.5" fill="#e2e8f0">1か月後の同時刻＝30°西(2時間早)</text>
        </svg>`
    },
    ear_g3_u2: {
      title: '月の満ち欠け位置図 と 金星（内惑星）の軌道',
      caption: '満月は真夜中南中・上弦は夕方南中・下弦は明け方南中。金星は地球に近いほど「大きく細く」見える',
      svg: `
        <svg viewBox="0 0 460 190" class="sv-svg" role="img" aria-label="月の満ち欠けと金星の軌道図">
          <rect x="8" y="8" width="444" height="174" rx="10" fill="#0f172a" stroke="#334155"/>
          <text x="230" y="26" text-anchor="middle" font-size="10.5" font-weight="900" fill="#fde047">太陽光(左から)と 月の満ち欠け・公転（反時計回り）</text>
          <!-- 太陽光矢印 -->
          <line x1="18" y1="74" x2="62" y2="74" stroke="#fbbf24" stroke-width="2.5" class="sv-dash"/>
          <line x1="18" y1="106" x2="62" y2="106" stroke="#fbbf24" stroke-width="2.5" class="sv-dash"/>
          <line x1="18" y1="138" x2="62" y2="138" stroke="#fbbf24" stroke-width="2.5" class="sv-dash"/>
          <text x="38" y="60" text-anchor="middle" font-size="9" font-weight="900" fill="#fbbf24">太陽光 →</text>
          <!-- 地球と月軌道 -->
          <circle cx="176" cy="106" r="56" fill="none" stroke="#475569" stroke-width="1.5" stroke-dasharray="4 3"/>
          <circle cx="176" cy="106" r="16" fill="#38bdf8" stroke="#bae6fd" stroke-width="1.5"/>
          <text x="176" y="110" text-anchor="middle" font-size="9" font-weight="900" fill="#0f172a">地球</text>
          <!-- 新月・上弦・満月・下弦（全位置で太陽側＝左半分が明るく、右半分が暗い） -->
          <circle cx="120" cy="106" r="8" fill="#334155" stroke="#94a3b8"/>
          <path d="M 120 98 A 8 8 0 0 0 120 114 Z" fill="#fde047"/>
          <text x="106" y="109" text-anchor="end" font-size="8.5" font-weight="800" fill="#cbd5e1">新月</text>
          <circle cx="176" cy="162" r="8" fill="#334155" stroke="#94a3b8"/>
          <path d="M 176 154 A 8 8 0 0 0 176 170 Z" fill="#fde047"/>
          <text x="176" y="178" text-anchor="middle" font-size="8.5" font-weight="800" fill="#fde047">上弦(夕方南中)</text>
          <circle cx="232" cy="106" r="8" fill="#334155" stroke="#94a3b8"/>
          <path d="M 232 98 A 8 8 0 0 0 232 114 Z" fill="#fde047"/>
          <text x="245" y="109" font-size="8.5" font-weight="800" fill="#fde047">満月(真夜中)</text>
          <circle cx="176" cy="50" r="8" fill="#334155" stroke="#94a3b8"/>
          <path d="M 176 42 A 8 8 0 0 0 176 58 Z" fill="#fde047"/>
          <text x="176" y="40" text-anchor="middle" font-size="8.5" font-weight="800" fill="#fde047">下弦(明け方南中)</text>

          <!-- 右側：金星まとめ -->
          <rect x="294" y="42" width="146" height="128" rx="8" fill="#1e293b" stroke="#475569"/>
          <text x="367" y="60" text-anchor="middle" font-size="10" font-weight="900" fill="#38bdf8">内惑星「金星」の鉄則</text>
          <text x="304" y="82" font-size="8.5" font-weight="700" fill="#f8fafc">・真夜中には見えない</text>
          <text x="304" y="100" font-size="8.5" font-weight="700" fill="#fde047">・夕方西＝よいの明星</text>
          <text x="304" y="118" font-size="8.5" font-weight="700" fill="#fde047">・明け方東＝明けの明星</text>
          <text x="304" y="138" font-size="8.5" font-weight="800" fill="#fb7185">・近い→大きく・細く</text>
          <text x="304" y="156" font-size="8.5" font-weight="800" fill="#93c5fd">・遠い→小さく・丸く</text>
        </svg>`
    },
    sci_flow_guide: {
      title: '中学理科4分野の原理マップ（定義 → 原理 → 保存則）',
      caption: '物理（力・エネルギー）、化学（粒子・イオン）、生物（構造と循環）、地学（熱・自転公転）が一本の線でつながる',
      svg: `
        <svg viewBox="0 0 460 190" class="sv-svg" role="img" aria-label="中学理科4分野の原理統合マップ">
          <rect x="8" y="8" width="444" height="174" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
          <circle cx="230" cy="95" r="34" fill="#0284c7" class="sv-pulse"/>
          <text x="230" y="92" text-anchor="middle" font-size="10.5" font-weight="900" fill="#fff">定義と理屈</text>
          <text x="230" y="106" text-anchor="middle" font-size="8.5" font-weight="800" fill="#e0f2fe">なぜそうなる?</text>
          <line x1="196" y1="78" x2="148" y2="54" stroke="#2563eb" stroke-width="2.5" class="sv-dash"/>
          <line x1="264" y1="78" x2="312" y2="54" stroke="#0891b2" stroke-width="2.5" class="sv-dash"/>
          <line x1="196" y1="112" x2="148" y2="136" stroke="#059669" stroke-width="2.5" class="sv-dash"/>
          <line x1="264" y1="112" x2="312" y2="136" stroke="#d97706" stroke-width="2.5" class="sv-dash"/>
          <rect x="20" y="24" width="136" height="52" rx="10" fill="#dbeafe" stroke="#2563eb" stroke-width="1.8"/>
          <text x="88" y="45" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1d4ed8">⚡ 物理（単位と保存）</text>
          <text x="88" y="63" text-anchor="middle" font-size="8.5" fill="#1e3a8a">Pa=N/m²・V=IR・エネルギー</text>
          <rect x="304" y="24" width="136" height="52" rx="10" fill="#cffafe" stroke="#0891b2" stroke-width="1.8"/>
          <text x="372" y="45" text-anchor="middle" font-size="10.5" font-weight="900" fill="#0e7490">🧪 化学（粒子と電子）</text>
          <text x="372" y="63" text-anchor="middle" font-size="8.5" fill="#155e75">原子不変・定比例・H⁺+OH⁻</text>
          <rect x="20" y="114" width="136" height="52" rx="10" fill="#dcfce7" stroke="#059669" stroke-width="1.8"/>
          <text x="88" y="135" text-anchor="middle" font-size="10.5" font-weight="900" fill="#047857">🌿 生物（構造と遺伝）</text>
          <text x="88" y="153" text-anchor="middle" font-size="8.5" fill="#065f46">表面積拡大・3:1・物質循環</text>
          <rect x="304" y="114" width="136" height="52" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="1.8"/>
          <text x="372" y="135" text-anchor="middle" font-size="10.5" font-weight="900" fill="#b45309">🌏 地学（熱と位置）</text>
          <text x="372" y="153" text-anchor="middle" font-size="8.5" fill="#78350f">P/S波・断熱膨張・自転公転</text>
        </svg>`
    }
  };

  function inferVizId(unitId, prompt, explain) {
    if (unitId && VIZ_META[unitId]) return unitId;
    const text = `${prompt || ''} ${explain || ''}`;
    if (/レンズ|屈折|反射|焦点|虚像|実像|振幅|振動数|オシロ|音/.test(text)) return 'phy_g1_u1';
    if (/圧力|パスカル|Pa|浮力|水圧|フック|ばね|アルキメデス/.test(text)) return 'phy_g1_u2';
    if (/オーム|直列|並列|抵抗|電流計|電圧計|静電気|陰極線/.test(text)) return 'phy_g2_u1';
    if (/電力|発熱|電力量|磁界|右ねじ|フレミング|電磁誘導|モーター|交流/.test(text)) return 'phy_g2_u2';
    if (/合力|分力|平行四辺形|慣性|作用・反作用|記録タイマー|等速直線/.test(text)) return 'phy_g3_u1';
    if (/仕事|滑車|位置エネルギー|運動エネルギー|力学的エネルギー|振り子|伝導|対流/.test(text)) return 'phy_g3_u2';
    if (/密度|水上置換|上方置換|下方置換|アンモニア|酸素|水素|有機物|金属/.test(text)) return 'che_g1_u1';
    if (/濃度|溶解度|再結晶|蒸留|沸騰石|融点|沸点|状態変化|ろ過/.test(text)) return 'che_g1_u2';
    if (/原子|分子|熱分解|炭酸水素ナトリウム|酸化銀|硫化鉄|電気分解|化学反応式/.test(text)) return 'che_g2_u1';
    if (/酸化|還元|質量保存|定比例|4：1|3：2|発熱反応|吸熱反応/.test(text)) return 'che_g2_u2';
    if (/イオン|電離|電解質|塩化銅|ダニエル|電池|イオン化傾向/.test(text)) return 'che_g3_u1';
    if (/中和|酸性|アルカリ|BTB|フェノール|リトマス|pH|硫酸バリウム|塩/.test(text)) return 'che_g3_u2';
    if (/双子葉|単子葉|被子|裸子|シダ|コケ|維管束|顕微鏡|ルーペ/.test(text)) return 'bio_g1_u1';
    if (/脊椎|魚類|両生類|爬虫類|鳥類|哺乳類|恒温|変温|節足|軟体|相同器官|始祖鳥/.test(text)) return 'bio_g1_u2';
    if (/光合成|葉緑体|気孔|蒸散|道管|師管|根毛|植物細胞/.test(text)) return 'bio_g2_u1';
    if (/消化|アミラーゼ|ペプシン|リパーゼ|胆汁|柔毛|心臓|動脈|静脈|肺胞|肝臓|腎臓|反射|せきずい/.test(text)) return 'bio_g2_u2';
    if (/体細胞分裂|減数分裂|メンデル|分離の法則|顕性|潜性|染色体|DNA|無性生殖|有性生殖/.test(text)) return 'bio_g3_u1';
    if (/生態系|食物連鎖|生産者|消費者|分解者|ピラミッド|炭素|外来種|温暖化/.test(text)) return 'bio_g3_u2';
    if (/マグマ|火成岩|火山岩|深成岩|斑状|等粒状|P波|S波|初期微動|震度|マグニチュード|プレート/.test(text)) return 'ear_g1_u1';
    if (/地層|堆積岩|石灰岩|チャート|凝灰岩|示相|示準|柱状図|断層|しゅう曲|不整合/.test(text)) return 'ear_g1_u2';
    if (/飽和水蒸気量|露点|湿度|乾湿計|雲量|断熱膨張|凝結|霧|霜/.test(text)) return 'ear_g2_u1';
    if (/高気圧|低気圧|等圧線|温暖前線|寒冷前線|停滞前線|偏西風|シベリア|小笠原|海風|陸風|フェーン/.test(text)) return 'ear_g2_u2';
    if (/自転|公転|日周運動|年周運動|南中高度|地軸|北極星|夏至|冬至|透明半球/.test(text)) return 'ear_g3_u1';
    if (/月|新月|満月|上弦|下弦|日食|月食|金星|よいの明星|明けの明星|惑星|黒点|光年|銀河/.test(text)) return 'ear_g3_u2';
    return 'sci_flow_guide';
  }

  function renderUnitStage(unitId) {
    const m = VIZ_META[unitId] || VIZ_META.sci_flow_guide;
    return `
      <div class="sv-stage-card">
        <div class="sv-stage-head">
          <span class="sv-stage-badge">🎬 アニメーション図解イラスト</span>
          <strong class="sv-stage-title">${m.title}</strong>
        </div>
        <div class="sv-canvas-wrap">${m.svg}</div>
        <p class="sv-stage-cap">💡 ${m.caption}</p>
      </div>`;
  }

  function renderExplainCard(unitId, prompt, explain) {
    const vid = inferVizId(unitId, prompt, explain);
    const m = VIZ_META[vid] || VIZ_META.sci_flow_guide;
    return `
      <div class="sv-explain-card">
        <div class="sv-explain-head">
          <span>🖼️ ビジュアル解説：${m.title}</span>
        </div>
        <div class="sv-explain-svg">${m.svg}</div>
        <div class="sv-explain-cap">${m.caption}</div>
      </div>`;
  }

  function renderSlideViz(unitId) {
    const m = VIZ_META[unitId] || VIZ_META.sci_flow_guide;
    return `<div class="vp-viz-wrap">${m.svg}</div>`;
  }


  const MINI_VIZ = {
    /* ===== 物理 (Physics: 9種) ===== */
    phy_reflect: {
      label: '光の反射と屈折',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="光の反射と屈折アニメーション">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#eff6ff" stroke="#bfdbfe"/>
        <rect x="14" y="54" width="152" height="32" rx="3" fill="#dbeafe" stroke="#60a5fa" stroke-dasharray="3 2"/>
        <line x1="90" y1="14" x2="90" y2="86" stroke="#64748b" stroke-width="1.2" stroke-dasharray="3 2"/>
        <text x="94" y="23" font-size="7.5" font-weight="800" fill="#475569">法線</text>
        <line x1="34" y1="20" x2="90" y2="54" stroke="#f59e0b" stroke-width="2.4" class="sv-dash"/>
        <line x1="90" y1="54" x2="146" y2="20" stroke="#10b981" stroke-width="2" class="sv-dash"/>
        <line x1="90" y1="54" x2="112" y2="84" stroke="#dc2626" stroke-width="2.2" class="sv-dash"/>
        <text x="42" y="48" font-size="7.5" font-weight="800" fill="#b45309">入射光</text>
        <text x="142" y="48" text-anchor="end" font-size="7.5" font-weight="800" fill="#047857">反射光</text>
        <text x="122" y="76" font-size="7.5" font-weight="800" fill="#b91c1c">屈折光</text>
        <text x="90" y="100" text-anchor="middle" font-size="8.2" font-weight="800" fill="#1e40af">入射角＝反射角 ／ 境界面で屈折</text>
      </svg>`
    },
    phy_lens: {
      label: '凸レンズの作図',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="凸レンズの2光線作図アニメーション">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#eff6ff" stroke="#bfdbfe"/>
        <line x1="14" y1="55" x2="166" y2="55" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3 2"/>
        <path d="M 90 16 Q 100 55 90 92 Q 80 55 90 16 Z" fill="#bae6fd" stroke="#0284c7" stroke-width="1.8"/>
        <circle cx="59" cy="55" r="2.6" fill="#0284c7"/><text x="59" y="67" text-anchor="middle" font-size="8" font-weight="800" fill="#0284c7">F</text>
        <circle cx="121" cy="55" r="2.6" fill="#0284c7"/><text x="121" y="67" text-anchor="middle" font-size="8" font-weight="800" fill="#0284c7">F</text>
        <line x1="28" y1="55" x2="28" y2="28" stroke="#2563eb" stroke-width="3"/>
        <polyline points="28,28 90,28 152,82" fill="none" stroke="#f59e0b" stroke-width="2" class="sv-dash"/>
        <line x1="28" y1="28" x2="152" y2="82" stroke="#10b981" stroke-width="1.8" class="sv-dash"/>
        <line x1="152" y1="55" x2="152" y2="82" stroke="#dc2626" stroke-width="3" class="sv-pulse"/>
        <text x="90" y="101" text-anchor="middle" font-size="8.2" font-weight="800" fill="#1e40af">平行→焦点・中心直進 → 倒立実像</text>
      </svg>`
    },
    phy_sound: {
      label: '音と波形',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="音波の振幅と振動数アニメーション">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#f0f9ff" stroke="#bae6fd"/>
        <line x1="14" y1="52" x2="166" y2="52" stroke="#94a3b8" stroke-width="1.2"/>
        <path d="M 16 52 Q 32 16 48 52 T 80 52 T 112 52 T 144 52 T 164 52" fill="none" stroke="#0284c7" stroke-width="2.6" class="sv-dash"/>
        <line x1="32" y1="52" x2="32" y2="24" stroke="#dc2626" stroke-width="1.8" class="sv-pulse"/>
        <text x="36" y="34" font-size="8" font-weight="800" fill="#dc2626">振幅(大)</text>
        <text x="122" y="24" font-size="8" font-weight="800" fill="#0369a1">振動数 Hz</text>
        <text x="90" y="98" text-anchor="middle" font-size="8.2" font-weight="800" fill="#0c4a6e">振幅＝大きさ ／ 振動数＝高さ</text>
      </svg>`
    },
    phy_force: {
      label: '力・つり合い・合力',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="力の3要素とつり合い・合成アニメーション">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#eff6ff" stroke="#bfdbfe"/>
        <line x1="14" y1="76" x2="166" y2="76" stroke="#64748b" stroke-width="2"/>
        <rect x="68" y="42" width="44" height="32" rx="5" fill="#fbbf24" stroke="#b45309" stroke-width="2"/>
        <text x="90" y="62" text-anchor="middle" font-size="9.5" font-weight="900" fill="#78350f">物体</text>
        <line x1="68" y1="58" x2="26" y2="58" stroke="#2563eb" stroke-width="2.8" class="sv-dash"/>
        <polygon points="22,58 31,53 31,63" fill="#2563eb"/>
        <line x1="112" y1="58" x2="154" y2="58" stroke="#dc2626" stroke-width="2.8" class="sv-dash"/>
        <polygon points="158,58 149,53 149,63" fill="#dc2626"/>
        <text x="44" y="48" text-anchor="middle" font-size="8" font-weight="800" fill="#1d4ed8">F₁</text>
        <text x="136" y="48" text-anchor="middle" font-size="8" font-weight="800" fill="#dc2626">F₂</text>
        <text x="90" y="98" text-anchor="middle" font-size="8.2" font-weight="800" fill="#1e40af">作用点・向き・大きさ（N）</text>
      </svg>`
    },
    phy_pressure: {
      label: '圧力・水圧・浮力',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="水圧の差と浮力アニメーション">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#f0f9ff" stroke="#7dd3fc"/>
        <rect x="26" y="22" width="128" height="62" rx="4" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.6"/>
        <g class="sv-bob">
          <rect x="66" y="38" width="48" height="26" rx="4" fill="#fbbf24" stroke="#b45309" stroke-width="1.8"/>
          <text x="90" y="55" text-anchor="middle" font-size="9" font-weight="900" fill="#78350f">物体</text>
          <line x1="90" y1="25" x2="90" y2="35" stroke="#0284c7" stroke-width="2"/>
          <polygon points="90,38 86,32 94,32" fill="#0284c7"/>
          <line x1="90" y1="82" x2="90" y2="67" stroke="#dc2626" stroke-width="3.2"/>
          <polygon points="90,63 85,71 95,71" fill="#dc2626"/>
        </g>
        <text x="122" y="78" font-size="7.5" font-weight="800" fill="#b91c1c">下面圧 大</text>
        <text x="90" y="99" text-anchor="middle" font-size="8.2" font-weight="800" fill="#0369a1">浮力＝下面水圧 − 上面水圧</text>
      </svg>`
    },
    phy_motion: {
      label: '斜面と等速直線運動',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="等速直線運動と記録タイマーアニメーション">
        <defs><clipPath id="svMiniTrack"><rect x="14" y="44" width="152" height="36"/></clipPath></defs>
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#ecfdf5" stroke="#6ee7b7"/>
        <line x1="16" y1="78" x2="164" y2="78" stroke="#475569" stroke-width="2"/>
        <!-- 記録テープの等間隔打点 -->
        <rect x="20" y="20" width="140" height="14" rx="2" fill="#fff" stroke="#94a3b8"/>
        <circle cx="34" cy="27" r="2.2" fill="#0f172a"/><circle cx="62" cy="27" r="2.2" fill="#0f172a"/>
        <circle cx="90" cy="27" r="2.2" fill="#0f172a"/><circle cx="118" cy="27" r="2.2" fill="#0f172a"/>
        <circle cx="146" cy="27" r="2.2" fill="#0f172a"/>
        <g clip-path="url(#svMiniTrack)">
          <g class="sv-glide-x">
            <rect x="64" y="56" width="36" height="16" rx="4" fill="#10b981" stroke="#047857" stroke-width="1.6"/>
            <circle cx="72" cy="74" r="4" fill="#1e293b"/><circle cx="92" cy="74" r="4" fill="#1e293b"/>
          </g>
        </g>
        <text x="90" y="99" text-anchor="middle" font-size="8.2" font-weight="800" fill="#047857">等速直線運動・慣性の法則</text>
      </svg>`
    },
    phy_electric: {
      label: '電流・電圧・回路',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="電流・電圧・抵抗アニメーション">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#eff6ff" stroke="#93c5fd"/>
        <rect x="30" y="24" width="120" height="54" rx="6" fill="none" stroke="#334155" stroke-width="2"/>
        <rect x="30" y="24" width="120" height="54" rx="6" fill="none" stroke="#0284c7" stroke-width="2.5" class="sv-dash"/>
        <rect x="68" y="16" width="44" height="16" rx="4" fill="#fef3c7" stroke="#d97706" stroke-width="1.6"/>
        <text x="90" y="27" text-anchor="middle" font-size="8.5" font-weight="900" fill="#92400e">抵抗 R</text>
        <rect x="70" y="70" width="40" height="16" rx="4" fill="#dbeafe" stroke="#2563eb" stroke-width="1.6"/>
        <text x="90" y="81" text-anchor="middle" font-size="8.5" font-weight="900" fill="#1d4ed8">電源 V</text>
        <text x="90" y="100" text-anchor="middle" font-size="8.5" font-weight="900" fill="#1e3a8a">V ＝ I × R ／ P ＝ V × I</text>
      </svg>`
    },
    phy_magnet: {
      label: '磁界と電磁誘導',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="磁界とコイルの電磁誘導アニメーション">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#f0f9ff" stroke="#7dd3fc"/>
        <g class="sv-slide-x">
          <rect x="20" y="40" width="30" height="24" rx="3" fill="#dc2626"/><text x="35" y="56" text-anchor="middle" font-size="10" font-weight="900" fill="#fff">N</text>
          <rect x="50" y="40" width="24" height="24" rx="3" fill="#2563eb"/><text x="62" y="56" text-anchor="middle" font-size="10" font-weight="900" fill="#fff">S</text>
        </g>
        <ellipse cx="116" cy="52" rx="10" ry="22" fill="none" stroke="#d97706" stroke-width="2.5"/>
        <ellipse cx="128" cy="52" rx="10" ry="22" fill="none" stroke="#d97706" stroke-width="2.5"/>
        <ellipse cx="140" cy="52" rx="10" ry="22" fill="none" stroke="#d97706" stroke-width="2.5"/>
        <path d="M 92 52 L 158 52" stroke="#0284c7" stroke-width="2" class="sv-dash"/>
        <text x="90" y="98" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0369a1">磁界の変化 → 誘導電流</text>
      </svg>`
    },
    phy_ohm: {
      label: 'オームの法則グラフ',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="電圧と電流の比例グラフ（オームの法則）">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#eff6ff" stroke="#93c5fd"/>
        <line x1="28" y1="82" x2="156" y2="82" stroke="#334155" stroke-width="1.6"/>
        <line x1="28" y1="82" x2="28" y2="18" stroke="#334155" stroke-width="1.6"/>
        <line x1="28" y1="82" x2="144" y2="24" stroke="#2563eb" stroke-width="2.6" class="sv-dash"/>
        <line x1="28" y1="82" x2="148" y2="54" stroke="#dc2626" stroke-width="2.2"/>
        <text x="140" y="21" text-anchor="end" font-size="7.5" font-weight="900" fill="#1d4ed8">抵抗 小(急)</text>
        <text x="150" y="50" text-anchor="end" font-size="7.5" font-weight="900" fill="#dc2626">抵抗 大(緩)</text>
        <text x="18" y="28" font-size="8" font-weight="900" fill="#334155">I</text>
        <text x="154" y="92" text-anchor="end" font-size="8" font-weight="900" fill="#334155">電圧 V →</text>
        <text x="90" y="101" text-anchor="middle" font-size="8.2" font-weight="800" fill="#1e3a8a">I ∝ V（原点を通る比例直線）</text>
      </svg>`
    },
    phy_pulley: {
      label: '仕事と動滑車',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="動滑車の仕事の原理アニメーション">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#eef2ff" stroke="#c7d2fe"/>
        <line x1="36" y1="14" x2="144" y2="14" stroke="#334155" stroke-width="3"/>
        <line x1="68" y1="14" x2="68" y2="52" stroke="#475569" stroke-width="2"/>
        <line x1="98" y1="52" x2="98" y2="22" stroke="#dc2626" stroke-width="2.2" class="sv-dash"/>
        <polygon points="98,17 94,24 102,24" fill="#dc2626"/>
        <g class="sv-bob">
          <circle cx="83" cy="52" r="15" fill="#e0e7ff" stroke="#4f46e5" stroke-width="2"/>
          <rect x="71" y="69" width="24" height="14" rx="3" fill="#fbbf24" stroke="#b45309"/>
          <text x="83" y="79" text-anchor="middle" font-size="7.5" font-weight="900" fill="#78350f">重り</text>
        </g>
        <text x="136" y="40" text-anchor="middle" font-size="8" font-weight="900" fill="#dc2626">力 1/2</text>
        <text x="136" y="54" text-anchor="middle" font-size="8" font-weight="900" fill="#2563eb">距離 2倍</text>
        <text x="90" y="99" text-anchor="middle" font-size="8.2" font-weight="900" fill="#312e81">仕事の原理：道具でも仕事(J)不変</text>
      </svg>`
    },
    phy_energy: {
      label: '仕事とエネルギー',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="振り子と力学的エネルギー保存アニメーション">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#eef2ff" stroke="#c7d2fe"/>
        <line x1="60" y1="16" x2="120" y2="16" stroke="#475569" stroke-width="3"/>
        <g class="sv-swing" style="transform-origin: 90px 16px;">
          <line x1="90" y1="16" x2="90" y2="68" stroke="#475569" stroke-width="2"/>
          <circle cx="90" cy="72" r="11" fill="#4f46e5" stroke="#312e81" stroke-width="2"/>
        </g>
        <text x="34" y="54" font-size="8" font-weight="800" fill="#dc2626">位置MAX</text>
        <text x="146" y="54" text-anchor="middle" font-size="8" font-weight="800" fill="#dc2626">位置MAX</text>
        <text x="90" y="99" text-anchor="middle" font-size="8.5" font-weight="900" fill="#312e81">位置E ＋ 運動E ＝ 一定</text>
      </svg>`
    },

    /* ===== 化学 (Chemistry: 8種) ===== */
    che_matter: {
      label: '物質の性質と密度',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="密度と浮き沈み・物質の分類アニメーション">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#f5f3ff" stroke="#ddd6fe"/>
        <rect x="20" y="34" width="76" height="48" rx="4" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.6"/>
        <rect x="30" y="28" width="22" height="14" rx="3" fill="#fef08a" stroke="#ca8a04" class="sv-bob"/>
        <text x="41" y="38" text-anchor="middle" font-size="7" font-weight="900" fill="#854d0e">小</text>
        <rect x="64" y="64" width="22" height="14" rx="3" fill="#64748b" stroke="#334155"/>
        <text x="75" y="74" text-anchor="middle" font-size="7" font-weight="900" fill="#fff">大</text>
        <rect x="104" y="24" width="64" height="58" rx="6" fill="#fff" stroke="#c4b5fd"/>
        <text x="136" y="42" text-anchor="middle" font-size="8.5" font-weight="900" fill="#5b21b6">密度</text>
        <text x="136" y="56" text-anchor="middle" font-size="8" font-weight="800" fill="#0f172a">質量(g)</text>
        <line x1="114" y1="60" x2="158" y2="60" stroke="#7c3aed" stroke-width="1.5"/>
        <text x="136" y="72" text-anchor="middle" font-size="8" font-weight="800" fill="#0f172a">体積(cm³)</text>
        <text x="90" y="99" text-anchor="middle" font-size="8.2" font-weight="800" fill="#5b21b6">水(1.0)より小→浮く ／ 大→沈む</text>
      </svg>`
    },
    che_gas: {
      label: '気体の発生と捕集',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="水上置換法による気体の捕集アニメーション">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#f0f9ff" stroke="#7dd3fc"/>
        <rect x="24" y="58" width="132" height="28" rx="4" fill="#bae6fd" stroke="#0284c7"/>
        <rect x="66" y="18" width="48" height="24" fill="#ffffff"/>
        <rect x="66" y="42" width="48" height="32" fill="#7dd3fc" fill-opacity="0.5"/>
        <path d="M 66 74 L 66 18 L 114 18 L 114 74" fill="none" stroke="#0284c7" stroke-width="2"/>
        <path d="M 20 52 L 50 78 L 84 78 L 84 66" fill="none" stroke="#475569" stroke-width="2"/>
        <circle cx="84" cy="60" r="3.5" fill="#fff" stroke="#0284c7" class="sv-bubble-up"/>
        <circle cx="96" cy="50" r="3" fill="#fff" stroke="#0284c7" class="sv-bubble-up"/>
        <text x="90" y="100" text-anchor="middle" font-size="8.2" font-weight="800" fill="#0369a1">水上・上方・下方置換法</text>
      </svg>`
    },
    che_solution: {
      label: '溶解度・水溶液・蒸留',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="溶解度曲線と再結晶アニメーション">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#f5f3ff" stroke="#ddd6fe"/>
        <line x1="26" y1="82" x2="158" y2="82" stroke="#334155" stroke-width="1.6"/>
        <line x1="26" y1="82" x2="26" y2="18" stroke="#334155" stroke-width="1.6"/>
        <path d="M 30 74 Q 90 64 148 22" fill="none" stroke="#dc2626" stroke-width="2.4" class="sv-dash"/>
        <line x1="30" y1="62" x2="150" y2="60" stroke="#2563eb" stroke-width="2"/>
        <text x="108" y="28" font-size="7.8" font-weight="800" fill="#dc2626">硝酸K</text>
        <text x="122" y="55" font-size="7.8" font-weight="800" fill="#1d4ed8">食塩</text>
        <text x="90" y="99" text-anchor="middle" font-size="8.2" font-weight="800" fill="#5b21b6">溶解度曲線・再結晶・蒸留</text>
      </svg>`
    },
    che_state: {
      label: '状態変化の粒子モデル',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="状態変化の粒子モデル（粒子数一定）">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#f5f3ff" stroke="#ddd6fe"/>
        <rect x="14" y="20" width="44" height="56" rx="6" fill="#ede9fe" stroke="#8b5cf6"/>
        <circle cx="28" cy="38" r="4.5" fill="#6d28d9"/><circle cx="42" cy="38" r="4.5" fill="#6d28d9"/>
        <circle cx="28" cy="52" r="4.5" fill="#6d28d9"/><circle cx="42" cy="52" r="4.5" fill="#6d28d9"/>
        <text x="36" y="71" text-anchor="middle" font-size="8" font-weight="800" fill="#4c1d95">固体</text>
        <rect x="68" y="20" width="44" height="56" rx="6" fill="#e0f2fe" stroke="#0284c7"/>
        <g class="sv-bob">
          <circle cx="80" cy="44" r="4.5" fill="#0284c7"/><circle cx="96" cy="40" r="4.5" fill="#0284c7"/>
          <circle cx="84" cy="56" r="4.5" fill="#0284c7"/><circle cx="100" cy="54" r="4.5" fill="#0284c7"/>
        </g>
        <text x="90" y="71" text-anchor="middle" font-size="8" font-weight="800" fill="#0369a1">液体</text>
        <rect x="122" y="20" width="44" height="56" rx="6" fill="#fef3c7" stroke="#d97706"/>
        <g class="sv-rise">
          <circle cx="132" cy="32" r="4" fill="#d97706"/><circle cx="154" cy="44" r="4" fill="#d97706"/>
          <circle cx="136" cy="56" r="4" fill="#d97706"/><circle cx="156" cy="28" r="4" fill="#d97706"/>
        </g>
        <text x="144" y="71" text-anchor="middle" font-size="8" font-weight="800" fill="#92400e">気体</text>
        <text x="90" y="98" text-anchor="middle" font-size="8.2" font-weight="800" fill="#5b21b6">粒子数(質量)は不変・体積が変化</text>
      </svg>`
    },
    che_atom_react: {
      label: '原子・分子と化学変化',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="炭素と酸素の化合（C+O2→CO2）分子モデル">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#faf5ff" stroke="#d8b4fe"/>
        <circle cx="26" cy="48" r="10" fill="#334155" class="sv-pulse"/><text x="26" y="51" text-anchor="middle" font-size="8.5" font-weight="900" fill="#fff">C</text>
        <text x="43" y="52" font-size="11" font-weight="900" fill="#475569">＋</text>
        <g class="sv-bob">
          <circle cx="63" cy="48" r="8" fill="#dc2626"/><text x="63" y="51" text-anchor="middle" font-size="7.5" font-weight="900" fill="#fff">O</text>
          <circle cx="77" cy="48" r="8" fill="#dc2626"/><text x="77" y="51" text-anchor="middle" font-size="7.5" font-weight="900" fill="#fff">O</text>
        </g>
        <line x1="90" y1="48" x2="110" y2="48" stroke="#7c3aed" stroke-width="2.4" class="sv-dash"/>
        <polygon points="114,48 106,43 106,53" fill="#7c3aed"/>
        <circle cx="126" cy="48" r="7.5" fill="#dc2626"/><text x="126" y="51" text-anchor="middle" font-size="7" font-weight="900" fill="#fff">O</text>
        <circle cx="140" cy="48" r="9.5" fill="#334155"/><text x="140" y="51" text-anchor="middle" font-size="8" font-weight="900" fill="#fff">C</text>
        <circle cx="154" cy="48" r="7.5" fill="#dc2626"/><text x="154" y="51" text-anchor="middle" font-size="7" font-weight="900" fill="#fff">O</text>
        <text x="90" y="96" text-anchor="middle" font-size="8.2" font-weight="800" fill="#6b21a8">C＋O₂→CO₂（原子の種類と数保存）</text>
      </svg>`
    },
    che_electrolysis: {
      label: '電気分解',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="電気分解の陰極と陽極アニメーション">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#f0f9ff" stroke="#7dd3fc"/>
        <rect x="34" y="34" width="112" height="48" rx="5" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.6"/>
        <rect x="54" y="24" width="12" height="48" rx="2" fill="#334155"/>
        <text x="60" y="20" text-anchor="middle" font-size="8.5" font-weight="900" fill="#1d4ed8">陰極(−)</text>
        <rect x="114" y="24" width="12" height="48" rx="2" fill="#334155"/>
        <text x="120" y="20" text-anchor="middle" font-size="8.5" font-weight="900" fill="#dc2626">陽極(＋)</text>
        <circle cx="60" cy="60" r="3.5" fill="#38bdf8" class="sv-bubble-up"/>
        <circle cx="52" cy="52" r="3" fill="#38bdf8" class="sv-bubble-up"/>
        <circle cx="120" cy="60" r="3.2" fill="#f87171" class="sv-bubble-up"/>
        <text x="90" y="99" text-anchor="middle" font-size="8.2" font-weight="800" fill="#0369a1">陰極(−)と陽極(＋)で物質発生</text>
      </svg>`
    },
    che_battery: {
      label: 'イオンと化学電池',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="ダニエル電池の電子移動アニメーション">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#f5f3ff" stroke="#c4b5fd"/>
        <polyline points="50,38 50,18 130,18 130,38" fill="none" stroke="#f59e0b" stroke-width="2.6" class="sv-dash"/>
        <text x="90" y="15" text-anchor="middle" font-size="7.5" font-weight="900" fill="#b45309">e⁻ →</text>
        <rect x="24" y="38" width="132" height="46" rx="4" fill="#e0f2fe" stroke="#64748b"/>
        <line x1="90" y1="38" x2="90" y2="84" stroke="#059669" stroke-width="2" stroke-dasharray="3 2"/>
        <rect x="44" y="34" width="12" height="40" rx="2" fill="#64748b"/>
        <text x="50" y="58" text-anchor="middle" font-size="7.5" font-weight="900" fill="#fff">Zn</text>
        <rect x="124" y="34" width="12" height="40" rx="2" fill="#ea580c"/>
        <text x="130" y="58" text-anchor="middle" font-size="7.5" font-weight="900" fill="#fff">Cu</text>
        <text x="90" y="99" text-anchor="middle" font-size="8.2" font-weight="800" fill="#5b21b6">負極(Zn) → 電子 → 正極(Cu)</text>
      </svg>`
    },
    che_thermal: {
      label: '熱分解の実験',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="炭酸水素ナトリウムの熱分解（試験管の口を下げる）">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#fffbeb" stroke="#fcd34d"/>
        <g transform="rotate(10 70 46)">
          <rect x="26" y="36" width="84" height="18" rx="9" fill="#ffffff" stroke="#475569" stroke-width="1.8"/>
          <rect x="30" y="44" width="26" height="8" rx="3" fill="#e2e8f0"/>
        </g>
        <!-- ガスバーナー炎 -->
        <polygon points="46,84 40,68 46,60 52,68" fill="#f97316" class="sv-pulse"/>
        <!-- 試験管の口から水滴・CO2 -->
        <path d="M 110 52 L 138 52 L 138 74" fill="none" stroke="#0284c7" stroke-width="2" class="sv-dash"/>
        <rect x="124" y="64" width="32" height="22" rx="3" fill="#e0f2fe" stroke="#0284c7"/>
        <text x="140" y="78" text-anchor="middle" font-size="7" font-weight="900" fill="#0369a1">石灰水</text>
        <text x="86" y="24" text-anchor="middle" font-size="7.8" font-weight="900" fill="#dc2626">口を少し下げる(逆流防止)</text>
        <text x="90" y="99" text-anchor="middle" font-size="8.2" font-weight="800" fill="#92400e">2NaHCO₃→Na₂CO₃＋H₂O＋CO₂</text>
      </svg>`
    },
    che_mass_ratio: {
      label: '定比例の法則グラフ',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="銅とマグネシウムの酸化質量比グラフ">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#faf5ff" stroke="#d8b4fe"/>
        <line x1="26" y1="82" x2="156" y2="82" stroke="#334155" stroke-width="1.6"/>
        <line x1="26" y1="82" x2="26" y2="18" stroke="#334155" stroke-width="1.6"/>
        <line x1="26" y1="82" x2="138" y2="24" stroke="#2563eb" stroke-width="2.4" class="sv-dash"/>
        <line x1="26" y1="82" x2="148" y2="54" stroke="#ea580c" stroke-width="2.4" class="sv-dash"/>
        <text x="126" y="22" text-anchor="end" font-size="7.8" font-weight="900" fill="#1d4ed8">Mg:O=3:2</text>
        <text x="152" y="50" text-anchor="end" font-size="7.8" font-weight="900" fill="#c2410c">Cu:O=4:1</text>
        <text x="90" y="99" text-anchor="middle" font-size="8.2" font-weight="800" fill="#6b21a8">結びつく酸素の質量比は一定</text>
      </svg>`
    },
    che_neutral: {
      label: '酸・アルカリ・中和',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="酸とアルカリの中和反応アニメーション">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#f5f3ff" stroke="#c4b5fd"/>
        <g class="sv-bob">
          <circle cx="36" cy="48" r="14" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
          <text x="36" y="52" text-anchor="middle" font-size="9.5" font-weight="900" fill="#b91c1c">H⁺</text>
        </g>
        <text x="62" y="52" text-anchor="middle" font-size="11" font-weight="900" fill="#475569">＋</text>
        <g class="sv-bob">
          <circle cx="90" cy="48" r="15" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
          <text x="90" y="52" text-anchor="middle" font-size="9" font-weight="900" fill="#1d4ed8">OH⁻</text>
        </g>
        <text x="116" y="52" text-anchor="middle" font-size="11" font-weight="900" fill="#7c3aed">→</text>
        <circle cx="144" cy="48" r="15" fill="#dcfce7" stroke="#059669" stroke-width="2" class="sv-pulse"/>
        <text x="144" y="52" text-anchor="middle" font-size="9" font-weight="900" fill="#047857">H₂O</text>
        <text x="90" y="96" text-anchor="middle" font-size="8.2" font-weight="800" fill="#5b21b6">H⁺＋OH⁻→H₂O（中和＝水の生成）</text>
      </svg>`
    },

    /* ===== 生物 (Biology: 9種) ===== */
    bio_microscope: {
      label: '顕微鏡と細胞',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="植物細胞と動物細胞の構造図">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#ecfdf5" stroke="#6ee7b7"/>
        <!-- 植物細胞 -->
        <rect x="18" y="20" width="66" height="58" rx="6" fill="#bbf7d0" stroke="#15803d" stroke-width="2.4"/>
        <circle cx="42" cy="46" r="9" fill="#f87171" stroke="#b91c1c" class="sv-pulse"/>
        <ellipse cx="66" cy="36" rx="7" ry="4.5" fill="#16a34a"/>
        <ellipse cx="64" cy="60" rx="10" ry="7" fill="#e0f2fe" stroke="#0284c7"/>
        <text x="51" y="88" text-anchor="middle" font-size="7.8" font-weight="800" fill="#14532d">植物(壁・葉緑体)</text>
        <!-- 動物細胞 -->
        <ellipse cx="132" cy="49" rx="30" ry="24" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
        <circle cx="132" cy="49" r="9" fill="#f87171" stroke="#b91c1c" class="sv-pulse"/>
        <text x="132" y="88" text-anchor="middle" font-size="7.8" font-weight="800" fill="#92400e">動物(核・膜)</text>
        <text x="90" y="101" text-anchor="middle" font-size="8" font-weight="800" fill="#047857">細胞のつくりと顕微鏡観察</text>
      </svg>`
    },
    bio_plant_class: {
      label: '植物の分類と維管束',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="双子葉類と単子葉類の維管束比較">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#f0fdf4" stroke="#86efac"/>
        <circle cx="52" cy="48" r="24" fill="#d1fae5" stroke="#059669" stroke-width="1.8"/>
        <circle cx="52" cy="32" r="3.5" fill="#0284c7"/><circle cx="66" cy="40" r="3.5" fill="#0284c7"/>
        <circle cx="66" cy="56" r="3.5" fill="#0284c7"/><circle cx="52" cy="64" r="3.5" fill="#0284c7"/>
        <circle cx="38" cy="56" r="3.5" fill="#0284c7"/><circle cx="38" cy="40" r="3.5" fill="#0284c7"/>
        <text x="52" y="83" text-anchor="middle" font-size="7.8" font-weight="800" fill="#065f46">双子葉(輪状)</text>
        <circle cx="128" cy="48" r="24" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.8"/>
        <circle cx="118" cy="38" r="3.2" fill="#0284c7"/><circle cx="138" cy="36" r="3.2" fill="#0284c7"/>
        <circle cx="128" cy="49" r="3.2" fill="#0284c7"/><circle cx="140" cy="56" r="3.2" fill="#0284c7"/>
        <circle cx="116" cy="58" r="3.2" fill="#0284c7"/>
        <text x="128" y="83" text-anchor="middle" font-size="7.8" font-weight="800" fill="#0369a1">単子葉(散在)</text>
        <text x="90" y="99" text-anchor="middle" font-size="8" font-weight="800" fill="#15803d">花・種子・維管束・シダ/コケ</text>
      </svg>`
    },
    bio_photosynth: {
      label: '光合成・呼吸・蒸散',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="植物の光合成と気孔のガス交換">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#f0fdf4" stroke="#86efac"/>
        <circle cx="30" cy="28" r="11" fill="#fbbf24" class="sv-pulse"/>
        <line x1="44" y1="34" x2="68" y2="46" stroke="#f59e0b" stroke-width="2.2" class="sv-dash"/>
        <ellipse cx="98" cy="52" rx="34" ry="20" fill="#bbf7d0" stroke="#16a34a" stroke-width="2"/>
        <text x="98" y="56" text-anchor="middle" font-size="9.5" font-weight="900" fill="#14532d">葉緑体</text>
        <line x1="134" y1="52" x2="162" y2="42" stroke="#0284c7" stroke-width="2.2" class="sv-dash"/>
        <text x="156" y="36" text-anchor="middle" font-size="8.5" font-weight="900" fill="#0284c7">O₂</text>
        <text x="90" y="98" text-anchor="middle" font-size="8.2" font-weight="800" fill="#15803d">水＋CO₂ → デンプン＋O₂</text>
      </svg>`
    },
    bio_animal_class: {
      label: '動物の分類と進化',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="脊椎動物5綱の水中から陸上への進化">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#ecfdf5" stroke="#a7f3d0"/>
        <rect x="14" y="24" width="28" height="44" rx="5" fill="#dbeafe" stroke="#2563eb"/>
        <text x="28" y="44" text-anchor="middle" font-size="8" font-weight="900" fill="#1d4ed8">魚</text>
        <text x="28" y="58" text-anchor="middle" font-size="7" fill="#334155">えら</text>
        <rect x="46" y="24" width="28" height="44" rx="5" fill="#cffafe" stroke="#0891b2"/>
        <text x="60" y="44" text-anchor="middle" font-size="8" font-weight="900" fill="#0e7490">両生</text>
        <text x="60" y="58" text-anchor="middle" font-size="7" fill="#334155">変温</text>
        <rect x="78" y="24" width="28" height="44" rx="5" fill="#dcfce7" stroke="#059669"/>
        <text x="92" y="44" text-anchor="middle" font-size="8" font-weight="900" fill="#047857">爬虫</text>
        <text x="92" y="58" text-anchor="middle" font-size="7" fill="#334155">殻卵</text>
        <rect x="110" y="24" width="28" height="44" rx="5" fill="#fef3c7" stroke="#d97706"/>
        <text x="124" y="44" text-anchor="middle" font-size="8" font-weight="900" fill="#b45309">鳥</text>
        <text x="124" y="58" text-anchor="middle" font-size="7" fill="#dc2626">恒温</text>
        <rect x="142" y="24" width="26" height="44" rx="5" fill="#fee2e2" stroke="#dc2626"/>
        <text x="155" y="44" text-anchor="middle" font-size="8" font-weight="900" fill="#b91c1c">哺乳</text>
        <text x="155" y="58" text-anchor="middle" font-size="7" fill="#dc2626">胎生</text>
        <line x1="20" y1="78" x2="156" y2="78" stroke="#059669" stroke-width="2" class="sv-dash"/>
        <polygon points="162,78 153,74 153,82" fill="#059669"/>
        <text x="90" y="99" text-anchor="middle" font-size="8.2" font-weight="800" fill="#047857">水中→陸上への適応と進化</text>
      </svg>`
    },
    bio_digestion: {
      label: '消化・吸収・排出',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="消化酵素による分解と小腸の柔毛吸収">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#ecfdf5" stroke="#a7f3d0"/>
        <rect x="16" y="34" width="44" height="28" rx="6" fill="#fef3c7" stroke="#d97706" stroke-width="1.8"/>
        <text x="38" y="51" text-anchor="middle" font-size="8" font-weight="900" fill="#92400e">大きい粒</text>
        <line x1="64" y1="48" x2="96" y2="48" stroke="#059669" stroke-width="2.4" class="sv-dash"/>
        <polygon points="100,48 92,43 92,53" fill="#059669"/>
        <text x="80" y="38" text-anchor="middle" font-size="7.5" font-weight="900" fill="#047857">酵素</text>
        <g class="sv-bob">
          <circle cx="116" cy="40" r="6" fill="#38bdf8" stroke="#0284c7"/>
          <circle cx="132" cy="54" r="6" fill="#38bdf8" stroke="#0284c7"/>
          <circle cx="148" cy="42" r="6" fill="#38bdf8" stroke="#0284c7"/>
        </g>
        <text x="132" y="74" text-anchor="middle" font-size="7.5" font-weight="800" fill="#0369a1">柔毛・肺胞で吸収</text>
        <text x="90" y="99" text-anchor="middle" font-size="8.2" font-weight="800" fill="#047857">分解→表面積大で効率吸収</text>
      </svg>`
    },
    bio_circulation: {
      label: '心臓と血液循環',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="心臓と肺循環・体循環の連続ループ">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#fef2f2" stroke="#fecaca"/>
        <rect x="66" y="32" width="48" height="32" rx="7" fill="#fecaca" stroke="#dc2626" stroke-width="2" class="sv-pulse"/>
        <text x="90" y="52" text-anchor="middle" font-size="9.5" font-weight="900" fill="#991b1b">心臓</text>
        <!-- 左心室→全身（赤）→右心房（青）連続ループ -->
        <path d="M 114 48 L 152 48 L 152 78 L 90 78" fill="none" stroke="#dc2626" stroke-width="2.4" class="sv-dash"/>
        <path d="M 90 78 L 28 78 L 28 48 L 66 48" fill="none" stroke="#2563eb" stroke-width="2.4" class="sv-dash"/>
        <rect x="66" y="70" width="48" height="15" rx="7" fill="#fef3c7" stroke="#d97706"/>
        <text x="90" y="81" text-anchor="middle" font-size="7.5" font-weight="900" fill="#92400e">全身・肺</text>
        <text x="150" y="38" text-anchor="end" font-size="7.5" font-weight="800" fill="#dc2626">動脈血</text>
        <text x="30" y="38" font-size="7.5" font-weight="800" fill="#1d4ed8">静脈血</text>
        <text x="90" y="99" text-anchor="middle" font-size="8.2" font-weight="800" fill="#991b1b">肺循環・体循環（4部屋ポンプ）</text>
      </svg>`
    },
    bio_nerve: {
      label: '感覚器官・神経・反射',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="刺激からせきずいを経る反射の経路">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#ecfdf5" stroke="#6ee7b7"/>
        <rect x="14" y="46" width="38" height="24" rx="6" fill="#fef3c7" stroke="#d97706"/>
        <text x="33" y="61" text-anchor="middle" font-size="8" font-weight="900" fill="#92400e">感覚器</text>
        <rect x="68" y="20" width="44" height="24" rx="6" fill="#dbeafe" stroke="#2563eb" class="sv-pulse"/>
        <text x="90" y="35" text-anchor="middle" font-size="8" font-weight="900" fill="#1d4ed8">せきずい</text>
        <rect x="128" y="46" width="38" height="24" rx="6" fill="#fee2e2" stroke="#dc2626"/>
        <text x="147" y="61" text-anchor="middle" font-size="8" font-weight="900" fill="#b91c1c">筋肉</text>
        <path d="M 52 52 L 68 34" fill="none" stroke="#0284c7" stroke-width="2.2" class="sv-dash"/>
        <path d="M 112 34 L 128 52" fill="none" stroke="#dc2626" stroke-width="2.2" class="sv-dash"/>
        <text x="90" y="82" text-anchor="middle" font-size="7.5" font-weight="800" fill="#047857">大脳を経由せず瞬時に反応！</text>
        <text x="90" y="99" text-anchor="middle" font-size="8.2" font-weight="800" fill="#065f46">感覚神経→せきずい→運動神経</text>
      </svg>`
    },
    bio_flower: {
      label: '花のつくりと被子・裸子',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="被子植物の子房と胚珠の構造">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#f0fdf4" stroke="#86efac"/>
        <!-- めしべ（柱頭・子房・胚珠） -->
        <ellipse cx="64" cy="58" rx="18" ry="22" fill="#bbf7d0" stroke="#16a34a" stroke-width="2"/>
        <rect x="60" y="20" width="8" height="18" fill="#86efac" stroke="#16a34a"/>
        <ellipse cx="64" cy="20" rx="8" ry="4" fill="#fbbf24" stroke="#b45309"/>
        <circle cx="64" cy="58" r="7" fill="#fef08a" stroke="#ca8a04" class="sv-pulse"/>
        <text x="126" y="34" text-anchor="middle" font-size="8" font-weight="900" fill="#14532d">子房 → 果実</text>
        <text x="126" y="54" text-anchor="middle" font-size="8" font-weight="900" fill="#b45309">胚珠 → 種子</text>
        <text x="126" y="74" text-anchor="middle" font-size="7.5" font-weight="700" fill="#475569">裸子＝子房なし</text>
        <text x="90" y="99" text-anchor="middle" font-size="8.2" font-weight="800" fill="#15803d">被子植物 vs 裸子植物</text>
      </svg>`
    },
    bio_mitosis: {
      label: '体細胞分裂と染色体',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="体細胞分裂で染色体が均等に分かれる様子">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#ecfdf5" stroke="#6ee7b7"/>
        <rect x="14" y="28" width="38" height="44" rx="8" fill="#d1fae5" stroke="#059669" stroke-width="1.8"/>
        <line x1="28" y1="40" x2="28" y2="60" stroke="#dc2626" stroke-width="2.5"/>
        <line x1="38" y1="40" x2="38" y2="60" stroke="#2563eb" stroke-width="2.5"/>
        <line x1="56" y1="50" x2="72" y2="50" stroke="#059669" stroke-width="2" class="sv-dash"/>
        <rect x="76" y="28" width="44" height="44" rx="8" fill="#d1fae5" stroke="#059669" stroke-width="1.8"/>
        <line x1="88" y1="40" x2="88" y2="60" stroke="#dc2626" stroke-width="2.2" class="sv-bob"/>
        <line x1="108" y1="40" x2="108" y2="60" stroke="#dc2626" stroke-width="2.2" class="sv-bob"/>
        <line x1="124" y1="50" x2="138" y2="50" stroke="#059669" stroke-width="2" class="sv-dash"/>
        <rect x="142" y="22" width="24" height="24" rx="5" fill="#bbf7d0" stroke="#059669"/>
        <rect x="142" y="54" width="24" height="24" rx="5" fill="#bbf7d0" stroke="#059669"/>
        <text x="90" y="99" text-anchor="middle" font-size="8.2" font-weight="800" fill="#065f46">複製→中央→両端（染色体数不変）</text>
      </svg>`
    },
    bio_genetics: {
      label: '細胞分裂と遺伝',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="細胞分裂とメンデル遺伝の分離の法則">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#ecfdf5" stroke="#6ee7b7"/>
        <circle cx="42" cy="48" r="18" fill="#d1fae5" stroke="#059669" stroke-width="2"/>
        <text x="42" y="52" text-anchor="middle" font-size="10" font-weight="900" fill="#065f46">Aa</text>
        <line x1="64" y1="48" x2="90" y2="48" stroke="#059669" stroke-width="2.2" class="sv-dash"/>
        <circle cx="114" cy="36" r="12" fill="#dbeafe" stroke="#2563eb" stroke-width="1.8" class="sv-bob"/>
        <text x="114" y="40" text-anchor="middle" font-size="10" font-weight="900" fill="#1d4ed8">A</text>
        <circle cx="144" cy="60" r="12" fill="#fee2e2" stroke="#dc2626" stroke-width="1.8" class="sv-bob"/>
        <text x="144" y="64" text-anchor="middle" font-size="10" font-weight="900" fill="#b91c1c">a</text>
        <text x="90" y="98" text-anchor="middle" font-size="8.5" font-weight="800" fill="#065f46">分離の法則 → 表現型 3：1</text>
      </svg>`
    },
    bio_ecology: {
      label: '生態系と物質循環',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="生態系ピラミッドと炭素の循環">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#f0fdf4" stroke="#86efac"/>
        <polygon points="90,14 68,40 112,40" fill="#fca5a5" stroke="#dc2626"/>
        <polygon points="68,40 48,62 132,62 112,40" fill="#fde68a" stroke="#d97706"/>
        <polygon points="48,62 28,84 152,84 132,62" fill="#86efac" stroke="#16a34a"/>
        <text x="90" y="34" text-anchor="middle" font-size="7.5" font-weight="900" fill="#991b1b">肉食</text>
        <text x="90" y="55" text-anchor="middle" font-size="8" font-weight="900" fill="#92400e">草食動物</text>
        <text x="90" y="77" text-anchor="middle" font-size="8.5" font-weight="900" fill="#14532d">生産者（植物）</text>
        <text x="90" y="100" text-anchor="middle" font-size="8" font-weight="800" fill="#15803d">つり合いと炭素の循環</text>
      </svg>`
    },

    /* ===== 地学 (Earth Science: 7種) ===== */
    ear_volcano: {
      label: '火山と火成岩',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="マグマの粘り気と火山・火成岩の形成">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#fffbeb" stroke="#fcd34d"/>
        <polygon points="34,82 90,22 146,82" fill="#d97706" stroke="#92400e" stroke-width="1.8"/>
        <line x1="90" y1="82" x2="90" y2="26" stroke="#ef4444" stroke-width="4" class="sv-dash"/>
        <circle cx="90" cy="20" r="6" fill="#ef4444" class="sv-pulse"/>
        <circle cx="80" cy="14" r="3" fill="#f97316" class="sv-bubble-up"/>
        <circle cx="100" cy="14" r="3" fill="#f97316" class="sv-bubble-up"/>
        <text x="90" y="99" text-anchor="middle" font-size="8.2" font-weight="800" fill="#92400e">マグマの粘り気・火山岩/深成岩</text>
      </svg>`
    },
    ear_quake: {
      label: '地震とP波・S波',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="震源から広がるP波とS波の同心円">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#fffbeb" stroke="#fde68a"/>
        <circle cx="90" cy="50" r="34" fill="none" stroke="#0284c7" stroke-width="2.2" class="sv-pulse"/>
        <circle cx="90" cy="50" r="19" fill="none" stroke="#dc2626" stroke-width="2.6" class="sv-pulse"/>
        <circle cx="90" cy="50" r="5" fill="#dc2626"/>
        <text x="130" y="34" font-size="8" font-weight="900" fill="#0284c7">P波(速)</text>
        <text x="112" y="64" font-size="8" font-weight="900" fill="#dc2626">S波(遅)</text>
        <text x="90" y="99" text-anchor="middle" font-size="8.2" font-weight="800" fill="#92400e">初期微動継続時間 ∝ 震源距離</text>
      </svg>`
    },
    ear_strata: {
      label: '地層・堆積岩・柱状図',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="地層の重なりと柱状図のかぎ層対比">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#fffbeb" stroke="#fde68a"/>
        <rect x="20" y="24" width="140" height="14" fill="#cbd5e1" stroke="#64748b"/>
        <text x="90" y="34" text-anchor="middle" font-size="7.8" font-weight="800" fill="#334155">泥岩（新しい）</text>
        <rect x="20" y="38" width="140" height="14" fill="#f59e0b" stroke="#b45309"/>
        <text x="90" y="48" text-anchor="middle" font-size="7.8" font-weight="900" fill="#fff">凝灰岩（かぎ層）</text>
        <rect x="20" y="52" width="140" height="14" fill="#fde68a" stroke="#ca8a04"/>
        <text x="90" y="62" text-anchor="middle" font-size="7.8" font-weight="800" fill="#78350f">砂岩</text>
        <rect x="20" y="66" width="140" height="14" fill="#d6d3d1" stroke="#78716c"/>
        <text x="90" y="76" text-anchor="middle" font-size="7.8" font-weight="800" fill="#44403c">れき岩（古い）</text>
        <text x="90" y="99" text-anchor="middle" font-size="8.2" font-weight="800" fill="#92400e">堆積岩・化石・断層・柱状図</text>
      </svg>`
    },
    ear_cloud: {
      label: '飽和水蒸気量と雲',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="上昇気流と断熱膨張による雲のでき方">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#f0f9ff" stroke="#7dd3fc"/>
        <ellipse cx="90" cy="34" rx="38" ry="16" fill="#ffffff" stroke="#0284c7" stroke-width="2" class="sv-bob"/>
        <text x="90" y="37" text-anchor="middle" font-size="8.5" font-weight="900" fill="#0369a1">露点到達 → 雲</text>
        <line x1="90" y1="74" x2="90" y2="54" stroke="#0284c7" stroke-width="2.4" class="sv-dash"/>
        <polygon points="90,50 85,57 95,57" fill="#0284c7"/>
        <ellipse cx="90" cy="78" rx="18" ry="8" fill="#fed7aa" stroke="#ea580c" class="sv-rise"/>
        <text x="90" y="81" text-anchor="middle" font-size="7" font-weight="800" fill="#9a3412">上昇気流</text>
        <text x="90" y="99" text-anchor="middle" font-size="8.2" font-weight="800" fill="#0369a1">膨張→温度低下→露点・凝結</text>
      </svg>`
    },
    ear_front: {
      label: '気圧・前線・気団',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="寒冷前線と温暖前線の断面図">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#f0f9ff" stroke="#93c5fd"/>
        <path d="M 14 80 L 66 80 Q 56 54 34 48 L 14 48 Z" fill="#bfdbfe" stroke="#2563eb" stroke-width="1.6"/>
        <text x="36" y="70" text-anchor="middle" font-size="7.8" font-weight="900" fill="#1e3a8a">寒気</text>
        <polygon points="114,80 166,80 166,52" fill="#bfdbfe" stroke="#2563eb" stroke-width="1.6"/>
        <text x="148" y="74" text-anchor="middle" font-size="7.5" font-weight="900" fill="#1e3a8a">寒気</text>
        <text x="90" y="68" text-anchor="middle" font-size="8.2" font-weight="900" fill="#dc2626">暖気</text>
        <path d="M 50 48 Q 48 22 66 22 Q 82 22 76 48 Z" fill="#64748b" class="sv-bob"/>
        <path d="M 116 54 Q 140 34 162 32 L 162 46 Q 138 48 116 64 Z" fill="#94a3b8" class="sv-bob"/>
        <line x1="14" y1="80" x2="166" y2="80" stroke="#334155" stroke-width="2"/>
        <text x="90" y="99" text-anchor="middle" font-size="8.2" font-weight="800" fill="#1d4ed8">▲寒冷前線 ／ ●温暖前線・気団</text>
      </svg>`
    },
    ear_pressure_wind: {
      label: '高気圧と低気圧の風',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="高気圧の時計回り吹き出しと低気圧の反時計回り吹き込み">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#f0f9ff" stroke="#93c5fd"/>
        <!-- 高気圧 -->
        <circle cx="52" cy="48" r="24" fill="#fee2e2" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="4 3"/>
        <text x="52" y="52" text-anchor="middle" font-size="12" font-weight="900" fill="#b91c1c">高</text>
        <path d="M 52 24 L 64 16 M 76 48 L 84 60 M 52 72 L 40 80 M 28 48 L 20 36" stroke="#dc2626" stroke-width="2" class="sv-dash"/>
        <text x="52" y="86" text-anchor="middle" font-size="7.5" font-weight="800" fill="#b91c1c">時計回り・下降</text>
        <!-- 低気圧 -->
        <circle cx="128" cy="48" r="24" fill="#dbeafe" stroke="#2563eb" stroke-width="1.8" stroke-dasharray="4 3"/>
        <text x="128" y="52" text-anchor="middle" font-size="12" font-weight="900" fill="#1d4ed8">低</text>
        <path d="M 140 16 L 128 24 M 160 60 L 152 48 M 116 80 L 128 72 M 96 36 L 104 48" stroke="#2563eb" stroke-width="2" class="sv-dash"/>
        <text x="128" y="86" text-anchor="middle" font-size="7.5" font-weight="800" fill="#1d4ed8">反時計回り・上昇</text>
        <text x="90" y="100" text-anchor="middle" font-size="8.2" font-weight="800" fill="#0369a1">高気圧→低気圧へ風が吹く</text>
      </svg>`
    },
    ear_eclipse: {
      label: '日食と月食のしくみ',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="日食（太陽・月・地球）と月食（太陽・地球・月）の並び">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#0f172a" stroke="#334155"/>
        <!-- 上段：日食 -->
        <circle cx="28" cy="34" r="11" fill="#fbbf24" class="sv-pulse"/>
        <circle cx="76" cy="34" r="5" fill="#94a3b8"/>
        <circle cx="112" cy="34" r="9" fill="#38bdf8"/>
        <text x="148" y="37" text-anchor="middle" font-size="8.5" font-weight="900" fill="#fde047">日食(新月)</text>
        <!-- 下段：月食 -->
        <circle cx="28" cy="68" r="11" fill="#fbbf24" class="sv-pulse"/>
        <circle cx="76" cy="68" r="9" fill="#38bdf8"/>
        <circle cx="112" cy="68" r="5" fill="#dc2626"/>
        <text x="148" y="71" text-anchor="middle" font-size="8.5" font-weight="900" fill="#fca5a5">月食(満月)</text>
        <text x="90" y="99" text-anchor="middle" font-size="8.2" font-weight="800" fill="#e2e8f0">太陽・月・地球の一直線配列</text>
      </svg>`
    },
    ear_earth_motion: {
      label: '自転・公転・南中高度',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="太陽の周りを公転する地球（反時計回り）">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#0f172a" stroke="#334155"/>
        <circle cx="90" cy="48" r="12" fill="#f59e0b" class="sv-pulse"/>
        <circle cx="90" cy="48" r="32" fill="none" stroke="#64748b" stroke-width="1.4" stroke-dasharray="4 3"/>
        <g class="sv-spin-ccw" style="transform-origin: 90px 48px;">
          <circle cx="122" cy="48" r="6.5" fill="#38bdf8" stroke="#bae6fd" stroke-width="1.4"/>
        </g>
        <text x="90" y="99" text-anchor="middle" font-size="8.2" font-weight="800" fill="#fde047">自転15°/h・公転30°/月・地軸23.4°</text>
      </svg>`
    },
    ear_moon_venus: {
      label: '月・日食月食・金星',
      svg: `<svg viewBox="0 0 180 110" class="sv-mini-svg" role="img" aria-label="太陽光による月の満ち欠けと金星">
        <rect x="4" y="4" width="172" height="102" rx="10" fill="#0f172a" stroke="#334155"/>
        <line x1="14" y1="48" x2="40" y2="48" stroke="#fbbf24" stroke-width="2.2" class="sv-dash"/>
        <text x="27" y="38" text-anchor="middle" font-size="7.5" font-weight="900" fill="#fbbf24">光→</text>
        <circle cx="102" cy="48" r="28" fill="none" stroke="#475569" stroke-width="1.2" stroke-dasharray="3 2"/>
        <circle cx="102" cy="48" r="10" fill="#38bdf8"/>
        <!-- 全位置で左半分が明るい月 -->
        <circle cx="74" cy="48" r="5.5" fill="#334155" stroke="#94a3b8"/><path d="M 74 42.5 A 5.5 5.5 0 0 0 74 53.5 Z" fill="#fde047"/>
        <circle cx="130" cy="48" r="5.5" fill="#334155" stroke="#94a3b8"/><path d="M 130 42.5 A 5.5 5.5 0 0 0 130 53.5 Z" fill="#fde047"/>
        <circle cx="102" cy="20" r="5.5" fill="#334155" stroke="#94a3b8"/><path d="M 102 14.5 A 5.5 5.5 0 0 0 102 25.5 Z" fill="#fde047"/>
        <circle cx="102" cy="76" r="5.5" fill="#334155" stroke="#94a3b8"/><path d="M 102 70.5 A 5.5 5.5 0 0 0 102 81.5 Z" fill="#fde047"/>
        <text x="90" y="99" text-anchor="middle" font-size="8.2" font-weight="800" fill="#fde047">月の満ち欠け・日食月食・金星</text>
      </svg>`
    }
  };

  function inferMiniVizKey(unitId, title, body) {
    const uid = unitId || '';
    const ttl = title || '';
    const txt = `${ttl} ${body || ''}`;

    // 1. 物理 (phy_*)
    if (uid.startsWith('phy')) {
      if (/音|振幅|振動数|オシロ|モノコード/.test(ttl)) return 'phy_sound';
      if (/レンズ|焦点|実像|虚像/.test(ttl)) return 'phy_lens';
      if (/光|反射|屈折|全反射|鏡/.test(ttl)) return 'phy_reflect';
      if (/圧力|大気圧|水圧|浮力|アルキメデス/.test(ttl)) return 'phy_pressure';
      if (/仕事|滑車|てこ/.test(ttl)) return 'phy_pulley';
      if (/エネルギー|振り子|発電/.test(ttl)) return 'phy_energy';
      if (/速さ|記録タイマー|斜面|落下|等速|慣性/.test(ttl)) return 'phy_motion';
      if (/磁界|磁力線|右ねじ|モーター|電磁誘導|誘導電流|直流|交流/.test(ttl)) return 'phy_magnet';
      if (/オームの法則/.test(ttl)) return 'phy_ohm';
      if (/電流|電圧|抵抗|直列|並列|静電気|電力|電力量|発熱/.test(ttl)) return 'phy_electric';
      if (/力|フック|質量|重さ|つり合い|合成|分解/.test(ttl)) return 'phy_force';
      return 'phy_force';
    }

    // 2. 化学 (che_*)
    if (uid.startsWith('che')) {
      if (/電気分解/.test(ttl)) return 'che_electrolysis';
      if (/状態変化/.test(ttl)) return 'che_state';
      if (/気体|置換法/.test(ttl)) return 'che_gas';
      if (/密度|有機物|無機物|金属/.test(ttl)) return 'che_matter';
      if (/水溶液|濃度|飽和|溶解度|再結晶|蒸留|混合物/.test(ttl)) return 'che_solution';
      if (/熱分解/.test(ttl)) return 'che_thermal';
      if (/定比例/.test(ttl)) return 'che_mass_ratio';
      if (/電池|ダニエル|電解質|イオン化傾向|原子の構造とイオン/.test(ttl)) return 'che_battery';
      if (/酸\(H|酸性|アルカリ|指示薬|pH|中和|硫酸＋/.test(ttl)) return 'che_neutral';
      if (/原子|分子|化合|酸化|燃焼|還元|質量保存|発熱反応|吸熱反応/.test(ttl)) return 'che_atom_react';
      return 'che_atom_react';
    }

    // 3. 生物 (bio_*)
    if (uid.startsWith('bio')) {
      if (/顕微鏡|ルーペ|動物細胞|植物細胞/.test(ttl)) return 'bio_microscope';
      if (/光合成|呼吸|蒸散|気孔/.test(ttl)) return 'bio_photosynth';
      if (/花のつくり|被子|裸子/.test(ttl)) return 'bio_flower';
      if (/双子葉|単子葉|シダ|コケ|種子/.test(ttl)) return 'bio_plant_class';
      if (/草食|肉食|脊椎|無脊椎|進化|相同器官/.test(ttl)) return 'bio_animal_class';
      if (/血液|心臓|動脈|静脈/.test(ttl)) return 'bio_circulation';
      if (/感覚器官|神経|反射/.test(ttl)) return 'bio_nerve';
      if (/消化|酵素|柔毛|肺|肝臓|腎臓|排出/.test(ttl)) return 'bio_digestion';
      if (/体細胞分裂/.test(ttl)) return 'bio_mitosis';
      if (/分裂|生殖|受精|メンデル|遺伝|交雑|DNA/.test(ttl)) return 'bio_genetics';
      if (/生態系|食物連鎖|生産者|消費者|分解者|循環|環境|温暖化/.test(ttl)) return 'bio_ecology';
      return 'bio_plant_class';
    }

    // 4. 地学 (ear_*)
    if (uid.startsWith('ear')) {
      if (/マグマ|火山|火成岩/.test(ttl)) return 'ear_volcano';
      if (/地震|震源|P波|S波/.test(ttl)) return 'ear_quake';
      if (/地層|堆積岩|化石|地殻変動|断層|柱状図/.test(ttl)) return 'ear_strata';
      if (/気象観測|飽和水蒸気|露点|湿度|雲/.test(ttl)) return 'ear_cloud';
      if (/高気圧・低気圧/.test(ttl)) return 'ear_pressure_wind';
      if (/前線|温帯低気圧|偏西風|気団|海陸風/.test(ttl)) return 'ear_front';
      if (/日食|月食/.test(ttl)) return 'ear_eclipse';
      if (/自転|公転|日周|年周|季節|地軸|南中高度/.test(ttl)) return 'ear_earth_motion';
      if (/太陽系|惑星|月|金星/.test(ttl)) return 'ear_moon_venus';
      return 'ear_earth_motion';
    }

    if (/音|振幅|振動数/.test(txt)) return 'phy_sound';
    if (/レンズ|焦点/.test(txt)) return 'phy_lens';
    if (/磁界|電磁誘導/.test(txt)) return 'phy_magnet';
    if (/電流|オーム|回路/.test(txt)) return 'phy_electric';
    if (/仕事|エネルギー/.test(txt)) return 'phy_energy';
    if (/中和|BTB|pH/.test(txt)) return 'che_neutral';
    if (/電池|イオン/.test(txt)) return 'che_battery';
    if (/生態系|食物連鎖/.test(txt)) return 'bio_ecology';
    if (/遺伝|メンデル|分裂/.test(txt)) return 'bio_genetics';
    if (/光合成|葉緑体/.test(txt)) return 'bio_photosynth';
    if (/前線|低気圧|高気圧/.test(txt)) return 'ear_front';
    if (/飽和水蒸気|露点|雲/.test(txt)) return 'ear_cloud';
    if (/月|金星|日食/.test(txt)) return 'ear_moon_venus';
    return 'phy_force';
  }

  function renderSectionMiniViz(unitId, title, body) {
    const key = inferMiniVizKey(unitId, title, body);
    const m = MINI_VIZ[key] || MINI_VIZ.phy_force;
    return `<div class="lesson-sec-mini-viz" title="${m.label}">${m.svg}</div>`;
  }

  window.DoparikaViz = {
    VIZ_META,
    inferVizId,
    renderUnitStage,
    renderExplainCard,
    renderSlideViz,
    renderSectionMiniViz
  };
})();
