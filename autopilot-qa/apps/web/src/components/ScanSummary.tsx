import { Search } from "lucide-react"
import { cn } from "utils"

export function ScanSummary({ latestScan }: any) {
   if (!latestScan) return <div className="p-10 text-center italic text-muted">No scan history recorded.</div>
   
   const rawScores = latestScan.scan_scores
   const scanScores = Array.isArray(rawScores) ? rawScores[0] : rawScores || {}

   return (
      <div className="space-y-4">
         <div className="bg-surface p-6 rounded-3xl border border-border hover:border-primary/30 transition-all cursor-default">
            <h4 className="font-bold flex items-center gap-2">
              <Search className="w-4 h-4 text-primary" />
              AI Executive Summary
            </h4>
            <p className="text-sm text-muted mt-3 leading-relaxed">
              {scanScores.ai_executive_summary || "Audit in progress or pending AI processing. Metrics will appear here shortly."}
            </p>
         </div>
 
          <div className="grid grid-cols-2 gap-4">
             <MetricCard label="SEO Score" value={scanScores.seo} />
             <MetricCard label="Performance" value={scanScores.performance} />
             <MetricCard label="Accessibility" value={scanScores.accessibility} />
             <MetricCard label="Security" value={scanScores.security} />
          </div>
      </div>
   )
}

function MetricCard({ label, value }: any) {
  return (
    <div className="p-4 bg-white/5 rounded-2xl border border-border">
       <p className="text-[10px] uppercase font-bold text-muted tracking-widest mb-1">{label}</p>
       <p className="text-xl font-extrabold">{value ?? '-'}%</p>
    </div>
  )
}
