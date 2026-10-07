// 左サイドのナビゲーション構造。slug はページファイルの slug と一致させる。
// サブディレクトリは slug に '/' を含めるだけ（例: 'web_attack/sql_injection'）。
export const nav = [
  {
    title: 'Start here',
    items: [
      { slug: 'overview', label: 'Overview' },
      { slug: 'basic_enumeration', label: 'Basic Enumeration' },
      { slug: 'shell', label: 'Shells' },
      { slug: 'troubleshoot', label: 'Troubleshoot' },
    ],
  },
  {
    title: 'Web Attacks',
    items: [
      { slug: 'web_attack/web_attack', label: 'Overview' },
      { slug: 'web_attack/sql_injection', label: 'SQL Injection' },
      { slug: 'web_attack/cross_site_scripting', label: 'XSS' },
      { slug: 'web_attack/os_command_injection', label: 'OS Command Injection' },
      { slug: 'web_attack/local_file_inclusion', label: 'LFI' },
      { slug: 'web_attack/remote_file_inclusion', label: 'RFI' },
      { slug: 'web_attack/server_side_template_injection', label: 'SSTI' },
      { slug: 'web_attack/xml_external_entity', label: 'XXE' },
    ],
  },
  {
    title: 'CMS',
    items: [
      { slug: 'cms/cms', label: 'Overview' },
      { slug: 'cms/wordpress', label: 'WordPress' },
      { slug: 'cms/joomla', label: 'Joomla' },
      { slug: 'cms/grafana', label: 'Grafana' },
    ],
  },
  {
    title: 'Privilege Escalation',
    items: [
      { slug: 'linux/linux_local_privilege_escalation', label: 'Linux' },
      { slug: 'windows/windows_local_privilege_escalation', label: 'Windows' },
    ],
  },
];

// slug -> ラベル の早見表（パンくず等に使用）
export const labelOf = Object.fromEntries(
  nav.flatMap((g) => g.items.map((i) => [i.slug, i.label])),
);
