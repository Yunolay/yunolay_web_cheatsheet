# Yunolay's Web CheatSheet

Pentest / CTF のコマンド・手法チートシート。**依存パッケージなし**、Node.js だけで動くデータ駆動の静的サイトジェネレータ。
配色・タイポは [yunolay.com](https://yunolay.com) に合わせてある（別ディレクトリの独立プロジェクト）。

```
node build.mjs     # src/ から dist/cheatsheet/ を生成（整合性チェック付き）
node preview.mjs   # http://localhost:8080/cheatsheet/ で確認（埋まってたら自動で次のポート）
```

出力先は `site.config.mjs` の `base`（既定 `'cheatsheet'`）で決まり、`dist/cheatsheet/` 配下に生成される。
→ 公開 URL は **`https://yunolay.com/cheatsheet/`** のようにサブパスになる。

公開は `dist/cheatsheet/` の中身を、サーバの `public_html/cheatsheet/` に置くだけ：

```
scp -r dist/cheatsheet xserver:~/yunolay.com/public_html/
```

相対パスで組んでいるので、サブパスに置いても `file://` で開いても壊れない。
ルート直下に出したいときは `base` を `''` にする（`dist/` 直下に生成）。

## 構成

```
site.config.mjs          サイト名・リンクなどの設定
src/
  data/
    vars.mjs             コマンド中の $変数（Target IP 等）の定義
    nav.mjs              左サイドのナビゲーション構造
  pages/                 1ファイル = 1ページ（サブフォルダ可）
    overview.mjs
    web_attack/sql_injection.mjs
    ...
  lib.mjs                ページ記述ヘルパー（h2/p/cmd/code/note…）と描画
  layout.mjs             HTML シェル（ヘッダ・サイドバー・変数バー・目次）
  static/                そのまま dist/cheatsheet/ にコピーされる（CSS / JS / favicon）
build.mjs / preview.mjs
dist/cheatsheet/         生成物（.gitignore 推奨）
```

## 旧実装から変わったところ

- コマンドは **データ**（`cmd('nmap ... $target_ip')`）として書く。HTML・JS を手書きしない。
- 変数置換は **1本の共有JS**（`src/static/assets/js/app.js`）に集約。
  イベント委譲なので、ページ内のコマンドが 1 個でも 1000 個でも同じコードで動く
  （旧実装のような `commandText1..100` の固定ループ・ID重複・`null` 例外はもう無い）。
- 置換は **非破壊**。変数バーに入れた値は `localStorage` に保存され、全ページで共有。空にすれば既定値に戻る。
- コピーボタン・目次・パンくず・サイドバーの現在地表示は全部 **自動生成**。

## コンテンツの足し方（これをやっても壊れない）

### ページを1枚足す

1. `src/pages/` に `foo.mjs` を作る（サブフォルダに置くなら `src/pages/bar/foo.mjs` → URL は `/bar/foo.html`）：

   ```js
   import { h2, h3, p, cmd, code, note } from '../lib.mjs';   // サブフォルダなら '../../lib.mjs'
   export default {
     slug: 'foo',                 // サブフォルダなら 'bar/foo'
     title: 'Foo',
     eyebrow: 'cat foo.md',       // 見出し上の緑のプロンプト行（任意）
     lead: '1行の説明（任意）',
     body: [
       h2('Section'),
       p('段落。`inline code` と [internal link](overview) / [external ↗](https://example.com) が書ける。'),
       cmd('some-tool $target_ip -p $target_port', { note: '右肩の補足（任意）' }),
       code('出力例やペイロード（コピー対象外）', 'bash'),
       note('青いヒント枠'),
     ],
   };
   ```

2. `src/data/nav.mjs` の該当グループに `{ slug: 'foo', label: 'Foo' }` を足す（サイドバーに出る）。
3. `node build.mjs`。

### 使えるヘルパー（`src/lib.mjs`）

| ヘルパー | 用途 |
|---|---|
| `h2 / h3 / h4(text)` | 見出し（`h2` は右の目次にも載る） |
| `p(text)` | 段落。`` `code` ``・`[label](slug または URL)` が使える |
| `ul([...])` | 箇条書き |
| `cmd(command, { note })` | コピーできるコマンド行。`$変数` は自動で置換対象になる |
| `code(text, lang)` | コピー対象外のコード/出力/ペイロード枠 |
| `note(text) / warn(text)` | ヒント枠（青 / 赤） |

### 変数を増やす

`src/data/vars.mjs` に1行足すだけ。変数バーの入力欄とコマンド置換に自動反映される。

```js
{ key: 'wordlist', label: 'Wordlist', def: '/usr/share/wordlists/rockyou.txt' },
```

### ビルドが守ってくれること

`node build.mjs` は生成前にチェックし、問題があれば **壊れた HTML を出さずにエラーで停止**する：

- `slug` / `title` / `body` が無い、`body` が配列でない
- `slug` の重複
- （警告）nav にあるのにページが無い／ページがあるのに nav 未登録
- （警告）`vars.mjs` に無い `$…_ip` のような変数をコマンドで使っている

---

教育・学習目的の pentest/CTF リファレンス。**許可された対象にのみ使用すること。**
```
