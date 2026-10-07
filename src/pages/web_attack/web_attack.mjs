import { h2, h3, p, cmd, note } from '../../lib.mjs';

export default {
  slug: 'web_attack/web_attack',
  title: 'Web Attacks',
  eyebrow: 'cat web_attack/README.md',
  lead: 'Methodology and jump-off point for the common web vulnerability classes.',
  body: [
    h2('Approach'),
    p('Map the app first: every input, parameter, header, cookie and file-upload is an attack surface. Note the stack (language, framework, DB, server) — it decides which payloads make sense.'),
    p('Proxy everything through Burp or `caido` so you can replay and tamper requests.'),
    cmd('ffuf -u "http://$target_ip/page?FUZZ=test" -w /usr/share/seclists/Discovery/Web-Content/burp-parameter-names.txt -t 50 -ac', { note: 'find hidden params' }),

    h2('Vulnerability classes'),
    p('[SQL Injection](sql_injection) — database query manipulation.'),
    p('[Cross-Site Scripting (XSS)](cross_site_scripting) — inject JS into other users’ pages.'),
    p('[OS Command Injection](os_command_injection) — run system commands via the app.'),
    p('[Local File Inclusion (LFI)](local_file_inclusion) — read/execute local files.'),
    p('[Remote File Inclusion (RFI)](remote_file_inclusion) — include a remote file.'),
    p('[Server-Side Template Injection (SSTI)](server_side_template_injection) — abuse template engines.'),
    p('[XML External Entity (XXE)](xml_external_entity) — abuse XML parsers.'),

    note('Reference methodology: [PortSwigger Web Security Academy](https://portswigger.net/web-security) · [OWASP Testing Guide](https://owasp.org/www-project-web-security-testing-guide/) · [HackTricks](https://book.hacktricks.xyz/).'),
  ],
};
