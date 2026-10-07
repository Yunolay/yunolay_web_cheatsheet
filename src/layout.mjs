// ページ本文を完全な HTML ページに包む。相対パスは slug の階層から算出するので、
// サブディレクトリに置いても file:// で開いてもリンク・アセットが壊れない。
import { esc } from './lib.mjs';
import { nav } from './data/nav.mjs';
import { vars } from './data/vars.mjs';

const prefixFor = (slug) => '../'.repeat(slug.split('/').length - 1);

const navHtml = (slug, prefix) => nav.map((group) => `
    <div class="nav-group">
      <p class="nav-title">${esc(group.title)}</p>
      <ul>${group.items.map((i) => {
        const current = i.slug === slug;
        return `<li><a href="${prefix}${i.slug}.html"${current ? ' aria-current="page"' : ''}>${esc(i.label)}</a></li>`;
      }).join('')}</ul>
    </div>`).join('');

const varBarHtml = () => `
  <form class="varbar" id="varbar" autocomplete="off">
    <span class="varbar-label">vars</span>
    ${vars.map((v) => `
    <label class="varbar-field">
      <span>${esc(v.label)}</span>
      <input type="text" data-var-input="${esc(v.key)}" placeholder="${esc(v.def)}" spellcheck="false">
    </label>`).join('')}
    <button type="button" class="varbar-reset" id="varReset">reset</button>
  </form>`;

const tocHtml = (toc) => (toc.length < 2 ? '' : `
  <nav class="toc" aria-label="On this page">
    <p class="toc-title">On this page</p>
    <ul>${toc.map((h) => `<li><a href="#${esc(h.id)}">${esc(h.text)}</a></li>`).join('')}</ul>
  </nav>`);

export function layout({ page, bodyHtml, toc, config }) {
  const slug = page.slug;
  const prefix = prefixFor(slug);
  const title = `${page.title} · ${config.title}`;
  const crumbTrail = slug.includes('/') ? slug.split('/')[0] : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(page.description || config.tagline)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Noto+Sans+JP:wght@400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${prefix}assets/css/styles.css">
<link rel="icon" href="${prefix}assets/favicon.svg" type="image/svg+xml">
</head>
<body data-prefix="${prefix}">
<a class="skip-link" href="#main">Skip to content</a>

<header class="site-header">
  <a class="brand" href="${prefix}overview.html"><span class="brand-bracket">[</span>${esc(config.title)}<span class="brand-bracket">]</span></a>
  <nav class="site-top">
    <a href="${esc(config.homeUrl)}" target="_blank" rel="noopener">yunolay.com ↗</a>
    <a href="${esc(config.social.github)}" target="_blank" rel="noopener">GitHub ↗</a>
  </nav>
  <button type="button" class="nav-toggle" id="navToggle" aria-label="Menu" aria-expanded="false">≡</button>
</header>

<div class="layout">
  <aside class="sidebar" id="sidebar">
    <nav aria-label="Pages">${navHtml(slug, prefix)}</nav>
  </aside>

  <main id="main">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="${prefix}overview.html">Home</a><span aria-hidden="true">/</span>${crumbTrail ? `<span class="crumb-dir">${esc(crumbTrail)}</span><span aria-hidden="true">/</span>` : ''}<span aria-current="page">${esc(page.title)}</span>
    </nav>

    <header class="page-head">
      <p class="eyebrow"><span class="prompt">$</span> ${esc(page.eyebrow || 'cat ' + slug + '.md')}</p>
      <h1>${esc(page.title)}</h1>
      ${page.lead ? `<p class="lead">${esc(page.lead)}</p>` : ''}
    </header>

    ${varBarHtml()}

    <article class="content">
${bodyHtml}
    </article>

    <footer class="page-foot">
      <p>Educational pentest / CTF reference. Use only on systems you are authorized to test.</p>
      <p><a href="${esc(config.homeUrl)}" target="_blank" rel="noopener">yunolay.com</a> · <a href="${esc(config.social.github)}" target="_blank" rel="noopener">GitHub</a> · <a href="${esc(config.social.coffee)}" target="_blank" rel="noopener">Buy me a coffee</a></p>
    </footer>
  </main>

  <aside class="toc-rail">${tocHtml(toc)}</aside>
</div>

<div class="nav-backdrop" id="navBackdrop" hidden></div>
<script src="${prefix}assets/js/app.js" defer></script>
</body>
</html>`;
}
