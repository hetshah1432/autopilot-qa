'use client'

import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/hooks/useAuth'
import { apiClient } from '@/lib/api'
import { cn } from 'utils'
import Link from 'next/link'
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts'
import dynamic from 'next/dynamic'

const FixCodeModal = dynamic(() => import('@/components/report/FixCodeModal'), { ssr: false })
const ScanChatAssistant = dynamic(() => import('@/components/chat/ScanChatAssistant'), { ssr: false })

// ─── Severity config ──────────────────────────────────────────────────────────
const SEV_COLOR: Record<string, string> = {
  critical: 'bg-red-500', high: 'bg-orange-500', medium: 'bg-yellow-500',
  low: 'bg-blue-500', info: 'bg-gray-500',
}
const SEV_TEXT: Record<string, string> = {
  critical: 'text-red-400 bg-red-500/10 border-red-500/30',
  high: 'text-orange-400 bg-orange-500/10 border-orange-500/30',
  medium: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30',
  low: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
  info: 'text-gray-400 bg-gray-500/10 border-gray-500/30',
}
const EFFORT_BADGE: Record<string, string> = {
  '30min': 'bg-green-500/20 text-green-400',
  '2hrs': 'bg-yellow-500/20 text-yellow-400',
  '1day': 'bg-orange-500/20 text-orange-400',
  '1week': 'bg-red-500/20 text-red-400',
}
const CAT_ICONS: Record<string, string> = {
  seo: '🔍', accessibility: '♿', performance: '⚡', security: '🔒', ux: '🎨', broken_links: '🔗',
}

