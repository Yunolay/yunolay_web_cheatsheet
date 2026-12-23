# Yunolay's Web CheatSheet

> [!IMPORTANT]
> **This project has moved to [yunolay.com/cheatsheet](https://yunolay.com/cheatsheet/).**
>
> The cheatsheet is now maintained directly on yunolay.com, which has more pages and newer content.
> This repository is kept as a reference for the original static site generator and no longer reflects the live site.

A command and technique cheatsheet for pentesting and CTFs, built with a small data-driven static site generator. It needs only Node.js and has **no package dependencies**.

## Running it locally

```
node build.mjs     # generate dist/cheatsheet/ from src/ (with consistency checks)
node preview.mjs   # serve at http://localhost:8080/cheatsheet/ (tries the next port if busy)
```

The output directory is set by `base` in `site.config.mjs` (default: `'cheatsheet'`). Set it to `''` to generate directly into `dist/`. All links are relative, so the output works from a subpath or over `file://`.

> [!WARNING]
> Do not deploy this build to `yunolay.com/cheatsheet/`. It would overwrite newer live pages with the older versions in this repository.

## Features

- **Commands are data.** Write `cmd('nmap ... $target_ip')` instead of hand-written HTML and JavaScript.
- **Shared variables.** Values entered in the variable bar (target IP, port, and so on) are filled into every command, saved in `localStorage`, and shared across pages. Clear a field to restore its default.
- **Generated UI.** Copy buttons, tables of contents, breadcrumbs, and the current page in the sidebar are generated automatically.

## Project structure

```
site.config.mjs          Site name, links, and other settings
src/
  data/
    vars.mjs             Definitions of the $variables used in commands
    nav.mjs              Sidebar navigation
  pages/                 One file per page (subfolders allowed)
  lib.mjs                Page helpers (h2/p/cmd/code/note...) and rendering
  layout.mjs             HTML shell (header, sidebar, variable bar, table of contents)
  static/                Copied as is to dist/cheatsheet/ (CSS, JS, favicon)
build.mjs                Site generator
preview.mjs              Local preview server
dist/                    Generated output (git-ignored)
```

## Adding content

### Add a page

1. Create `src/pages/foo.mjs`. For a subfolder, `src/pages/bar/foo.mjs` becomes `/bar/foo.html`.

   ```js
   import { h2, p, cmd, code, note } from '../lib.mjs';   // '../../lib.mjs' from a subfolder
   export default {
     slug: 'foo',                 // 'bar/foo' in a subfolder
     title: 'Foo',
     eyebrow: 'cat foo.md',       // green prompt line above the title (optional)
     lead: 'One-line description (optional)',
     body: [
       h2('Section'),
       p('Supports `inline code`, [internal links](overview), and [external links](https://example.com).'),
       cmd('some-tool $target_ip -p $target_port', { note: 'Side note (optional)' }),
       code('Sample output or payload', 'bash'),
       note('A blue hint box'),
     ],
   };
   ```

2. Add `{ slug: 'foo', label: 'Foo' }` to a group in `src/data/nav.mjs`.
3. Run `node build.mjs`.

### Page helpers

| Helper | Purpose |
|---|---|
| `h2 / h3 / h4(text)` | Headings (`h2` also appears in the table of contents) |
| `p(text)` | Paragraph; supports `` `code` `` and `[label](slug or URL)` |
| `ul([...])` | Bulleted list |
| `cmd(command, { note })` | Copyable command; `$variables` are substituted automatically |
| `code(text, lang)` | Code, output, or payload block without a copy button |
| `note(text) / warn(text)` | Callout box (blue / red) |

### Add a variable

Add one line to `src/data/vars.mjs`. It then appears in the variable bar and is substituted in commands.

```js
{ key: 'wordlist', label: 'Wordlist', def: '/usr/share/wordlists/rockyou.txt' },
```

### Build checks

The build stops with an error, without writing broken HTML, if:

- a page is missing `slug`, `title`, or `body`, or `body` is not an array
- two pages share the same `slug`

It prints a warning if:

- a navigation entry has no page, or a page is not in the navigation
- a command uses an undefined variable whose name ends in `_ip`, `_port`, `_domain`, `_host`, `_url`, or `_name`

## Disclaimer

For educational use in pentesting and CTFs. **Use it only against systems you are authorized to test.**
