import { h2, h3, p, cmd, code, note } from '../lib.mjs';

export default {
  slug: 'troubleshoot',
  title: 'Troubleshoot',
  eyebrow: 'why is this not working',
  lead: 'Common “it should work but doesn’t” situations during enumeration and exploitation, and how to unstick them.',
  body: [
    h2('Can’t reach the target'),
    p('Connected to the right network/VPN? Is the host actually up?'),
    cmd('ping -c 2 $target_ip'),
    cmd('sudo nmap -sn $target_ip', { note: 'host discovery only' }),
    note('HTB/VPN hosts usually drop ICMP — add `-Pn` to nmap rather than assuming the box is down.'),

    h2('Reverse shell won’t connect back'),
    p('Checklist: listener on the right interface/port, payload points to your **VPN** IP (`tun0`), outbound port not filtered.'),
    cmd('ip a show tun0', { note: 'confirm your $local_ip' }),
    cmd('sudo nc -lvnp $local_port'),
    p('Try a common-egress port if yours is blocked: 443, 80, 53.'),

    h2('ffuf/gobuster flooded with results'),
    p('Filter the baseline response — by size, words, or lines.'),
    cmd('ffuf -u http://$target_ip/FUZZ -w wordlist.txt -ac', { note: 'auto-calibrate' }),
    cmd('ffuf -u http://$target_ip/FUZZ -w wordlist.txt -fs 1234', { note: 'filter exact size' }),

    h2('Shell is dumb (no tab/arrows, Ctrl-C kills it)'),
    p('Upgrade the TTY — full steps on [Shells](shell).'),
    cmd('python3 -c \'import pty; pty.spawn("/bin/bash")\''),
    cmd('stty raw -echo; fg'),

    h2('“Permission denied” running a downloaded script'),
    cmd('chmod +x ./script.sh && ./script.sh'),
    p('Noexec `/tmp`? Run it another way:'),
    code('bash script.sh        # for shell scripts\ncp script /dev/shm/ && chmod +x /dev/shm/script', 'bash'),

    h2('curl HTTPS / cert errors'),
    cmd('curl -sk https://$target_ip/', { note: '-k ignores cert validation' }),

    h2('Clock skew (Kerberos / AD)'),
    p('`KRB_AP_ERR_SKEW` → sync your clock to the DC:'),
    cmd('sudo ntpdate $target_ip', { note: 'or: sudo rdate -n $target_ip' }),

    h2('Hosts file / vhost not resolving'),
    cmd('echo "$target_ip $target_domain" | sudo tee -a /etc/hosts'),
  ],
};
