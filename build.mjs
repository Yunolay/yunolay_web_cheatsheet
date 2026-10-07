// 依存パッケージなし。`node build.mjs` で src/ から dist/ を生成する。
// 後からページ/コマンドを足しても壊れないよう、生成前に整合性チェックして
// 問題があれば「壊れた HTML を出さずに」エラーで止まる。
import { readdir, readFile, writeFile, mkdir, rm, cp, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import config from './site.config.mjs';
import { layout } from './src/layout.mjs';
import { renderBody, outline } from './src/lib.mjs';
import { vars } from './src/data/vars.mjs';
import { nav, labelOf } from './src/data/nav.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(root, 'src');
const DIST = path.join(root, 'dist');
// 出力先は dist/<base>/（base が空ならルート直下）。
const OUT = config.base ? path.join(DIST, config.base) : DIST;
const PAGES_DIR = path.join(SRC, 'pages');

const errors = [];
const warnings = [];
const VAR_KEYS = new Set(vars.map((v) => v.key));

// ---- src/pages 以下の .mjs を再帰的に集める -------------------------------
async function collectPageFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...await collectPageFiles(full));
    else if (entry.name.endsWith('.mjs')) out.push(full);
  }
  return out;
}

// ---- 1 ページを検証する ----------------------------------------------------
function validatePage(page, file) {
  const where = path.relative(root, file);
  if (!page || typeof page !== 'object') { errors.push(`${where}: default export がページオブジェクトではありません`); return; }
  if (!page.slug) errors.push(`${where}: slug がありません`);
  if (!page.title) errors.push(`${where}: title がありません`);
  if (!Array.isArray(page.body)) { errors.push(`${where}: body は配列である必要があります`); return; }

  // コマンド内の $変数 が vars.mjs に定義されているか
  for (const node of page.body) {
    if (node?.t === 'cmd' && typeof node.command === 'string') {
      for (const m of node.command.matchAll(/\$([a-zA-Z_][a-zA-Z0-9_]*)/g)) {
        // $1 など bash の位置変数や、定義済みの変数以外で “いかにも変数名” のものを警告
        if (!VAR_KEYS.has(m[1]) && /_(ip|port|domain|host|url|name)$/.test(m[1])) {
          warnings.push(`${where}: 未定義の変数 "$${m[1]}" があります（vars.mjs に無い）`);
        }
      }
    }
  }
}

async function build() {
  // クリーン（dist/<base>/ だけを消す。dist 直下の他の成果物は残す）
  if (existsSync(OUT)) await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });

  // ページ読み込み
  const files = await collectPageFiles(PAGES_DIR);
  const pages = [];
  const bySlug = new Map();
  for (const file of files) {
    let mod;
    try { mod = await import(pathToFileURL(file).href); }
    catch (e) { errors.push(`${path.relative(root, file)}: 読み込み失敗 — ${e.message}`); continue; }
    const page = mod.default;
    validatePage(page, file);
    if (page?.slug) {
      if (bySlug.has(page.slug)) errors.push(`slug の重複: "${page.slug}"（${path.relative(root, file)}）`);
      bySlug.set(page.slug, page);
      pages.push(page);
    }
  }

  // nav とページの対応チェック（リンク切れを事前に検出）
  for (const group of nav) {
    for (const item of group.items) {
      if (!bySlug.has(item.slug)) warnings.push(`nav に載っているが未作成のページ: "${item.slug}"（${item.label}）`);
    }
  }
  for (const page of pages) {
    if (!(page.slug in labelOf)) warnings.push(`ページはあるが nav 未登録: "${page.slug}"（サイドバーに出ません）`);
  }

  // エラーがあれば生成せず停止
  if (errors.length) {
    console.error('\x1b[31m✗ ビルド中止（修正してください）:\x1b[0m');
    for (const e of errors) console.error('  - ' + e);
    process.exitCode = 1;
    return;
  }

  // 生成
  for (const page of pages) {
    const prefix = '../'.repeat(page.slug.split('/').length - 1);
    const bodyHtml = renderBody(page.body, prefix);
    const html = layout({ page, bodyHtml, toc: outline(page.body), config });
    const outFile = path.join(OUT, page.slug + '.html');
    await mkdir(path.dirname(outFile), { recursive: true });
    await writeFile(outFile, html, 'utf8');
  }

  // index.html は overview へリダイレクト
  if (bySlug.has('overview')) {
    await writeFile(path.join(OUT, 'index.html'),
      `<!DOCTYPE html><meta charset="utf-8"><title>${config.title}</title><meta http-equiv="refresh" content="0; url=overview.html"><link rel="canonical" href="overview.html"><a href="overview.html">overview</a>`, 'utf8');
  }

  // 静的ファイルをコピー
  const staticDir = path.join(SRC, 'static');
  if (existsSync(staticDir)) await cp(staticDir, OUT, { recursive: true });

  const rel = path.relative(root, OUT).replaceAll('\\', '/');
  console.log(`\x1b[32m✓ ${pages.length} ページを ${rel}/ に生成しました\x1b[0m`);
  if (warnings.length) {
    console.log('\x1b[33m! 警告:\x1b[0m');
    for (const w of warnings) console.log('  - ' + w);
  }
}

build().catch((e) => { console.error(e); process.exitCode = 1; });
