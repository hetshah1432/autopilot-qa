import { createClient } from "@/lib/supabase/server"
import { Project, Scan, ScanScore } from "types"
import { ScoreGauge } from "@/components/ScoreGauge"
import { 
  TrendingUp, 
  ArrowUpRight, 
  Layers, 
  Activity, 
  AlertCircle,
  Clock,
  Play
} from "lucide-react"
import Link from "next/link"
import { DashboardCharts } from "@/components/DashboardCharts"

import { cn } from "utils"
import { redirect } from "next/navigation"

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return redirect('/login')

  const [projectsRes, scansRes] = await Promise.all([
    supabase
      .from('projects')
      .select('*, scans(id, overall_score, issue_count)')
      .eq('user_id', user.id),
    supabase
      .from('scans')
      .select('*, projects(name), scan_scores(overall)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
  ])

  const projects = projectsRes.data
  const scans = scansRes.data

  if (!projects || projects.length === 0) {
    return redirect('/onboarding')
  }

  // Calculated Stats
  const totalProjects = projects?.length || 0
  const totalScans = scans?.length || 0
  
  const totalIssues = projects?.reduce((acc, p) => 
    acc + (p.scans?.[0]?.issue_count || 0), 0) || 0

  const avgScore = (scans && scans.length > 0)
    ? Math.round(scans.reduce((acc, s) => acc + (s.overall_score || 0), 0) / scans.length)
    : 0

  // Trend Data (Last 10 scans)
  const trendData = scans?.slice(0, 10).reverse().map(s => ({
    name: new Date(s.created_at).toLocaleDateString(),
    score: s.overall_score || 0
  })) || []

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">Dashboard Home</h1>
          <p className="text-muted text-lg">Here is what is happening across your projects.</p>
        </div>
        <Link 
          href="/projects/new"
          className="inline-flex items-center justify-center h-12 px-8 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-xl shadow-primary/20 transition-all hover:scale-105"
        >
          <Play className="w-5 h-5 mr-2 fill-current" />
          Create New Project
        </Link>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
         <StatCard 
            title="Total Projects" 
            value={totalProjects} 
            icon={<Layers className="w-6 h-6 text-primary" />} 
            description="Active websites managed"
         />
         <StatCard 
            title="Total Scans" 
            value={totalScans} 
            icon={<ArrowUpRight className="w-6 h-6 text-success" />} 
            description="Audits completed since start"
         />
         <StatCard 
            title="Avg Health Score" 
            value={`${avgScore}%`} 
            icon={<Activity className="w-6 h-6 text-warning" />} 
            description="Aggregate performance score"
         />
         <StatCard 
            title="Total Issues" 
            value={totalIssues} 
            icon={<AlertCircle className="w-6 h-6 text-error" />} 
            description="Open findings needing repair"
         />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Trend Chart (col-span-2) */}
        <div className="lg:col-span-2 bg-surface p-8 rounded-2xl border border-white/5 shadow-2xl">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Health Score Trend
            </h3>
            <span className="text-xs text-muted font-medium bg-white/5 px-2 py-1 rounded">Overall Score %</span>
          </div>
          <div className="h-[300px] w-full">
            <DashboardCharts data={trendData} />
          </div>
        </div>

        {/* Recent Projects List */}
        <div className="bg-surface p-8 rounded-2xl border border-white/5 shadow-2xl flex flex-col">
          <h3 className="text-xl font-bold mb-6 flex items-center justify-between">
            Recent Projects
            <Link href="/projects" className="text-xs text-primary hover:underline">View All</Link>
          </h3>
          <div className="space-y-4 flex-1">
             {projects?.slice(0, 3).map((p: any) => (
               <div key={p.id} className="group p-4 rounded-xl border border-border hover:bg-white/5 transition-all">
                  <div className="flex items-center justify-between mb-3 text-sm">
                    <span className="font-bold truncate max-w-[120px]">{p.name}</span>
                    <HealthBadge score={p.scans?.[0]?.overall_score || 0} />
                  </div>
                  <div className="flex items-center justify-between">
                     <p className="text-xs text-muted truncate max-w-[150px]">{p.url}</p>
                     <Link 
                        href={`/projects/${p.id}`}
                        className="p-2 h-8 w-8 flex items-center justify-center bg-primary/10 text-primary rounded-lg hover:bg-primary hover:text-white transition-colors group-hover:scale-105"
                     >
                        <Play className="w-3 h-3 fill-current" />
                     </Link>
                  </div>
               </div>
             ))}
             {!projects?.length && <EmptyList message="No projects yet" />}
          </div>
        </div>
      </div>

      {/* Recent Scans Table */}
      <div className="bg-surface p-8 rounded-2xl border border-white/5 shadow-2xl">
         <h3 className="text-xl font-bold mb-6">Recent Scans</h3>
         <div className="overflow-x-auto">
            <table className="w-full text-left">
               <thead>
                  <tr className="text-xs text-muted uppercase tracking-wider border-b border-border">
                     <th className="pb-4 font-semibold">Status</th>
                     <th className="pb-4 font-semibold">Project</th>
                     <th className="pb-4 font-semibold">Overall Score</th>
                     <th className="pb-4 font-semibold">Issues</th>
                     <th className="pb-4 font-semibold text-right">Date</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-border">
                  {scans?.slice(0, 5).map((s: any) => (
                    <tr key={s.id} className="group hover:bg-white/5 transition-colors">
                       <td className="py-4">
                          <StatusBadge status={s.status} />
                       </td>
                       <td className="py-4">
                          <Link href={`/projects/${s.project_id}`} className="font-medium hover:text-primary transition-colors">
                             {s.projects?.name}
                          </Link>
                       </td>
                       <td className="py-4">
                           <div className="flex items-center gap-3">
                              <span className="font-bold">{s.overall_score || '-'}</span>
                              <div className="w-24 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                 <div 
                                   className="h-full bg-primary" 
                                   style={{ width: `${s.overall_score || 0}%`, backgroundColor: getHealthColor(s.overall_score || 0) }} 
                                 />
                              </div>
                           </div>
                       </td>
                       <td className="py-4 font-mono text-xs">{s.issue_count} findings</td>
                       <td className="py-4 text-xs text-muted text-right">
                          <div className="flex items-center justify-end gap-1 uppercase font-semibold">
                             <Clock className="w-3 h-3" />
                             {new Date(s.created_at).toLocaleDateString()}
                          </div>
                       </td>
                    </tr>
                  ))}
               </tbody>
            </table>
            {!scans?.length && <div className="py-20 text-center"><p className="text-muted">No scan history recorded.</p></div>}
         </div>
      </div>
    </div>
  )
}

