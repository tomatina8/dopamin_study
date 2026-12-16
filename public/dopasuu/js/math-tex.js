/* =========================================================
   DOPASUU (ドパスウ) TeX Math Typesetter (KaTeX + Offline Fallback)
   Converts inline math expressions across lessons, worked examples,
   glossary, and drills into TeX ($...$) for KaTeX rendering, with a
   clean CSS-fraction/radical fallback if offline before CDN cache.
   ========================================================= */
window.DopaTex = window.DopasugakuTex = (function () {
  'use strict';

  const SUP_MAP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
  const SUB_MAP = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };

  function replaceSupSub(s) {
    s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '^{' + m.split('').map(c => SUP_MAP[c] || c).join('') + '}');
    s = s.replace(/[₀₁₂₃₄₅₆₇₈₉]+/g, m => '_{' + m.split('').map(c => SUB_MAP[c] || c).join('') + '}');
    return s;
  }

  function toLatexCore(expr) {
    let s = expr.trim();
    // Normalize fullwidth operators
    s = s.replace(/＝/g, '=').replace(/＋/g, '+').replace(/−/g, '-').replace(/＜/g, '<').replace(/＞/g, '>');
    s = replaceSupSub(s);

    // Special quadratic formula pattern
    s = s.replace(/\{\s*-b\s*±\s*√\(b\^\{2\}\s*-\s*4ac\)\s*\}\s*\/\s*2a/g, '\\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}');
    s = s.replace(/\{\s*6\s*±\s*√\(36\s*-\s*16\)\s*\}\s*\/\s*2/g, '\\frac{6 \\pm \\sqrt{36 - 16}}{2}');

    // Square roots with parentheses/braces: √(...) or √{...}
    s = s.replace(/√\(([^()]+)\)/g, '\\sqrt{$1}');
    s = s.replace(/√\{([^{}]+)\}/g, '\\sqrt{$1}');
    // Simple square roots: √18, √2, √a, √x
    s = s.replace(/√([0-9]+(?:\.[0-9]+)?|[a-zA-Z]+)/g, '\\sqrt{$1}');

    // Fractions: (expr)/(expr), (expr)/token, token/(expr), token/token
    // Guard against dates or Japanese words; only match math tokens
    const tok = '(?:\\\\sqrt\\{[^{}]+\\}|[0-9]+(?:\\.[0-9]+)?(?:\\\\pi|π)?[a-zA-Z]?(?:\\^\\{[0-9]+\\})?|[a-zA-Z](?:\\^\\{[0-9]+\\}|_\\{[0-9]+\\})?)';
    // (A)/(B)
    s = s.replace(/\(([^()]+)\)\s*\/\s*\(([^()]+)\)/g, '\\frac{$1}{$2}');
    // (A)/B
    s = s.replace(new RegExp('\\(([^()]+)\\)\\s*\\/\\s*(' + tok + ')', 'g'), '\\frac{$1}{$2}');
    // A/(B)
    s = s.replace(new RegExp('(' + tok + ')\\s*\\/\\s*\\(([^()]+)\\)', 'g'), '\\frac{$1}{$2}');
    // A/B
    s = s.replace(new RegExp('(' + tok + ')\\s*\\/\\s*(' + tok + ')', 'g'), '\\frac{$1}{$2}');

    // Math symbols
    s = s.replace(/±/g, '\\pm ')
      .replace(/×/g, '\\times ')
      .replace(/÷/g, '\\div ')
      .replace(/≦/g, '\\leqq ')
      .replace(/≧/g, '\\geqq ')
      .replace(/≠/g, '\\neq ')
      .replace(/π/g, '\\pi ')
      .replace(/∠/g, '\\angle ')
      .replace(/△/g, '\\triangle ')
      .replace(/≡/g, '\\equiv ')
      .replace(/∽/g, '\\sim ')
      .replace(/⇒/g, '\\Rightarrow ')
      .replace(/∝/g, '\\propto ').replace(/Ω/g, '\\Omega ').replace(/°/g, '^\\circ ');

    return s.replace(/\s{2,}/g, ' ').trim();
  }

  // Detect math spans inside Japanese prose and wrap with $...$
  // Matches continuous math expressions that contain at least one math indicator
  // (operator, superscript, √, π, /, ±, ≦, ≧, =, ＝, ∠, △, ≡, ∽, or algebraic variable like 3x, x²)
  const MATH_SPAN_RE = /(?:[△∠]?(?:[a-zA-Z0-9.,]+|[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉]+|[√π±×÷＝=＋+−\-＜<＞>≦≧≠≡∽\/\(\)\{\}:°])(?:[ \t]*(?:[△∠]?[a-zA-Z0-9.,⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉√π±×÷＝=＋+−\-＜<＞>≦≧≠≡∽\/\(\)\{\}:°]+))*)/g;

  function isGenuineMath(seg) {
    const t = seg.trim();
    if (t.length < 2) return false;
    // Plain numbers, dates, times, versions, counters, units, labels
    if (/^[0-9.,:°%]+$/.test(t)) return false;
    if (/^\d{1,2}:\d{2}(?::\d{2})?$/.test(t)) return false;
    if (/^\d{4}[\/\-]\d{1,2}(?:[\/\-]\d{1,2})?$/.test(t)) return false;
    if (/^[A-Za-z]{2,}$/.test(t)) return false;
    if (/^(?:STEP\s*\d+|Q\d+(?:-Q?\d+)?|G\d+-U\d+|V\d+(?:\.\d+)?|OK\/NG|NG\/OK|ON\/OFF|A\/B|cm[²³]?|mm[²³]?|m[²³]?|km[²³]?|kg|g|mL|L|km\/h|m\/s|cm\/s|g\/cm³?|NG|OK)$/i.test(t)) return false;
    // Skip simple parenthesized labels like (A), (B), (1), (cm), (OK), (GDP)
    if (/^\([A-Za-z0-9]{1,6}\)$/.test(t)) return false;
    // Skip pure hyphenated ranges/codes like 1-3, 10-20, 2020-2026
    if (/^\d+\s*-\s*\d+$/.test(t)) return false;
    // Skip standalone units with superscripts like 10cm², 5m³
    if (/^\d+(?:\.\d+)?\s*(?:cm|mm|km|m)[²³]$/.test(t)) return false;
    if (/^\d+(?:\.\d+)?\s*(?:km\/h|m\/s|cm\/s|m\/min|km\/min|g\/cm[³3]?)$/i.test(t)) return false;
    // Genuine mathematical structures: roots, pi, +/-, inequalities, geometry, powers, equations
    if (/[√π±≦≧≠≡∽∠△]/.test(t)) return true;
    // Powers/subscripts on variables or digits (excluding pure units handled above)
    if (/[a-zA-Z0-9\)][⁰¹²³⁴⁵⁶⁷⁸⁹]+/.test(t)) return true;
    // Equations or multiplication/division expressions
    if (/[×÷＝=]/.test(t) && /[0-9a-zA-Z]/.test(t)) return true;
    // Fractions like 1/2, a/x, (x-1)/2 (excluding units like km/h, m/s)
    if (/[0-9a-zA-Z\)]\s*\/\s*[0-9a-zA-Z\(]/.test(t) && !/(?:km|m|cm|mm|g|kg|L|mL)\/(?:h|s|min|cm[³3]?|m[³3]?)/i.test(t)) return true;
    // Algebraic expressions with variables and operators like 2x+1, a-b, x<3
    if (/[a-zA-Z]\s*[＋+−\-＜<＞>]\s*[a-zA-Z0-9]/.test(t)) return true;
    if (/[0-9]\s*[＋+−＜<＞>]\s*[0-9a-zA-Z]/.test(t)) return true;
    if (/^[−\-][0-9a-zA-Z]/.test(t) && !/^-[0-9]+$/.test(t)) return true;
    // Parenthesized algebraic expressions like (x+2)(x-3) or (a, b) with operators/commas
    if (/\([a-zA-Z0-9+\-−,\s]+\)/.test(t) && /[+\-−,]/.test(t) && /[a-zA-Z]/.test(t)) return true;
    return false;
  }

  function autoWrapTex(text) {
    if (!text || text.indexOf('$') !== -1) return text;
    if (/^\s*\d{1,2}:\d{2}(?:\s*\/\s*\d{1,2}:\d{2})?\s*$/.test(text)) return text;
    return text.replace(MATH_SPAN_RE, (match) => {
      // Preserve leading/trailing spaces & trailing punctuation
      const lead = match.match(/^\s*/)[0];
      const trail = match.match(/\s*$/)[0];
      let core = match.trim();
      let suffix = '';
      // Detach trailing units like cm, cm², cm³, m, g
      const unitM = core.match(/(\s*(?:cm|mm|km|m|kg|g)[²³]?)$/);
      if (unitM && !/^[a-zA-Z]+$/.test(core)) {
        const withoutUnit = core.slice(0, -unitM[1].length).trim();
        if (withoutUnit) {
          core = withoutUnit;
          suffix = unitM[1];
        }
      }
      // Detach unbalanced outer parentheses if Japanese text was wrapped in ()
      while (core.startsWith('(') && !core.includes(')')) { core = core.slice(1); }
      while (core.endsWith(')') && !core.includes('(')) { core = core.slice(0, -1); }
      // Strip trailing punctuation like : or .
      const puncM = core.match(/([.,:]+)$/);
      if (puncM) {
        core = core.slice(0, -puncM[1].length);
        suffix = puncM[1] + suffix;
      }
      if (/\d{1,2}:\d{2}/.test(core) || !isGenuineMath(core)) return match;
      const latex = toLatexCore(core);
      return lead + '$' + latex + '$' + suffix + trail;
    });
  }

  // Fallback HTML renderer when KaTeX CDN is unavailable (offline)
  function renderFallbackLatex(latex) {
    let h = latex
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    // \frac{a}{b}
    let guard = 0;
    while (h.includes('\\frac{') && guard++ < 8) {
      h = h.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '<span class="m-frac"><span class="m-num">$1</span><span class="m-den">$2</span></span>');
    }
    // \sqrt{a}
    guard = 0;
    while (h.includes('\\sqrt{') && guard++ < 8) {
      h = h.replace(/\\sqrt\{([^{}]+)\}/g, '<span class="m-sqrt">√<span class="m-rad">$1</span></span>');
    }
    // Superscripts & subscripts
    h = h.replace(/\^\{([^{}]+)\}/g, '<sup>$1</sup>')
      .replace(/\^\\circ/g, '°')
      .replace(/\^([0-9a-zA-Z])/g, '<sup>$1</sup>')
      .replace(/_\{([^{}]+)\}/g, '<sub>$1</sub>')
      .replace(/_([0-9a-zA-Z])/g, '<sub>$1</sub>');
    // Symbols
    h = h.replace(/\\pm\b/g, '±')
      .replace(/\\times\b/g, '×')
      .replace(/\\div\b/g, '÷')
      .replace(/\\leqq\b/g, '≦')
      .replace(/\\geqq\b/g, '≧')
      .replace(/\\neq\b/g, '≠')
      .replace(/\\pi\b/g, 'π')
      .replace(/\\angle\b/g, '∠')
      .replace(/\\triangle\b/g, '△')
      .replace(/\\equiv\b/g, '≡')
      .replace(/\\sim\b/g, '∽')
      .replace(/\\Rightarrow\b/g, '⇒')
      .replace(/\\propto\b/g, '∝').replace(/\\Omega\b/g, 'Ω').replace(/\\circ\b/g, '°');
    return '<span class="math-tex-inline">' + h + '</span>';
  }

  function processTextNodes(root) {
    if (!root) return;
    const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION', 'BUTTON', 'HEADER', 'NAV', 'FOOTER', 'CODE', 'PRE', 'SVG', 'VIDEO', 'AUDIO']);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        let p = node.parentNode;
        while (p && p !== document.body && p !== document.documentElement) {
          if (p.namespaceURI === 'http://www.w3.org/2000/svg' || SKIP.has((p.tagName || '').toUpperCase()) || (p.getAttribute && p.getAttribute('data-no-tex') === '1') || (p.classList && (p.classList.contains('katex') || p.classList.contains('math-tex-inline') || p.classList.contains('math-tex-done') || p.classList.contains('mp4p-time') || p.classList.contains('mp4p-line-time') || p.classList.contains('mp4p-controls') || p.classList.contains('mp4p-seek-wrap') || p.classList.contains('mp4p-meta') || p.classList.contains('dopa-rank-row') || p.classList.contains('dopa-rank-modal') || p.classList.contains('hub-modal-backdrop') || p.classList.contains('unit-meta-count') || p.classList.contains('quiz-meta') || p.classList.contains('quiz-header') || p.classList.contains('step-tabs') || p.classList.contains('stat-chip') || p.classList.contains('q-badge') || p.id === 'terms-count' || p.id === 'drill-count' || p.id === 'unit-badge-label' || p.id === 'terms-pool-badge'))) {
            return NodeFilter.FILTER_REJECT;
          }
          p = p.parentNode;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) nodes.push(n);

    const hasKatex = typeof window.katex !== 'undefined' && typeof window.katex.renderToString === 'function';

    for (const textNode of nodes) {
      const orig = textNode.nodeValue;
      const wrapped = autoWrapTex(orig);
      if (wrapped === orig && orig.indexOf('$') === -1) continue;

      const frag = document.createDocumentFragment();
      const parts = wrapped.split(/(\$\$[^$]+\$\$|\$[^$]+\$)/g);
      let changed = false;
      for (const part of parts) {
        if (!part) continue;
        if ((part.startsWith('$$') && part.endsWith('$$')) || (part.startsWith('$') && part.endsWith('$'))) {
          const isDisplay = part.startsWith('$$');
          const latex = part.slice(isDisplay ? 2 : 1, isDisplay ? -2 : -1).trim();
          const span = document.createElement(isDisplay ? 'div' : 'span');
          span.className = isDisplay ? 'math-tex-block math-tex-done' : 'math-tex-wrap math-tex-done';
          span.dataset.texSrc = latex;
          span.dataset.texDisplay = isDisplay ? '1' : '0';
          if (hasKatex) {
            try {
              span.innerHTML = window.katex.renderToString(latex, {
                displayMode: isDisplay,
                throwOnError: false,
                strict: false
              });
            } catch (e) {
              span.innerHTML = renderFallbackLatex(latex);
            }
          } else {
            span.innerHTML = renderFallbackLatex(latex);
          }
          frag.appendChild(span);
          changed = true;
        } else {
          frag.appendChild(document.createTextNode(part));
        }
      }
      if (changed && textNode.parentNode) {
        textNode.parentNode.replaceChild(frag, textNode);
      }
    }
  }

  function typeset(root) {
    try {
      processTextNodes(root || document.body);
    } catch (e) {}
  }

  function retypesetAll() {
    if (typeof window.katex === 'undefined' || typeof window.katex.renderToString !== 'function') return;
    document.querySelectorAll('.math-tex-done[data-tex-src]').forEach(el => {
      if (el.querySelector('.katex')) return;
      try {
        el.innerHTML = window.katex.renderToString(el.dataset.texSrc, {
          displayMode: el.dataset.texDisplay === '1',
          throwOnError: false,
          strict: false
        });
      } catch (e) {}
    });
  }

  return {
    typeset: typeset,
    retypesetAll: retypesetAll,
    autoWrapTex: autoWrapTex,
    toLatexCore: toLatexCore
  };
})();

(function autoInitDopaTex() {
  function run() {
    if (!window.DopaTex) return;
    window.DopaTex.typeset(document.body);
    if (typeof MutationObserver === 'undefined' || window.__dopaTexObserved) return;
    window.__dopaTexObserved = true;
    let timer = null;
    const pending = new Set();
    const obs = new MutationObserver((muts) => {
      for (const m of muts) {
        if (m.type === 'childList' && m.addedNodes && m.addedNodes.length) {
          if (m.target && m.target.nodeType === 1) pending.add(m.target);
        }
      }
      if (!pending.size) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        const list = Array.from(pending);
        pending.clear();
        list.forEach(el => { if (document.body.contains(el)) window.DopaTex.typeset(el); });
      }, 40);
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
