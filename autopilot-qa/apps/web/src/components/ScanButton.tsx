'use client'

import { Play } from 'lucide-react'
import { toast } from 'sonner'
import { apiClient } from '@/lib/api'
import { useAuth } from '@/hooks/useAuth'
import { useState } from 'react'

export function ScanButton({ projectId, projectUrl }: { projectId: string, projectUrl: string }) {
  const { session } = useAuth()
  const [isLoading, setIsLoading] = useState(false)

  const handleScan = async () => {
    setIsLoading(true)
    const toastId = toast.loading('Initializing scan...', {
       description: `Connecting to ${projectUrl}`
    })

    try {
      await apiClient.scans.create({ project_id: projectId }, session?.access_token || '')
      toast.success('Scan started successfully', {
         id: toastId,
         description: 'You can monitor progress in the history tab.'
      })
      // Optional: window.location.reload() or router.refresh() 
      // but the SSE/Events will handle updates if already on the page
    } catch (err: any) {
      toast.error('Scan failed to start', {
         id: toastId,
         description: err.message
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <button 
       disabled={isLoading}
       onClick={handleScan}
       className="flex-1 lg:flex-none h-12 px-8 flex items-center justify-center bg-primary text-primary-foreground rounded-2xl font-bold shadow-xl shadow-primary/20 hover:scale-105 transition-all active:scale-95 disabled:opacity-50"
    >
       <Play className="w-5 h-5 mr-3 fill-current" />
       {isLoading ? 'Processing...' : 'Run New Audit'}
    </button>
  )
}
