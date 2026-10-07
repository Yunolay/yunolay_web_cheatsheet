// チートシート全ページ共通のクライアントスクリプト。
// 旧実装（要素ごとの addEventListener・固定回数ループ・破壊的 replace）を置き換える。
// 役割: (1) 変数の値を全 [data-var] に反映（非破壊・localStorage で全ページ共有）
//       (2) コマンドのコピー（イベント委譲）
//       (3) モバイルのサイドバー開閉
(() => {
  'use strict';
  const STORE_KEY = 'yws.vars';

  // ---- 変数の状態 -----------------------------------------------------------
  const load = () => {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; }
    catch { return {}; }
  };
  const save = (state) => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* private mode */ }
  };
  const state = load();

  // 値が入っている変数だけ、全ページの該当 span を書き換える。
  // span には data-default を保持し、空入力時は既定値に戻せる（非破壊）。
  const applyVar = (key) => {
    const value = state[key];
    document.querySelectorAll(`[data-var="${CSS.escape(key)}"]`).forEach((el) => {
      if (!el.dataset.default) el.dataset.default = el.textContent;
      el.textContent = (value && value.length) ? value : el.dataset.default;
      el.classList.toggle('is-set', !!(value && value.length));
    });
  };

  const applyAll = () => Object.keys(seenKeys).forEach(applyVar);

  // ページに実在する変数キーを収集（存在しない要素を触らない）。
  const seenKeys = {};
  document.querySelectorAll('[data-var]').forEach((el) => { seenKeys[el.dataset.var] = true; });

  // 入力欄を初期化 & 監視。
  document.querySelectorAll('[data-var-input]').forEach((input) => {
    const key = input.dataset.varInput;
    if (state[key]) input.value = state[key];
    input.addEventListener('input', () => {
      state[key] = input.value.trim();
      if (!state[key]) delete state[key];
      save(state);
      applyVar(key);
    });
  });
  applyAll();

  // reset: 全変数を既定値へ。
  const resetBtn = document.getElementById('varReset');
  if (resetBtn) resetBtn.addEventListener('click', () => {
    Object.keys(state).forEach((k) => delete state[k]);
    save(state);
    document.querySelectorAll('[data-var-input]').forEach((i) => { i.value = ''; });
    applyAll();
  });

  // ---- コピー（イベント委譲：ボタンが何個でも1個でも動く） ------------------
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.cmd-copy');
    if (!btn) return;
    const text = btn.closest('.cmd')?.querySelector('.cmd-text')?.innerText
      .replace(/^\s*\$\s?/, '').trim();
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      btn.classList.add('is-copied');
      btn.textContent = 'copied';
      setTimeout(() => { btn.classList.remove('is-copied'); btn.textContent = 'copy'; }, 1200);
    }).catch(() => { btn.textContent = 'failed'; });
  });

  // ---- モバイルのサイドバー開閉 ---------------------------------------------
  const toggle = document.getElementById('navToggle');
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('navBackdrop');
  const setNav = (open) => {
    sidebar.classList.toggle('is-open', open);
    backdrop.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  };
  if (toggle) {
    toggle.addEventListener('click', () => setNav(!sidebar.classList.contains('is-open')));
    backdrop.addEventListener('click', () => setNav(false));
    sidebar.addEventListener('click', (e) => { if (e.target.tagName === 'A') setNav(false); });
  }
})();
