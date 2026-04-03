import { chromium, Browser, Page } from 'playwright';
import axios from 'axios';
import * as cheerio from 'cheerio';
import { URL } from 'url';
import * as https from 'https';

export interface ScanConfig {
  depth: number;
  max_pages: number;
  use_js: boolean;
  capture_screenshots: boolean;
  check_external: boolean;
}

export interface PageData {
  url: string;
  html: string;
  status: number;
  headers: Record<string, string>;
  response_time_ms: number;
  screenshot_path?: string;
}

export interface LinkData {
  source: string;
  target: string;
  status?: number;
  is_external: boolean;
}

export class CrawlEngine {
  private visited: Set<string> = new Set();
  private queue: { url: string; depth: number }[] = [];
  private results: PageData[] = [];
  private allLinks: LinkData[] = [];
  private browser: Browser | null = null;

  constructor(private startUrl: string, private config: ScanConfig = {
    depth: 1,
    max_pages: 5,
    use_js: true,
    capture_screenshots: true,
    check_external: false
  }) {
    this.queue.push({ url: startUrl, depth: 0 });
  }

  async start(onProgress: (msg: string) => void) {
    if (this.config.use_js) {
      try {
        this.browser = await chromium.launch({ headless: true });
      } catch (err: any) {
        console.warn(`[CrawlEngine] Playwright browser launch failed: ${err.message}. Falling back to static-only crawl.`);
        onProgress(`Browser engine unavailable: Falling back to static scanning mode.`);
        this.config.use_js = false; // Downgrade config for this run
      }
    }

    const domain = new URL(this.startUrl).hostname;

    while (this.queue.length > 0 && this.results.length < this.config.max_pages) {
      const current = this.queue.shift()!;

      if (this.visited.has(current.url)) continue;
      this.visited.add(current.url);

      onProgress(`Crawling page ${this.results.length + 1} of max ${this.config.max_pages} — ${current.url}`);

      try {
        const pageData = await this.fetchPage(current.url);
        this.results.push(pageData);

        // Extract links for next depth
        if (current.depth < this.config.depth) {
          const links = this.extractLinks(pageData.html, current.url);
          links.forEach(link => {
            const isExternal = new URL(link, current.url).hostname !== domain;

            this.allLinks.push({
              source: current.url,
              target: link,
              is_external: isExternal
            });

            if (!isExternal && !this.visited.has(link)) {
              this.queue.push({ url: link, depth: current.depth + 1 });
            }
          });
        }
      } catch (err: any) {
        console.error(`Error crawling ${current.url}:`, err.message);
      }
    }

    if (this.browser) await this.browser.close();

    return {
      pages: this.results,
      allLinks: this.allLinks
    };
  }

  private async fetchPage(url: string): Promise<PageData> {
    const startTime = Date.now();

    if (this.config.use_js && this.browser) {
      try {
        const page = await this.browser.newPage();
        try {
          const response = await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
          const html = await page.content();
          const status = response?.status() || 200;
          const headers = response?.headers() || {};
          const responseTime = Date.now() - startTime;

          let screenshotPath;
          if (this.config.capture_screenshots) {
            screenshotPath = `screenshots/${crypto.randomUUID()}.png`;
          }

          await page.close();
          return { url, html, status, headers, response_time_ms: responseTime, screenshot_path: screenshotPath };
        } catch (pwErr: any) {
          console.warn(`Playwright failed for ${url}, falling back to axios: ${pwErr.message}`);
          await page.close();
          return this.fetchWithAxios(url, startTime);
        }
      } catch (e) {
        return this.fetchWithAxios(url, startTime);
      }
    } else {
      return this.fetchWithAxios(url, startTime);
    }
  }

  private async fetchWithAxios(url: string, startTime: number): Promise<PageData> {
    try {
      const response = await axios.get(url, {
        timeout: 10000,
        httpsAgent: new https.Agent({ rejectUnauthorized: false }),
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
      } as any);
      return {
        url,
        html: response.data as string,
        status: response.status,
        headers: response.headers as any,
        response_time_ms: Date.now() - startTime
      };
    } catch (err: any) {
      console.warn(`Axios fallback also failed for ${url}: ${err.message}`);
      return {
        url,
        html: '',
        status: err.response?.status || 500,
        headers: {},
        response_time_ms: Date.now() - startTime
      };
    }
  }

  private extractLinks(html: string, baseUrl: string): string[] {
    const $ = cheerio.load(html);
    const links: string[] = [];
    const domain = new URL(baseUrl).hostname;

    $('a').each((i, el) => {
      const href = $(el).attr('href');
      if (href) {
        try {
          const absoluteUrl = new URL(href, baseUrl);
          // Only follow http/https
          if (!['http:', 'https:'].includes(absoluteUrl.protocol)) return;

          // Remove hash
          absoluteUrl.hash = '';
          const finalUrl = absoluteUrl.toString();

          if (!links.includes(finalUrl)) {
            links.push(finalUrl);
          }
        } catch (e) { }
      }
    });

    return links;
  }
}
