/* ドパブン (DOPABUN) - 品詞の文法上の役割 SVG図解モジュール */
window.DopabunIllustrations = (function () {
  function getPosSvg(posKey) {
    const map = {
      noun: `<svg viewBox="0 0 280 84" xmlns="http://www.w3.org/2000/svg">
        <rect width="280" height="84" rx="12" fill="#eff6ff"/>
        <rect x="12" y="18" width="76" height="40" rx="10" fill="#2563eb"/>
        <text x="50" y="36" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff">名詞 (主語S)</text>
        <text x="50" y="50" text-anchor="middle" font-size="10" font-weight="700" fill="#dbeafe">Ken</text>
        <rect x="102" y="22" width="66" height="32" rx="8" fill="#e2e8f0"/>
        <text x="135" y="42" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">likes (V)</text>
        <rect x="182" y="18" width="86" height="40" rx="10" fill="#2563eb"/>
        <text x="225" y="36" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff">名詞 (目的語O)</text>
        <text x="225" y="50" text-anchor="middle" font-size="10" font-weight="700" fill="#dbeafe">soccer</text>
        <text x="140" y="74" text-anchor="middle" font-size="10" font-weight="700" fill="#1e40af">主語(S)・目的語(O)・補語(C)になれる文の主役！</text>
      </svg>`,
      pron: `<svg viewBox="0 0 280 84" xmlns="http://www.w3.org/2000/svg">
        <rect width="280" height="84" rx="12" fill="#faf5ff"/>
        <rect x="14" y="16" width="74" height="36" rx="8" fill="#e2e8f0"/>
        <text x="51" y="38" text-anchor="middle" font-size="11" font-weight="800" fill="#475569">Ms. Sato</text>
        <path d="M96 34 H122 M116 28 L124 34 L116 40" stroke="#7c3aed" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <rect x="132" y="16" width="54" height="36" rx="8" fill="#7c3aed"/>
        <text x="159" y="38" text-anchor="middle" font-size="12" font-weight="800" fill="#ffffff">She</text>
        <rect x="196" y="16" width="70" height="36" rx="8" fill="#ede9fe" stroke="#a78bfa"/>
        <text x="231" y="31" text-anchor="middle" font-size="10" font-weight="800" fill="#5b21b6">her / hers</text>
        <text x="231" y="45" text-anchor="middle" font-size="9" font-weight="700" fill="#6d28d9">位置で格変化</text>
        <text x="140" y="72" text-anchor="middle" font-size="10" font-weight="700" fill="#6b21a8">名詞の代わりにS・Oになり、役割で形が変わる</text>
      </svg>`,
      verb: `<svg viewBox="0 0 280 84" xmlns="http://www.w3.org/2000/svg">
        <rect width="280" height="84" rx="12" fill="#f0fdf4"/>
        <rect x="14" y="20" width="58" height="34" rx="8" fill="#e2e8f0"/>
        <text x="43" y="41" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">主語 S</text>
        <rect x="86" y="15" width="110" height="44" rx="10" fill="#10b981"/>
        <text x="141" y="34" text-anchor="middle" font-size="12" font-weight="900" fill="#ffffff">動詞 V（述語）</text>
        <text x="141" y="49" text-anchor="middle" font-size="9.5" font-weight="700" fill="#d1fae5">is / play / played</text>
        <rect x="210" y="20" width="56" height="34" rx="8" fill="#e2e8f0"/>
        <text x="238" y="41" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">O / C</text>
        <text x="140" y="74" text-anchor="middle" font-size="10" font-weight="700" fill="#166534">主語の直後に置き、動き・状態・時制（現在/過去）を決める</text>
      </svg>`,
      adj: `<svg viewBox="0 0 280 84" xmlns="http://www.w3.org/2000/svg">
        <rect width="280" height="84" rx="12" fill="#fffbeb"/>
        <rect x="14" y="16" width="76" height="34" rx="8" fill="#f59e0b"/>
        <text x="52" y="37" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff">形容詞</text>
        <path d="M94 33 H114 M109 28 L115 33 L109 38" stroke="#d97706" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <rect x="120" y="16" width="54" height="34" rx="8" fill="#dbeafe"/>
        <text x="147" y="37" text-anchor="middle" font-size="11" font-weight="800" fill="#1e40af">名詞</text>
        <rect x="184" y="16" width="84" height="34" rx="8" fill="#fef3c7" stroke="#f59e0b"/>
        <text x="226" y="31" text-anchor="middle" font-size="9.5" font-weight="800" fill="#92400e">be + 形容詞(C)</text>
        <text x="226" y="44" text-anchor="middle" font-size="9" font-weight="700" fill="#b45309">It is nice.</text>
        <text x="140" y="72" text-anchor="middle" font-size="10" font-weight="700" fill="#92400e">名詞を飾る／補語(C)になって主語の様子を説明</text>
      </svg>`,
      adv: `<svg viewBox="0 0 280 84" xmlns="http://www.w3.org/2000/svg">
        <rect width="280" height="84" rx="12" fill="#fdf2f8"/>
        <rect x="18" y="18" width="88" height="34" rx="8" fill="#dcfce7"/>
        <text x="62" y="39" text-anchor="middle" font-size="11" font-weight="800" fill="#166534">動詞・形容詞</text>
        <path d="M168 35 H114 M120 29 L112 35 L120 41" stroke="#db2777" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <rect x="172" y="18" width="90" height="34" rx="8" fill="#ec4899"/>
        <text x="217" y="34" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff">副詞 (M)</text>
        <text x="217" y="46" text-anchor="middle" font-size="9" font-weight="700" fill="#fce7f3">fast / very / often</text>
        <text x="140" y="73" text-anchor="middle" font-size="10" font-weight="700" fill="#9d174d">名詞以外を「いつ・どこ・どのくらい」と詳しく修飾</text>
      </svg>`,
      prep: `<svg viewBox="0 0 280 84" xmlns="http://www.w3.org/2000/svg">
        <rect width="280" height="84" rx="12" fill="#eef2ff"/>
        <rect x="20" y="16" width="240" height="40" rx="10" fill="#e0e7ff" stroke="#6366f1" stroke-dasharray="4 3"/>
        <rect x="30" y="22" width="76" height="28" rx="7" fill="#4f46e5"/>
        <text x="68" y="40" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff">前置詞</text>
        <text x="122" y="40" text-anchor="middle" font-size="14" font-weight="900" fill="#4f46e5">＋</text>
        <rect x="138" y="22" width="110" height="28" rx="7" fill="#ffffff" stroke="#818cf8"/>
        <text x="193" y="40" text-anchor="middle" font-size="11" font-weight="800" fill="#3730a3">名詞・目的格</text>
        <text x="140" y="73" text-anchor="middle" font-size="10" font-weight="700" fill="#3730a3">必ず「前置詞＋名詞」のかたまりで場所・時・手段を表す</text>
      </svg>`,
      conj: `<svg viewBox="0 0 280 84" xmlns="http://www.w3.org/2000/svg">
        <rect width="280" height="84" rx="12" fill="#f0fdfa"/>
        <rect x="14" y="18" width="78" height="34" rx="8" fill="#e2e8f0"/>
        <text x="53" y="39" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">文 A (S+V)</text>
        <rect x="102" y="18" width="76" height="34" rx="17" fill="#0d9488"/>
        <text x="140" y="39" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff">接続詞</text>
        <rect x="188" y="18" width="78" height="34" rx="8" fill="#e2e8f0"/>
        <text x="227" y="39" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">文 B (S+V)</text>
        <text x="140" y="73" text-anchor="middle" font-size="10" font-weight="700" fill="#115e59">when / if / because / that で文と文をつなぐ接着剤</text>
      </svg>`,
      aux: `<svg viewBox="0 0 280 84" xmlns="http://www.w3.org/2000/svg">
        <rect width="280" height="84" rx="12" fill="#f8fafc"/>
        <rect x="14" y="18" width="48" height="34" rx="8" fill="#e2e8f0"/>
        <text x="38" y="39" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">S</text>
        <rect x="70" y="18" width="90" height="34" rx="8" fill="#475569"/>
        <text x="115" y="39" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff">助動詞 (can/will)</text>
        <rect x="168" y="18" width="98" height="34" rx="8" fill="#10b981"/>
        <text x="217" y="39" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff">動詞の原形</text>
        <text x="140" y="73" text-anchor="middle" font-size="10" font-weight="800" fill="#334155">鉄則：助動詞の後ろはいつでも「動詞の原形」！</text>
      </svg>`,
      interrog: `<svg viewBox="0 0 280 84" xmlns="http://www.w3.org/2000/svg">
        <rect width="280" height="84" rx="12" fill="#fff7ed"/>
        <rect x="14" y="18" width="84" height="34" rx="8" fill="#ea580c"/>
        <text x="56" y="39" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff">疑問詞 (文頭)</text>
        <rect x="106" y="18" width="104" height="34" rx="8" fill="#ffedd5" stroke="#fb923c"/>
        <text x="158" y="39" text-anchor="middle" font-size="11" font-weight="800" fill="#9a3412">do/does/be + S ...</text>
        <rect x="218" y="18" width="48" height="34" rx="8" fill="#fed7aa"/>
        <text x="242" y="40" text-anchor="middle" font-size="16" font-weight="900" fill="#9a3412">?</text>
        <text x="140" y="73" text-anchor="middle" font-size="10" font-weight="700" fill="#9a3412">文頭に置き、Yes/Noではなく具体的な情報をたずねる</text>
      </svg>`
    };
    return map[posKey] || map.noun;
  }

  function getSentenceBlueprintSvg() {
    return `<svg viewBox="0 0 760 130" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block;">
      <rect width="760" height="130" rx="16" fill="#f8fafc" stroke="#e2e8f0"/>
      <text x="24" y="28" font-size="13" font-weight="800" fill="#334155">英語の文の設計図（品詞と文の要素の対応）</text>

      <!-- S -->
      <rect x="24" y="42" width="150" height="68" rx="12" fill="#dbeafe" stroke="#60a5fa"/>
      <text x="99" y="64" text-anchor="middle" font-size="13" font-weight="900" fill="#1e40af">S（主語：〜は）</text>
      <text x="99" y="83" text-anchor="middle" font-size="11" font-weight="700" fill="#1d4ed8">名詞・代名詞</text>
      <text x="99" y="100" text-anchor="middle" font-size="10" fill="#3b82f6">My sister / She</text>

      <!-- + -->
      <text x="187" y="82" text-anchor="middle" font-size="18" font-weight="900" fill="#94a3b8">+</text>

      <!-- V -->
      <rect x="200" y="42" width="160" height="68" rx="12" fill="#dcfce7" stroke="#34d399"/>
      <text x="280" y="64" text-anchor="middle" font-size="13" font-weight="900" fill="#166534">V（動詞：〜する/だ）</text>
      <text x="280" y="83" text-anchor="middle" font-size="11" font-weight="700" fill="#15803d">(助動詞 +) 動詞</text>
      <text x="280" y="100" text-anchor="middle" font-size="10" fill="#16a34a">can play / is</text>

      <!-- + -->
      <text x="373" y="82" text-anchor="middle" font-size="18" font-weight="900" fill="#94a3b8">+</text>

      <!-- O / C -->
      <rect x="386" y="42" width="168" height="68" rx="12" fill="#fef3c7" stroke="#fbbf24"/>
      <text x="470" y="64" text-anchor="middle" font-size="13" font-weight="900" fill="#92400e">O（目的語）/ C（補語）</text>
      <text x="470" y="83" text-anchor="middle" font-size="11" font-weight="700" fill="#b45309">名詞・代名詞・形容詞</text>
      <text x="470" y="100" text-anchor="middle" font-size="10" fill="#d97706">the piano / happy</text>

      <!-- + -->
      <text x="567" y="82" text-anchor="middle" font-size="18" font-weight="900" fill="#94a3b8">+</text>

      <!-- M -->
      <rect x="580" y="42" width="156" height="68" rx="12" fill="#fce7f3" stroke="#f472b6"/>
      <text x="658" y="64" text-anchor="middle" font-size="13" font-weight="900" fill="#9d174d">M（修飾語：時・場所）</text>
      <text x="658" y="83" text-anchor="middle" font-size="11" font-weight="700" fill="#be185d">副詞・前置詞＋名詞</text>
      <text x="658" y="100" text-anchor="middle" font-size="10" fill="#db2777">very well / at school</text>
    </svg>`;
  }

  return {
    getPosSvg,
    getSentenceBlueprintSvg
  };
})();
