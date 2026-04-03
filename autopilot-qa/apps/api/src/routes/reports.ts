import { Router, Response } from 'express'
import { AuthenticatedRequest } from '../middleware/auth'
import { supabase } from '../lib/supabase'

const router = Router()

// GET /api/reports/public/:token — no auth required
router.get('/public/:token', async (req: any, res: Response) => {
  const { data: scan, error } = await supabase
    .from('scans')
    .select(`
      *,
      pages (*),
      issues (*),
      scan_scores (*),
      projects (name, url)
    `)
    .eq('public_token', req.params.token)
    .eq('status', 'complete')
    .single()

  if (error || !scan) {
    return res.status(404).json({ success: false, error: 'Report not found' })
  }

  return res.json({ success: true, data: scan })
})

export default router
