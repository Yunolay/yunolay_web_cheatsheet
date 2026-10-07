import { h2, p, cmd, note } from '../../lib.mjs';

export default {
  slug: 'cms/cms',
  title: 'CMS',
  eyebrow: 'whatweb http://$target_ip',
  lead: 'Content management systems have known structures and well-documented flaws. Identify the CMS and version, then target it.',
  body: [
    h2('Identify'),
    cmd('whatweb http://$target_ip'),
    cmd('curl -s http://$target_ip | grep -iE "generator|wp-content|joomla|drupal"'),
    cmd('nmap --script http-enum -p 80,443 $target_ip'),

    h2('Per-CMS notes'),
    p('[WordPress](wordpress) — wpscan, users, plugins, themes.'),
    p('[Joomla](joomla) — joomscan, component CVEs, admin console.'),
    p('[Grafana](grafana) — version-specific path traversal, datasource pivoting.'),

    h2('Generic approach'),
    p('Find the version → search for known CVEs/exploits → check default/weak admin credentials → look for authenticated code execution (theme/plugin editor, template upload).'),
    cmd('searchsploit <cms> <version>'),
    note('Keep enumeration authenticated-vs-unauthenticated separate: many CMS RCEs require a valid admin login you must obtain first.'),
  ],
};
