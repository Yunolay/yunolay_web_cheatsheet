// サイト全体の設定。ここを書き換えて `node build.mjs` で dist/ を再生成する。
export default {
  title: "Yunolay's Web CheatSheet",
  tagline: 'Pentest / CTF command & technique cheatsheet',
  // 出力を dist/<base>/ 配下に生成する（公開 URL が …/cheatsheet/ 以下になる）。
  // ルート直下に出したいときは '' にする。リンクは全て相対なので base を変えても壊れない。
  base: 'cheatsheet',
  // yunolay.com 側からリンクする想定。公開URL（GitHub Pages など）に合わせて変更。
  origin: 'https://yunolay.com/cheatsheet',
  homeUrl: 'https://yunolay.com',
  social: {
    github: 'https://github.com/Yunolay',
    x: 'https://x.com/Yunolay',
    coffee: 'https://www.buymeacoffee.com/yunolay0704',
  },
};
