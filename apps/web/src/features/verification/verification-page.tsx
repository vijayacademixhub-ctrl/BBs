import { useState } from 'react'
import { CheckCircle2, XCircle, Edit3, FileText, Clock, Filter } from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/common/page-header'
import { EmptyState } from '@/components/common/states'

type ExtractionType = 'decision' | 'action_item' | 'deadline'
type VerificationStatus = 'pending' | 'approved' | 'rejected'

interface VerificationItem {
  id: string
  extractedText: string
  sourceMeeting: string
  type: ExtractionType
  confidence: number
  status: VerificationStatus
  extractedAt: string
}

const typeConfig: Record<ExtractionType, { label: string; color: string }> = {
  decision: { label: 'Decision', color: 'text-blue-600 bg-blue-50 dark:bg-blue-950' },
  action_item: { label: 'Action Item', color: 'text-orange-600 bg-orange-50 dark:bg-orange-950' },
  deadline: { label: 'Deadline', color: 'text-red-600 bg-red-50 dark:bg-red-950' },
}

const statusConfig: Record<VerificationStatus, { label: string; variant: 'outline' | 'default' | 'destructive' }> = {
  pending: { label: 'Pending', variant: 'outline' },
  approved: { label: 'Approved', variant: 'default' },
  rejected: { label: 'Rejected', variant: 'destructive' },
}

const initialItems: VerificationItem[] = [
  { id: '1', extractedText: 'BBA activity records for all programmes must be compiled by end of Week 12.', sourceMeeting: 'BBA Weekly Review - 27 Nov', type: 'deadline', confidence: 0.92, status: 'pending', extractedAt: '2026-11-27T10:15:00Z' },
  { id: '2', extractedText: 'Karshima to share cleaned activity records with Vijay once compilation is complete.', sourceMeeting: 'BBA Weekly Review - 27 Nov', type: 'action_item', confidence: 0.88, status: 'pending', extractedAt: '2026-11-27T10:18:00Z' },
  { id: '3', extractedText: 'OBE attendance reconciliation will be coordinated through Area Chairs, not department heads.', sourceMeeting: 'OBE Coordination Meeting', type: 'decision', confidence: 0.95, status: 'pending', extractedAt: '2026-11-25T14:22:00Z' },
  { id: '4', extractedText: 'Hepsi to collect monthly reports from all Area Chairs by Friday each week.', sourceMeeting: 'OBE Coordination Meeting', type: 'action_item', confidence: 0.85, status: 'pending', extractedAt: '2026-11-25T14:30:00Z' },
  { id: '5', extractedText: 'Committee review meetings will shift to bi-weekly starting January 2027.', sourceMeeting: 'Committee Monthly Review', type: 'decision', confidence: 0.91, status: 'pending', extractedAt: '2026-11-28T11:05:00Z' },
  { id: '6', extractedText: 'Yamini to follow up with Area Chairs for pending semester reports by 5 Dec.', sourceMeeting: 'Committee Monthly Review', type: 'action_item', confidence: 0.87, status: 'pending', extractedAt: '2026-11-28T11:12:00Z' },
  { id: '7', extractedText: 'Final semester report submission deadline set to 15 December 2026.', sourceMeeting: 'Committee Monthly Review', type: 'deadline', confidence: 0.94, status: 'pending', extractedAt: '2026-11-28T11:20:00Z' },
]

export function VerificationPage() {
  const [items, setItems] = useState<VerificationItem[]>(initialItems)
  const [typeFilter, setTypeFilter] = useState<'all' | ExtractionType>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | VerificationStatus>('all')

  const updateStatus = (id: string, status: VerificationStatus) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)))
  }

  const filtered = items.filter((item) => {
    if (typeFilter !== 'all' && item.type !== typeFilter) return false
    if (statusFilter !== 'all' && item.status !== statusFilter) return false
    return true
  })

  const pending = items.filter((i) => i.status === 'pending').length
  const approved = items.filter((i) => i.status === 'approved').length
  const rejected = items.filter((i) => i.status === 'rejected').length

  return (
    <div className="space-y-6">
      <PageHeader title="Verification Centre" description="Review and approve AI-extracted decisions, action items and deadlines before they become official." />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <Clock className="size-8 text-yellow-500" />
            <div>
              <p className="text-2xl font-bold">{pending}</p>
              <p className="text-xs text-muted-foreground">Pending Review</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <CheckCircle2 className="size-8 text-green-500" />
            <div>
              <p className="text-2xl font-bold">{approved}</p>
              <p className="text-xs text-muted-foreground">Approved Today</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <XCircle className="size-8 text-red-500" />
            <div>
              <p className="text-2xl font-bold">{rejected}</p>
              <p className="text-xs text-muted-foreground">Rejected Today</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Filter className="size-4 text-muted-foreground" />
        <span className="text-sm font-medium">Type:</span>
        {(['all', 'decision', 'action_item', 'deadline'] as const).map((t) => (
          <Button key={t} size="sm" variant={typeFilter === t ? 'default' : 'outline'} onClick={() => setTypeFilter(t)}>
            {t === 'all' ? 'All' : typeConfig[t].label}
          </Button>
        ))}
        <span className="ml-4 text-sm font-medium">Status:</span>
        {(['all', 'pending', 'approved', 'rejected'] as const).map((s) => (
          <Button key={s} size="sm" variant={statusFilter === s ? 'default' : 'outline'} onClick={() => setStatusFilter(s)}>
            {s === 'all' ? 'All' : statusConfig[s].label}
          </Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={FileText} title="No items" description="No extractions match the current filters." />
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const tc = typeConfig[item.type]
            const sc = statusConfig[item.status]
            return (
              <Card key={item.id} className={item.status !== 'pending' ? 'opacity-75' : ''}>
                <CardHeader className="flex-row items-start justify-between gap-4 space-y-0 pb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className={tc.color}>{tc.label}</Badge>
                    <Badge variant={sc.variant}>{sc.label}</Badge>
                    <span className="text-xs text-muted-foreground">
                      Confidence: {Math.round(item.confidence * 100)}%
                    </span>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {new Date(item.extractedAt).toLocaleDateString()}
                  </span>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm leading-relaxed">{item.extractedText}</p>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-muted-foreground">Source: {item.sourceMeeting}</p>
                    {item.status === 'pending' && (
                      <div className="flex gap-1.5">
                        <Button size="sm" variant="outline" className="gap-1 text-green-600 hover:bg-green-50 hover:text-green-700" onClick={() => updateStatus(item.id, 'approved')}>
                          <CheckCircle2 className="size-3.5" /> Approve
                        </Button>
                        <Button size="sm" variant="outline" className="gap-1 text-yellow-600 hover:bg-yellow-50 hover:text-yellow-700">
                          <Edit3 className="size-3.5" /> Edit
                        </Button>
                        <Button size="sm" variant="outline" className="gap-1 text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => updateStatus(item.id, 'rejected')}>
                          <XCircle className="size-3.5" /> Reject
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