// ─── Icons ────────────────────────────────────────────────────────────────────
function ShareIcon() { return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 1 0 0 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186 9.566-5.314m-9.566 7.5 9.566 5.314m0 0a2.25 2.25 0 1 0 3.935 2.186 2.25 2.25 0 0 0-3.935-2.186Zm0-12.814a2.25 2.25 0 1 0 3.933-2.185 2.25 2.25 0 0 0-3.933 2.185Z" /></svg> }
function PrintIcon() { return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.054 48.054 0 0 1 1.913-.247m10.5 0a48.667 48.667 0 0 0-7.5 0m7.5 0c.34-.06.68-.117 1.021-.17m-8.521.17c-.341-.054-.682-.11-1.021-.17M3.75 6.75h16.5" /></svg> }
function ChevronDown() { return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" /></svg> }
function ExtLink() { return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3 h-3 inline"><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" /></svg> }
function CodeIcon() { return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3-4.5 16.5" /></svg> }

// ─── Score circle ─────────────────────────────────────────────────────────────
function ScoreCircle({ score, size = 80 }: { score: number; size?: number }) {
  const r = (size - 10) / 2
  const circ = 2 * Math.PI * r
  const offset = circ - (score / 100) * circ
  const color = score >= 80 ? '#22c55e' : score >= 60 ? '#f59e0b' : '#ef4444'
  return (
    <svg width={size} height={size}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#1e1e2e" strokeWidth={8} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={8}
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      <text x={size / 2} y={size / 2 + 6} textAnchor="middle" fill={color} fontWeight="bold" fontSize={size * 0.22}>{score}</text>
    </svg>
  )
}

export default function ReportPage({ params }: { params: { id: string } }) {
  const { session } = useAuth()
  const [catFilter, setCatFilter] = useState('all')
  const [sevFilter, setSevFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [expandedIssues, setExpandedIssues] = useState<Set<string>>(new Set())
  const [fixModal, setFixModal] = useState<{ id: string; title: string } | null>(null)
  const [page, setPage] = useState(1)
  const [openSections, setOpenSections] = useState<Set<string>>(new Set(['developer']))
  const PER_PAGE = 20

  const { data: scan, isLoading, error } = useQuery({
    queryKey: ['scan', params.id],
    queryFn: () => apiClient.scans.get(params.id, session?.access_token || ''),
    enabled: !!session?.access_token,
    refetchInterval: (data: any) => (data?.status === 'complete' ? false : 3000),
  })

  const toggleIssue = (id: string) => setExpandedIssues(prev => {
    const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n
  })
  const toggleSection = (s: string) => setOpenSections(prev => {
    const n = new Set(prev); n.has(s) ? n.delete(s) : n.add(s); return n
  })

  if (isLoading) return (
    <div className="flex items-center justify-center h-[80vh] flex-col gap-6">
      <div className="w-16 h-16 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
      <p className="text-muted-foreground animate-pulse">Loading audit report...</p>
    </div>
  )

  if (error || !scan) return (
    <div className="flex items-center justify-center h-[80vh] text-red-400">Report not found</div>
  )

  const scanScoresData = scan.scan_scores
  const scores = Array.isArray(scanScoresData) ? scanScoresData[0] : scanScoresData || {}
  const issues: any[] = scan.issues || []
  const pages: any[] = scan.pages || []

  const filteredIssues = issues.filter(i =>
    (catFilter === 'all' || i.category === catFilter) &&
    (sevFilter === 'all' || i.severity === sevFilter) &&
    (!search || i.title.toLowerCase().includes(search.toLowerCase()))
  )
  const sortedIssues = [...filteredIssues].sort((a, b) => {
    const o: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3, info: 4 }
    return (o[a.severity] ?? 5) - (o[b.severity] ?? 5)
  })
  const paginatedIssues = sortedIssues.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const totalPages = Math.ceil(sortedIssues.length / PER_PAGE)

  const radarData = [
    { category: 'SEO', value: scores.seo ?? 0 },
    { category: 'A11y', value: scores.accessibility ?? 0 },
    { category: 'Perf', value: scores.performance ?? 0 },
    { category: 'Security', value: scores.security ?? 0 },
    { category: 'UX', value: scores.ux ?? 0 },
    { category: 'Links', value: scores.broken_links ?? 0 },
  ]

  const priorityList = (() => { try { return JSON.parse(scores.ai_priority_list || '[]') } catch { return [] } })()
  const brokenLinks = issues.filter(i => i.category === 'broken_links')
  const siteUrl = (scan.projects as any)?.url || ''
  const domain = (() => { try { return new URL(siteUrl).hostname } catch { return siteUrl } })()

  const shareUrl = `${window?.location?.origin || ''}/reports/${scan.public_token}`

  return (
    <div className="flex gap-8 max-w-7xl mx-auto py-8">
      {/* Sticky Sidebar */}
      <nav className="hidden lg:flex flex-col gap-1 w-44 shrink-0 sticky top-8 self-start">
        {['overview', 'scores', 'ai-summary', 'issues', 'pages', 'broken-links'].map(s => (
          <a key={s} href={`#${s}`} className="text-xs font-medium text-muted-foreground hover:text-foreground capitalize px-3 py-2 hover:bg-white/5 rounded-lg transition-colors">
            {s.replace('-', ' ')}
          </a>
        ))}
      </nav>

      {/* Main Content */}
      <div className="flex-1 min-w-0 space-y-10">

        {/* ── SECTION 1: Header ─────────────────────────────────────────────── */}
        <section id="overview" className="bg-[#0d0d14] border border-[#1e1e2e] rounded-3xl p-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-6">
            <img src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`} alt="" className="w-8 h-8 rounded" onError={e => (e.currentTarget.style.display = 'none')} />
            <h1 className="text-2xl font-bold">{domain}</h1>
            <span className="px-3 py-1 text-xs font-bold bg-green-500/20 text-green-400 border border-green-500/30 rounded-full">Complete</span>
          </div>
          <ScoreCircle score={scores.overall ?? 0} size={120} />
          <p className="text-muted-foreground text-sm mt-3">
            Scanned {pages.length} pages · {issues.length} issues found ·{' '}
            {scan.completed_at ? new Date(scan.completed_at).toLocaleDateString() : '—'}
          </p>
          <div className="flex gap-3 justify-center mt-6 flex-wrap">
            <button
              onClick={() => { navigator.clipboard.writeText(shareUrl); }}
              className="flex items-center gap-2 px-5 py-2.5 bg-[#1e1e2e] hover:bg-[#2a2a3e] border border-[#2a2a3e] rounded-xl text-sm font-medium transition-colors"
            >
              <ShareIcon /> Share Report
            </button>
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 px-5 py-2.5 bg-[#1e1e2e] hover:bg-[#2a2a3e] border border-[#2a2a3e] rounded-xl text-sm font-medium transition-colors"
            >
              <PrintIcon /> Download
            </button>
            <Link
              href={`/projects/${(scan.projects as any)?.id || '#'}/scan/new`}
              className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-sm font-bold transition-colors"
            >
              Rescan
            </Link>
          </div>
        </section>

        {/* ── SECTION 2: Score Breakdown ────────────────────────────────────── */}
        <section id="scores">
          <h2 className="text-xl font-bold mb-6">Score Breakdown</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            {[
              { key: 'seo', label: 'SEO' },
              { key: 'accessibility', label: 'Accessibility' },
              { key: 'performance', label: 'Performance' },
              { key: 'security', label: 'Security' },
              { key: 'ux', label: 'UX' },
              { key: 'broken_links', label: 'Broken Links' },
            ].map(({ key, label }) => {
              const s = scores[key] ?? 0
              const count = issues.filter(i => i.category === key).length
              return (
                <div key={key} className="bg-[#0d0d14] border border-[#1e1e2e] rounded-2xl p-5 text-center">
                  <div className="text-2xl mb-2">{CAT_ICONS[key]}</div>
                  <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">{label}</p>
                  <ScoreCircle score={s} />
                  <p className="text-xs text-muted-foreground mt-2">{count} issues</p>
                </div>
              )
            })}
          </div>

          <div className="bg-[#0d0d14] border border-[#1e1e2e] rounded-2xl p-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#1e1e2e" />
                <PolarAngleAxis dataKey="category" tick={{ fill: '#64748b', fontSize: 11 }} />
                <Radar dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.15} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* ── SECTION 3: AI Summary ─────────────────────────────────────────── */}
        <section id="ai-summary">
          <div className="bg-gradient-to-br from-indigo-600/5 via-[#0d0d14] to-purple-600/5 border border-indigo-500/20 rounded-3xl overflow-hidden">
            <div className="px-8 py-5 border-b border-indigo-500/20 flex items-center gap-3">
              <span className="text-indigo-400 font-bold">✦</span>
              <h2 className="font-bold text-lg">AI Analysis</h2>
              <span className="ml-auto px-3 py-1 text-xs font-bold bg-indigo-500/20 text-indigo-400 rounded-full">Powered by Gemini</span>
            </div>

            <div className="divide-y divide-indigo-500/10">
              {[
                { key: 'developer', label: 'Developer Summary', content: scores.ai_summary, badge: 'Technical' },
                { key: 'executive', label: 'Executive Summary', content: scores.ai_executive_summary, badge: 'For Stakeholders' },
              ].map(({ key, label, content, badge }) => (
                <div key={key}>
                  <button onClick={() => toggleSection(key)} className="w-full flex items-center justify-between px-8 py-4 hover:bg-white/3 transition-colors">
                    <span className="font-semibold flex items-center gap-3">
                      {label}
                      <span className="text-[10px] px-2 py-0.5 bg-indigo-500/10 text-indigo-400 rounded-full font-bold">{badge}</span>
                    </span>
                    <span className={cn('transition-transform', openSections.has(key) && 'rotate-180')}><ChevronDown /></span>
                  </button>
                  <AnimatePresence>
                    {openSections.has(key) && (
                      <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                        <div className="px-8 pb-6 text-muted-foreground text-sm leading-relaxed whitespace-pre-wrap">
                          {content || <span className="italic opacity-50">AI analysis in progress...</span>}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}

              <div>
                <button onClick={() => toggleSection('priority')} className="w-full flex items-center justify-between px-8 py-4 hover:bg-white/3 transition-colors">
                  <span className="font-semibold">Priority Action List</span>
                  <span className={cn('transition-transform', openSections.has('priority') && 'rotate-180')}><ChevronDown /></span>
                </button>
                <AnimatePresence>
                  {openSections.has('priority') && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                      <div className="px-8 pb-6 space-y-3">
                        {priorityList.length === 0
                          ? <p className="text-muted-foreground text-sm italic">AI analysis in progress...</p>
                          : priorityList.map((p: any) => (
                            <div key={p.issueId} className="flex items-start gap-4 p-4 bg-[#1e1e2e] rounded-xl">
                              <span className="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-sm font-bold shrink-0">
                                {p.priority}
                              </span>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium">{p.rationale}</p>
                              </div>
                              <span className={cn('shrink-0 text-xs font-bold px-2 py-1 rounded-lg', EFFORT_BADGE[p.estimatedEffort] || 'bg-gray-500/20 text-gray-400')}>
                                {p.estimatedEffort}
                              </span>
                            </div>
                          ))
                        }
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

        {/* ── SECTION 4: Issues ─────────────────────────────────────────────── */}
        <section id="issues">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Issues</h2>
            <span className="text-sm text-muted-foreground">Showing {sortedIssues.length} of {issues.length}</span>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3 mb-6">
            <div className="flex flex-wrap gap-1">
              {['all', 'seo', 'accessibility', 'performance', 'security', 'ux', 'broken_links'].map(c => (
                <button key={c} onClick={() => { setCatFilter(c); setPage(1) }}
                  className={cn('px-3 py-1.5 text-xs font-bold rounded-lg transition-colors capitalize',
                    catFilter === c ? 'bg-indigo-600 text-white' : 'bg-[#1e1e2e] text-muted-foreground hover:text-foreground'
                  )}>
                  {c === 'all' ? 'All' : c.replace('_', ' ')}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1">
              {['all', 'critical', 'high', 'medium', 'low', 'info'].map(s => (
                <button key={s} onClick={() => { setSevFilter(s); setPage(1) }}
                  className={cn('px-3 py-1.5 text-xs font-bold rounded-lg transition-colors capitalize',
                    sevFilter === s ? 'bg-indigo-600 text-white' : 'bg-[#1e1e2e] text-muted-foreground hover:text-foreground'
                  )}>
                  {s}
                </button>
              ))}
            </div>
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1) }}
              placeholder="Search issues..."
              className="flex-1 min-w-[200px] bg-[#0a0a0f] border border-[#1e1e2e] rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            />
          </div>

          {/* Issues List */}
          <div className="space-y-3">
            {paginatedIssues.map(issue => (
              <motion.div key={issue.id} layout className="bg-[#0d0d14] border border-[#1e1e2e] rounded-xl overflow-hidden">
                <div className="flex items-start gap-0">
                  <div className={cn('w-1 self-stretch rounded-l shrink-0', SEV_COLOR[issue.severity] || 'bg-gray-500')} />
                  <div className="flex-1 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className={cn('text-[10px] font-black uppercase px-2 py-0.5 rounded border', SEV_TEXT[issue.severity])}>
                            {issue.severity}
                          </span>
                          <span className="text-[10px] text-muted-foreground capitalize">{issue.category?.replace('_', ' ')}</span>
                        </div>
                        <p className="font-medium text-sm">{issue.title}</p>
                        {issue.page_id && (
                          <p className="text-xs text-muted-foreground mt-0.5 truncate">
                            {pages.find(p => p.id === issue.page_id)?.url || ''} <ExtLink />
                          </p>
                        )}
                      </div>
                      <button onClick={() => toggleIssue(issue.id)} className="p-1.5 hover:bg-white/10 rounded-lg text-muted-foreground shrink-0 transition-all">
                        <span className={cn('block transition-transform', expandedIssues.has(issue.id) && 'rotate-180')}><ChevronDown /></span>
                      </button>
                    </div>

                    <AnimatePresence>
                      {expandedIssues.has(issue.id) && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                          <div className="mt-4 pt-4 border-t border-[#1e1e2e] space-y-4">
                            {issue.ai_explanation && (
                              <div>
                                <p className="text-xs font-bold uppercase tracking-widest text-indigo-400 mb-1">✦ AI Explanation</p>
                                <p className="text-sm text-muted-foreground">{issue.ai_explanation}</p>
                              </div>
                            )}
                            {issue.ai_why_it_matters && (
                              <div>
                                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">Why it matters</p>
                                <p className="text-sm text-muted-foreground">{issue.ai_why_it_matters}</p>
                              </div>
                            )}
                            {issue.ai_how_to_fix && (
                              <div>
                                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">How to fix</p>
                                <p className="text-sm text-muted-foreground">{issue.ai_how_to_fix}</p>
                              </div>
                            )}
                            {issue.description && !issue.ai_explanation && (
                              <p className="text-sm text-muted-foreground">{issue.description}</p>
                            )}
                            <button
                              onClick={() => setFixModal({ id: issue.id, title: issue.title })}
                              className="flex items-center gap-2 px-4 py-2 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 border border-indigo-500/30 rounded-xl text-xs font-bold transition-colors"
                            >
                              <CodeIcon /> Generate Fix Code
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            ))}

            {sortedIssues.length === 0 && (
              <div className="text-center py-16 text-muted-foreground">No issues match your filters</div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              {Array.from({ length: totalPages }).map((_, i) => (
                <button key={i} onClick={() => setPage(i + 1)}
                  className={cn('w-8 h-8 rounded-lg text-sm font-bold transition-colors',
                    page === i + 1 ? 'bg-indigo-600 text-white' : 'bg-[#1e1e2e] text-muted-foreground hover:text-foreground'
                  )}>
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* ── SECTION 5: Pages Table ────────────────────────────────────────── */}
        <section id="pages">
          <h2 className="text-xl font-bold mb-6">Pages Scanned</h2>
          <div className="bg-[#0d0d14] border border-[#1e1e2e] rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="border-b border-[#1e1e2e] bg-[#080810]">
                <tr>
                  <th className="text-left px-5 py-3 text-xs font-bold uppercase tracking-widest text-muted-foreground"># URL</th>
                  <th className="text-left px-5 py-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">Status</th>
                  <th className="text-left px-5 py-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">Response</th>
                  <th className="text-left px-5 py-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">Issues</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e1e2e]">
                {pages.slice(0, 20).map((p, i) => {
                  const pIssueCount = issues.filter(iss => iss.page_id === p.id).length
                  const rtColor = p.response_time < 500 ? 'text-green-400' : p.response_time < 1500 ? 'text-yellow-400' : 'text-red-400'
                  return (
                    <tr key={p.id} className="hover:bg-white/3 transition-colors">
                      <td className="px-5 py-3 max-w-xs">
                        <p className="font-mono text-xs text-muted-foreground truncate">
                          <span className="text-foreground mr-2">{i + 1}</span>
                          {p.url}
                        </p>
                      </td>
                      <td className="px-5 py-3">
                        <span className={cn('text-xs font-bold px-2 py-0.5 rounded-lg',
                          p.status_code >= 200 && p.status_code < 300 ? 'bg-green-500/20 text-green-400' :
                          p.status_code >= 400 ? 'bg-red-500/20 text-red-400' : 'bg-gray-500/20 text-gray-400'
                        )}>
                          {p.status_code}
                        </span>
                      </td>
                      <td className={cn('px-5 py-3 font-mono text-xs', rtColor)}>{p.response_time}ms</td>
                      <td className="px-5 py-3">
                        <button
                          onClick={() => { setCatFilter('all'); setSevFilter('all'); setSearch('') }}
                          className="text-xs font-bold text-indigo-400 hover:text-indigo-300"
                        >
                          {pIssueCount} issues
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* ── SECTION 6: Broken Links ───────────────────────────────────────── */}
        {brokenLinks.length > 0 && (
          <section id="broken-links">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Broken Links</h2>
              <button
                onClick={() => {
                  const csv = ['Source,Broken URL,Status,Type',
                    ...brokenLinks.map(l => `${l.page_id},${l.title},${l.severity},${l.description}`)
                  ].join('\n')
                  const blob = new Blob([csv], { type: 'text/csv' })
                  const url = URL.createObjectURL(blob)
                  const a = document.createElement('a'); a.href = url; a.download = 'broken-links.csv'; a.click()
                }}
                className="text-xs font-bold text-indigo-400 hover:text-indigo-300 px-4 py-2 border border-indigo-500/30 rounded-xl"
              >
                Export CSV
              </button>
            </div>
            <div className="bg-[#0d0d14] border border-[#1e1e2e] rounded-2xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="border-b border-[#1e1e2e] bg-[#080810]">
                  <tr>
                    <th className="text-left px-5 py-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">Issue</th>
                    <th className="text-left px-5 py-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">Severity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1e1e2e]">
                  {brokenLinks.slice(0, 20).map(l => (
                    <tr key={l.id} className="hover:bg-white/3">
                      <td className="px-5 py-3">
                        <p className="font-medium text-sm">{l.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{l.description?.slice(0, 100)}</p>
                      </td>
                      <td className="px-5 py-3">
                        <span className={cn('text-xs font-bold px-2 py-0.5 rounded-lg', SEV_TEXT[l.severity])}>
                          {l.severity}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      {/* Fix Code Modal */}
      <AnimatePresence>
        {fixModal && <FixCodeModal issueId={fixModal.id} issueTitle={fixModal.title} onClose={() => setFixModal(null)} />}
      </AnimatePresence>

      {/* AI Chat */}
      <ScanChatAssistant scanId={params.id} siteUrl={siteUrl} />
    </div>
  )
}
