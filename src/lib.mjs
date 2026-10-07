// ページ定義で使うノード生成ヘルパーと、HTML への描画ロジック。
import { vars } from './data/vars.mjs';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---- ページ本文を組み立てるノード生成ヘルパー ----------------------------
// ページの body は、これらが返すオブジェクトの配列。
export const h2 = (text, id) => ({ t: 'h', level: 2, text, id });
export const h3 = (text, id) => ({ t: 'h', level: 3, text, id });
export const h4 = (text) => ({ t: 'h', level: 4, text });
export const p = (text) => ({ t: 'p', text });
export const ul = (items) => ({ t: 'ul', items });
export const note = (text) => ({ t: 'note', text });   // 補足の吹き出し
export const warn = (text) => ({ t: 'warn', text });    // 注意（赤）
// コピーできるコマンド行。opts.note で右肩に短い説明。
export const cmd = (command, opts = {}) => ({ t: 'cmd', command, note: opts.note || '' });
// コピー不要の出力例・ペイロード・コードブロック。
export const code = (text, lang = '') => ({ t: 'code', text, lang });

// ---- インライン記法: [text](slug or url) と `code` -------------------------
const inline = (text, prefix) => esc(text)
  .replace(/`([^`]+)`/g, (_, c) => `<code>${c}</code>`)
  .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, target) => {
    const ext = /^https?:/.test(target) || target.startsWith('#');
    const href = ext ? target : `${prefix}${target}.html`;
    const attr = /^https?:/.test(target) ? ' target="_blank" rel="noopener"' : '';
    return `<a href="${href}"${attr}>${label}${/^https?:/.test(target) ? ' ↗' : ''}</a>`;
  });

// ---- コマンド文字列 → 変数 span 入り HTML（非破壊置換のため span を残す） ----
const VAR_KEYS = vars.map((v) => v.key).sort((a, b) => b.length - a.length);
const DEFAULTS = Object.fromEntries(vars.map((v) => [v.key, v.def]));
const VAR_RE = new RegExp('\\$(' + VAR_KEYS.join('|') + ')(?![a-zA-Z0-9_])', 'g');

export function renderCommand(command) {
  let out = '';
  let last = 0;
  let m;
  VAR_RE.lastIndex = 0;
  while ((m = VAR_RE.exec(command))) {
    out += esc(command.slice(last, m.index));
    out += `<span class="var" data-var="${m[1]}">${esc(DEFAULTS[m[1]])}</span>`;
    last = m.index + m[0].length;
  }
  return out + esc(command.slice(last));
}

// ---- 1 ノード → HTML -------------------------------------------------------
function renderNode(node, prefix) {
  switch (node.t) {
    case 'h': {
      const id = node.id || slugify(node.text);
      return `<h${node.level} id="${esc(id)}">${inline(node.text, prefix)}</h${node.level}>`;
    }
    case 'p':
      return `<p>${inline(node.text, prefix)}</p>`;
    case 'ul':
      return `<ul>${node.items.map((i) => `<li>${inline(i, prefix)}</li>`).join('')}</ul>`;
    case 'note':
      return `<div class="callout callout-note">${inline(node.text, prefix)}</div>`;
    case 'warn':
      return `<div class="callout callout-warn">${inline(node.text, prefix)}</div>`;
    case 'code':
      return `<pre class="codeblock"${node.lang ? ` data-lang="${esc(node.lang)}"` : ''}><code>${esc(node.text)}</code></pre>`;
    case 'cmd':
      return `<div class="cmd">
  <code class="cmd-text"><span class="cmd-prompt">$</span>${renderCommand(node.command)}</code>
  ${node.note ? `<span class="cmd-note">${esc(node.note)}</span>` : ''}
  <button type="button" class="cmd-copy" aria-label="Copy command">copy</button>
</div>`;
    default:
      return '';
  }
}

export const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const renderBody = (body, prefix) => body.map((n) => renderNode(n, prefix)).join('\n');

// 本文中の h2 を集めて目次（右サイド）に使う。
export const outline = (body) => body
  .filter((n) => n.t === 'h' && n.level === 2)
  .map((n) => ({ id: n.id || slugify(n.text), text: n.text }));
