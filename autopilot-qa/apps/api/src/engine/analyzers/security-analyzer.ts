import * as cheerio from 'cheerio';
import { Issue } from 'types';

export function analyze(page: { url: string; html: string; headers: Record<string, string> }): Issue[] {
  const issues: Issue[] = [];
  const $ = cheerio.load(page.html);

  // HTTPS check
  if (!page.url.startsWith('https://')) {
    issues.push({
      category: 'security',
      severity: 'critical',
      title: 'Insecure URL Found',
      description: `Page at ${page.url} is not serving content over HTTPS. This exposes user data to man-in-the-middle attacks.`,
      id: crypto.randomUUID(),
      scan_id: '',
      page_id: '',
      created_at: new Date().toISOString()
    });
  }

  // Security Headers
  const checkHeader = (header: string, name: string) => {
     const h = Object.keys(page.headers).find(k => k.toLowerCase() === header.toLowerCase());
     if (!h) {
        issues.push({
          category: 'security',
          severity: 'medium',
          title: `Missing ${name} Header`,
          description: `The ${header} security header is not present. This header protects against various attacks including ${name === 'CSP' ? 'XSS' : 'Clickjacking'}.`,
          id: crypto.randomUUID(),
          scan_id: '',
          page_id: '',
          created_at: new Date().toISOString()
        });
     }
  };

  checkHeader('Content-Security-Policy', 'CSP');
  checkHeader('X-Frame-Options', 'Clickjacking Protection');
  checkHeader('X-Content-Type-Options', 'MIME Sniffing Protection');
  checkHeader('Strict-Transport-Security', 'HSTS');
  checkHeader('Referrer-Policy', 'Referrer Leak Mitigation');

  // Mixed Content
  $('img, script, link').each((i, el) => {
     const src = $(el).attr('src') || $(el).attr('href');
     if (src && src.startsWith('http://') && page.url.startsWith('https://')) {
        issues.push({
          category: 'security',
          severity: 'critical',
          title: 'Mixed Content Detected',
          description: `The HTTPS page is loading an insecure asset from ${src}, which will cause browsers to display a warning.`,
          id: crypto.randomUUID(),
          scan_id: '',
          page_id: '',
          created_at: new Date().toISOString()
        });
     }
  });

  // Sensitive paths in links
  const sensitivePaths = ['.env', '.git', 'admin', 'wp-admin', 'config.php'];
  $('a').each((i, el) => {
     const href = $(el).attr('href');
     if (href && sensitivePaths.some(p => href.includes(p))) {
        issues.push({
           category: 'security',
           severity: 'high',
           title: 'Exposed Sensitive Paths',
           description: `Website links found that appear to lead to a sensitive path or directory: ${href}. Review these to ensure no private information is exposed.`,
           id: crypto.randomUUID(),
           scan_id: '',
           page_id: '',
           created_at: new Date().toISOString()
        });
     }
  });

  return issues;
}
