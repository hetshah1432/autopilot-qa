'use client'

import { useEffect, useRef, useState, useCallback } from 'react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'
const MAX_RECONNECT = 5

export type ScanStatus = 'queued' | 'crawling' | 'analyzing' | 'ai_processing' | 'complete' | 'failed'

export interface LogEntry {
  id: string
  status: ScanStatus
  message: string
  created_at: string
}

export interface ScanProgressState {
  status: ScanStatus
  logs: LogEntry[]
  stats: { pagesCrawled: number; issuesFound: number; elapsedMs: number }
  scores: Record<string, number> | null
  error: string | null
  isConnected: boolean
}

const STAGE_ORDER: ScanStatus[] = ['queued', 'crawling', 'analyzing', 'ai_processing', 'complete', 'failed']

export function useScanProgress(scanId: string) {
  const [state, setState] = useState<ScanProgressState>({
    status: 'queued',
    logs: [],
    stats: { pagesCrawled: 0, issuesFound: 0, elapsedMs: 0 },
    scores: null,
    error: null,
    isConnected: false,
  })

  const esRef = useRef<EventSource | null>(null)
  const reconnectCount = useRef(0)
  const startTime = useRef(Date.now())
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  // Elapsed timer
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setState(s => ({
        ...s,
        stats: { ...s.stats, elapsedMs: Date.now() - startTime.current }
      }))
    }, 1000)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [])

  const connect = useCallback(() => {
    if (esRef.current) esRef.current.close()

    const es = new EventSource(`${API_URL}/api/scans/${scanId}/events`)
    esRef.current = es

    es.onopen = () => {
      setState(s => ({ ...s, isConnected: true }))
      reconnectCount.current = 0
    }

    es.onmessage = (e) => {
      try {
        const event: LogEntry = JSON.parse(e.data)
        setState(s => {
          const newStats = { ...s.stats }
          const msg = event.message.toLowerCase()

          // Parse progress from crawl messages like "Crawling page X of Y"
          const crawlMatch = msg.match(/crawling page (\d+)/)
          if (crawlMatch) newStats.pagesCrawled = parseInt(crawlMatch[1])

          // Parse issues found from completion data
          if (event.status === 'complete' && (event as any).data?.issues) {
            newStats.issuesFound = (event as any).data.issues
          }

          const newStatus = STAGE_ORDER.includes(event.status) ? event.status : s.status

          return {
            ...s,
            status: newStatus,
            logs: [...s.logs.slice(-200), event], // keep last 200 lines
            stats: newStats,
            error: event.status === 'failed' ? event.message : s.error,
          }
        })

        if (event.status === 'complete' || event.status === 'failed') {
          es.close()
          if (timerRef.current) clearInterval(timerRef.current)
        }
      } catch {}
    }

    es.addEventListener('close', () => {
      es.close()
      setState(s => ({ ...s, isConnected: false }))
    })

    es.onerror = () => {
      setState(s => ({ ...s, isConnected: false }))
      es.close()
      if (reconnectCount.current < MAX_RECONNECT) {
        reconnectCount.current++
        setTimeout(connect, 3000)
      }
    }
  }, [scanId])

  useEffect(() => {
    connect()
    return () => {
      esRef.current?.close()
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [connect])

  return state
}
