'use client'

import { useEffect, useState } from 'react'
import { Zap, Activity, Search, BrainCircuit } from 'lucide-react'
import { motion } from 'framer-motion'
import { apiClient } from '@/lib/api'
import { useAuth } from '@/hooks/useAuth'

export function LiveScanStatus({ scanId, initialStatus }: { scanId: string, initialStatus: string }) {
  const { session } = useAuth()
  const [status, setStatus] = useState(initialStatus)
  const [progress, setProgress] = useState(0)
  const [message, setMessage] = useState('Initializing...')

  useEffect(() => {
    if (['complete', 'failed'].includes(status)) return

    const poll = async () => {
      try {
        const { data: scan } = await apiClient.scans.get(scanId, session?.access_token || '')
        setStatus(scan.status)

        // Find latest progress event
        const events = scan.scan_events || []
        const aiEvent = [...events].reverse().find(e => e.type === 'ai_progress')
        if (aiEvent && aiEvent.metadata?.percentage) {
          setProgress(aiEvent.metadata.percentage)
          setMessage(aiEvent.message)
        } else {
           const latestEvent = events[events.length - 1]
           if (latestEvent) setMessage(latestEvent.message)
        }

      } catch (err) {
        console.error('Failed to poll scan status:', err)
      }
    }

    const interval = setInterval(poll, 2500)
    return () => clearInterval(interval)
  }, [scanId, status, session])

  if (status === 'complete' || status === 'failed') return null

  return (
    <div className="mt-4 mb-6 p-1 bg-surface border border-primary/20 rounded-2xl overflow-hidden shadow-lg shadow-primary/5">
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="w-10 h-10 bg-primary/20 flex items-center justify-center rounded-xl text-primary animate-pulse">
          {status === 'crawling' && <Search className="w-5 h-5" />}
          {status === 'analyzing' && <Activity className="w-5 h-5" />}
          {status === 'ai_processing' && <BrainCircuit className="w-5 h-5" />}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm font-bold text-foreground">
              {status === 'ai_processing' ? `AI Analysis: ${progress}%` : status.toUpperCase()}
            </span>
            <span className="text-[10px] font-black text-primary/60 uppercase tracking-tighter">Live Audit</span>
          </div>
          
          {/* Progress Bar Container */}
          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
             <motion.div 
               initial={{ width: 0 }}
               animate={{ width: status === 'ai_processing' ? `${progress}%` : '50%' }}
               transition={{ duration: 1, ease: "easeOut" }}
               className="h-full bg-gradient-to-r from-primary via-accent to-primary shadow-[0_0_10px_rgba(var(--primary-rgb),0.5)]"
             />
          </div>
          <p className="mt-1.5 text-[10px] text-muted truncate font-medium">{message}</p>
        </div>
      </div>
    </div>
  )
}
