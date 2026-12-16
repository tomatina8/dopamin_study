/* =========================================================
   DopaTex (V1.11) - 明示的な $...$ 数式のみKaTeX変換（通常文・化学式・UI数値の誤変換を防止）
   ========================================================= */
window.DopaTex = window.DopasugakuTex = (function () {
  'use strict';

  function renderFallbackLatex(latex) {
    let h = latex.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    let guard = 0;
    while (h.includes('\\frac{') && guard++ < 8) {
      h = h.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '<span class="m-frac"><span class="m-num">$1</span><span class="m-den">$2</span></span>');
    }
    guard = 0;
    while (h.includes('\\sqrt{') && guard++ < 8) {
      h = h.replace(/\\sqrt\{([^{}]+)\}/g, '<span class="m-sqrt">√<span class="m-rad">$1</span></span>');
    }
    h = h.replace(/\^\{([^{}]+)\}/g, '<sup>$1</sup>')
      .replace(/\^\\circ/g, '°')
      .replace(/\^([0-9a-zA-Z])/g, '<sup>$1</sup>')
      .replace(/_\{([^{}]+)\}/g, '<sub>$1</sub>')
      .replace(/_([0-9a-zA-Z])/g, '<sub>$1</sub>')
      .replace(/\\pm\b/g, '±')
      .replace(/\\times\b/g, '×')
      .replace(/\\div\b/g, '÷')
      .replace(/\\leqq\b/g, '≦')
      .replace(/\\geqq\b/g, '≧')
      .replace(/\\neq\b/g, '≠')
      .replace(/\\pi\b/g, 'π')
      .replace(/\\circ\b/g, '°');
    return '<span class="math-tex-inline">' + h + '</span>';
  }

  function processTextNodes(root) {
    if (!root) return;
    const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION', 'BUTTON', 'CODE', 'PRE', 'SVG', 'VIDEO', 'AUDIO']);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || node.nodeValue.indexOf('$') === -1) return NodeFilter.FILTER_REJECT;
        let p = node.parentNode;
        while (p && p !== document.body && p !== document.documentElement) {
          if (p.namespaceURI === 'http://www.w3.org/2000/svg' || SKIP.has((p.tagName || '').toUpperCase()) || (p.getAttribute && p.getAttribute('data-no-tex') === '1') || (p.classList && (p.classList.contains('katex') || p.classList.contains('math-tex-done')))) {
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
    if (!nodes.length) return;

    const hasKatex = typeof window.katex !== 'undefined' && typeof window.katex.renderToString === 'function';
    for (const textNode of nodes) {
      const orig = textNode.nodeValue;
      const parts = orig.split(/(\$\$[^$]+\$\$|\$[^$]+\$)/g);
      if (parts.length <= 1) continue;
      const frag = document.createDocumentFragment();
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
              span.innerHTML = window.katex.renderToString(latex, { displayMode: isDisplay, throwOnError: false, strict: false });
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
      if (changed && textNode.parentNode) textNode.parentNode.replaceChild(frag, textNode);
    }
  }

  function typeset(root) { try { processTextNodes(root || document.body); } catch (e) {} }
  function retypesetAll() {
    if (typeof window.katex === 'undefined' || typeof window.katex.renderToString !== 'function') return;
    document.querySelectorAll('.math-tex-done[data-tex-src]').forEach(el => {
      if (el.querySelector('.katex')) return;
      try {
        el.innerHTML = window.katex.renderToString(el.dataset.texSrc, { displayMode: el.dataset.texDisplay === '1', throwOnError: false, strict: false });
      } catch (e) {}
    });
  }
  return { typeset, retypesetAll, autoWrapTex: (t) => t, toLatexCore: (t) => t };
})();
