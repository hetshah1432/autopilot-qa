export interface Project {
  id: string;
  user_id: string;
  name: string;
  url: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface Scan {
  id: string;
  project_id: string;
  user_id: string;
  status: 'queued' | 'crawling' | 'analyzing' | 'ai_processing' | 'complete' | 'failed';
  config: ScanConfig;
  started_at?: string;
  completed_at?: string;
  created_at: string;
  overall_score?: number;
  page_count: number;
  issue_count: number;
  public_token: string;
}

export interface ScanConfig {
  [key: string]: any;
}

export interface Page {
  id: string;
  scan_id: string;
  url: string;
  status_code?: number;
  title?: string;
  response_time_ms?: number;
  screenshot_path?: string;
  crawled_at: string;
}

export type IssueCategory = 'seo' | 'accessibility' | 'performance' | 'security' | 'ux' | 'broken_links';
export type IssueSeverity = 'critical' | 'high' | 'medium' | 'low' | 'info';

export interface Issue {
  id?: string;
  scan_id?: string;
  page_id?: string;
  category: IssueCategory;
  severity: IssueSeverity;
  title: string;
  description?: string;
  selector?: string;
  context?: string;
  ai_explanation?: string;
  ai_why_it_matters?: string;
  ai_how_to_fix?: string;
  ai_code_snippet?: string;
  ai_fix_suggestion?: string;
  created_at?: string;
}

export interface ScanScore {
  id: string;
  scan_id: string;
  overall?: number;
  seo?: number;
  accessibility?: number;
  performance?: number;
  security?: number;
  ux?: number;
  broken_links?: number;
  ai_summary?: string;
  ai_executive_summary?: string;
  ai_priority_list?: any;
  created_at: string;
}

export interface ScanEvent {
  id: string;
  scan_id: string;
  event_type: string;
  message?: string;
  data?: any;
  created_at: string;
}
