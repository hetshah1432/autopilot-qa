import { supabase } from '../lib/supabase';
import { CrawlEngine, ScanConfig, PageData, LinkData } from './crawl-engine';
import { analyze as seoAnalyze } from './analyzers/seo-analyzer';
import { analyze as a11yAnalyze } from './analyzers/accessibility-analyzer';
import { analyze as perfAnalyze } from './analyzers/performance-analyzer';
import { analyze as securityAnalyze } from './analyzers/security-analyzer';
import { analyze as uxAnalyze } from './analyzers/ux-analyzer';
import { analyze as linksAnalyze } from './analyzers/broken-links-analyzer';
import { calculateScores } from './score-engine';
import { Issue, ScanScore } from 'types';

export class ScanOrchestrator {
  private scanId: string;
  private url: string;
  private userId: string;
  private config: ScanConfig;

  constructor(scanId: string, url: string, userId: string, config: ScanConfig) {
    this.scanId = scanId;
    this.url = url;
    this.userId = userId;
    this.config = config;
  }

  async run() {
    try {
      await this.emit('crawling', `Starting crawl of ${this.url}`);
      
      const crawler = new CrawlEngine(this.url, this.config);
      const { pages, allLinks } = await crawler.start((msg) => {
         this.emit('crawling', msg);
      });

      await this.emit('analyzing', `Analyzing ${pages.length} pages and ${allLinks.length} links...`);
      
      let allIssues: Issue[] = [];
      const pageIds: Record<string, string> = {};

      for (const page of pages) {
         try {
            // Create Page Record
            const { data: pageRecord, error: pageErr } = await supabase
               .from('pages')
               .insert({
                  scan_id: this.scanId,
                  url: page.url,
                  status_code: page.status,
                  response_time_ms: page.response_time_ms,
                  screenshot_path: page.screenshot_path || null
               })
               .select()
               .single();

            if (pageErr) {
               console.error(`[Orchestrator] Error saving page record for ${page.url}:`, pageErr);
               continue;
            }
            
            pageIds[page.url] = pageRecord.id;

            // Individual Analyzer calls with fault protection
            try {
               const pageIssues = [
                  ...seoAnalyze(page),
                  ...a11yAnalyze(page),
                  ...perfAnalyze({ ...page, response_time_ms: page.response_time_ms }),
                  ...securityAnalyze(page),
                  ...uxAnalyze(page)
               ];

               pageIssues.forEach(issue => {
                  issue.page_id = pageRecord.id;
                  issue.scan_id = this.scanId;
               });
               allIssues.push(...pageIssues);
            } catch (anaErr: any) {
               console.error(`[Orchestrator] Analyzer failed for page ${page.url}:`, anaErr.message);
            }
         } catch (pageGlobalErr: any) {
            console.error(`[Orchestrator] Fatal page processing error for ${page.url}:`, pageGlobalErr.message);
         }
      }

      // Link Analysis (Internal vs External Status Checks Placeholder)
      try {
         const linksWithStatus: any[] = [];
         for (const link of allLinks) {
            const status = pages.find(p => p.url === link.target)?.status || 200;
            linksWithStatus.push({ ...link, status });
         }

         const linkIssues = linksAnalyze(linksWithStatus);
         linkIssues.forEach(issue => {
            issue.scan_id = this.scanId;
         });
         allIssues.push(...linkIssues);
      } catch (linkErr: any) {
         console.error('[Orchestrator] Link analysis failed:', linkErr.message);
      }

      // Save all issues to DB
      if (allIssues.length > 0) {
         const { data: dbIssues, error: issueErr } = await supabase
            .from('issues')
            .insert(allIssues.map(i => {
               const { id, ...rest } = i;
               return {
                  ...rest,
                  scan_id: this.scanId
               };
            }))
            .select();

         if (issueErr) console.error("[Orchestrator] Error saving issues:", issueErr);
         if (dbIssues) {
            allIssues = dbIssues;
         }
      }

      // Calculate Scores
      let scores: Partial<ScanScore> = { overall: 0 };
      try {
         scores = calculateScores(allIssues);
         const { error: scoreErr } = await supabase
            .from('scan_scores')
            .insert({
               ...scores,
               scan_id: this.scanId
            });
         if (scoreErr) console.error("[Orchestrator] Error saving scores:", scoreErr);
      } catch (scoreCalcErr: any) {
         console.error("[Orchestrator] Score calculation failed:", scoreCalcErr.message);
      }

      // AI Processing Stage
      await this.emit('ai_processing', `Running AI analysis on ${allIssues.length} issues across ${pages.length} pages...`);

      try {
        const { aiEngine } = await import('./ai-engine');
        const aiResults = await aiEngine.processAll(
          allIssues, 
          scores, 
          this.url, 
          pages.length,
          async (pct) => {
             // Broadcast granular progress
             await this.emit('ai_progress', `Analyzing findings: ${pct}% complete`, { percentage: pct });
          }
        );

        const explanationUpdates: Promise<any>[] = [];
        allIssues.forEach(issue => {
          if (issue.id) {
            const explanation = aiResults.issueExplanations.get(issue.id);
            if (explanation) {
              explanationUpdates.push(
                (async () => supabase.from('issues').update({
                  ai_explanation: explanation.explanation,
                  ai_why_it_matters: explanation.whyItMatters,
                  ai_how_to_fix: explanation.howToFix,
                  ai_code_snippet: explanation.codeSnippet,
                }).eq('id', issue.id as string))()
              );
            }
          }
        });
        await Promise.allSettled(explanationUpdates);

        await supabase.from('scan_scores').update({
          ai_summary: aiResults.summary,
          ai_executive_summary: aiResults.executiveSummary,
          ai_priority_list: JSON.stringify(aiResults.priorityList),
        }).eq('scan_id', this.scanId);

      } catch (aiErr: any) {
        console.error('[Orchestrator] AI processing failed (non-fatal):', aiErr.message);
      }

      // Final Check: If we have NO data but the crawl supposedly ran
      if (pages.length === 0) {
         console.warn(`[Orchestrator] Crawl for ${this.url} returned zero pages.`);
         await this.emit('warning', `Discovery completed but no pages were reachable at ${this.url}`);
         
         // Fallback scores
         scores = { 
            overall: 100, 
            ai_summary: 'We were unable to reach any pages on this site. Please verify the URL and ensure the site is accessible from the internet.',
            ai_executive_summary: 'Audit completed with no results because the target URL was unreachable.'
         };
         
         await supabase.from('scan_scores').insert({
            ...scores,
            scan_id: this.scanId
         });
      }

      // Wrap up
      await this.emit('complete', `Scan complete! Found ${allIssues.length} issues across ${pages.length} pages.`, { 
         overall: scores.overall,
         pages: pages.length,
         issues: allIssues.length
      });

      await supabase
         .from('scans')
         .update({ 
            status: 'complete', 
            overall_score: scores.overall, 
            issue_count: allIssues.length,
            completed_at: new Date().toISOString()
         })
         .eq('id', this.scanId);

    } catch (err: any) {
      console.error("Orchestrator Fatal Error:", err);
      await this.emit('failed', `Scan failed: ${err.message}`);
      await supabase
         .from('scans')
         .update({ status: 'failed' })
         .eq('id', this.scanId);
    }
  }

  private async emit(status: string, message: string, data: any = null) {
      console.log(`[SCAN EVENT][${status}]: ${message}`);
      const { error } = await supabase
         .from('scan_events')
         .insert({
            scan_id: this.scanId,
            event_type: status,
            message: message,
            data: data
         });
      
      if (error) console.error("Error emitting event:", error);

      // Update scan record status too
      await supabase
         .from('scans')
         .update({ status })
         .eq('id', this.scanId);
  }
}