function StatCard({ title, value, icon, description }: any) {
  return (
    <div className="p-6 bg-surface border border-white/5 rounded-2xl shadow-xl group hover:border-primary/50 transition-all">
       <div className="flex items-center justify-between mb-4">
          <div className="p-3 rounded-xl bg-white/5">
             {icon}
          </div>
          <div className="bg-primary/5 p-1 rounded-full group-hover:rotate-45 transition-transform">
            <ArrowUpRight className="w-3 h-3 text-primary" />
          </div>
       </div>
       <h4 className="text-muted text-sm font-semibold mb-1 uppercase tracking-wider">{title}</h4>
       <div className="text-3xl font-bold tracking-tight mb-2">{value}</div>
       <p className="text-xs text-muted font-medium">{description}</p>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: any = {
    queued: "bg-muted text-muted-foreground",
    crawling: "bg-primary/10 text-primary animate-pulse",
    analyzing: "bg-warning/10 text-warning animate-pulse",
    ai_processing: "bg-accent/10 text-accent animate-pulse",
    complete: "bg-success/10 text-success",
    failed: "bg-error/10 text-error"
  }
  return <span className={cn("px-2 py-1 rounded text-[10px] font-bold uppercase", styles[status])}>{status}</span>
}

function HealthBadge({ score }: { score: number }) {
  const color = getHealthColor(score)
  return <span className="px-2 py-0.5 rounded text-[10px] font-bold" style={{ backgroundColor: `${color}20`, color: color }}>{score}% Health</span>
}

function getHealthColor(score: number): string {
  if (score < 40) return "#ef4444"
  if (score < 60) return "#f97316"
  if (score < 75) return "#f59e0b"
  return "#22c55e"
}

function EmptyList({ message }: { message: string }) {
  return <div className="flex flex-col items-center justify-center py-10 opacity-50"><p className="text-xs">{message}</p></div>
}
