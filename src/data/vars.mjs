// コマンド内で使えるプレースホルダ変数。コマンド文字列に `$target_ip` のように書くと、
// ページ上部のバーで入力した値へ非破壊的に置き換わる（localStorage に保存され全ページで共有）。
// ここに1行足すだけで、新しい変数がバーとコマンド置換に反映される。
export const vars = [
  { key: 'target_ip',     label: 'Target IP',     def: '10.10.10.10' },
  { key: 'target_port',   label: 'Target Port',   def: '80' },
  { key: 'target_domain', label: 'Target Domain', def: 'target.htb' },
  { key: 'local_ip',      label: 'Local IP',      def: '10.10.14.1' },
  { key: 'local_port',    label: 'Local Port',    def: '4444' },
];
