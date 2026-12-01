import { useState, useEffect } from 'react'
import { FileText, Search, Clock, CheckCircle2, Loader2, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/components/common/page-header'
import { EmptyState, LoadingRows } from '@/components/common/states'
import { isSupabaseConfigured, getSupabase } from '@/lib/supabase/client'

interface TranscriptRow {
  id: string
  meeting_title: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  language: string
  duration_seconds: number | null
  created_at: string
  segment_count: number
}

const statusConfig = {
  pending: { icon: Clock, label: 'Pending', variant: 'outline' as const, color: 'text-muted-foreground' },
  processing: { icon: Loader2, label: 'Processing', variant: 'outline' as const, color: 'text-blue-600' },
  completed: { icon: CheckCircle2, label: 'Completed', variant: 'outline' as const, color: 'text-green-600' },
  failed: { icon: AlertCircle, label: 'Failed', variant: 'destructive' as const, color: 'text-destructive' },
}

function formatDuration(seconds: number | null): string {
  if (!seconds) return '--:--'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}m ${s}s`
}

export function TranscriptsPage() {
  const [transcripts, setTranscripts] = useState<TranscriptRow[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [segments, setSegments] = useState<{ speaker: string; text: string; start_ms: number }[]>([])

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setTranscripts([
        { id: '1', meeting_title: 'BBA Weekly Review - 27 Nov', status: 'completed', language: 'English', duration_seconds: 2340, created_at: '2026-11-27T10:00:00Z', segment_count: 45 },
        { id: '2', meeting_title: 'OBE Coordination Meeting', status: 'completed', language: 'English + Kannada', duration_seconds: 1800, created_at: '2026-11-25T14:00:00Z', segment_count: 32 },
        { id: '3', meeting_title: 'Semester Planning Discussion', status: 'processing', language: 'English + Hindi', duration_seconds: 3600, created_at: '2026-11-28T09:00:00Z', segment_count: 0 },
        { id: '4', meeting_title: 'Committee Monthly Review', status: 'pending', language: 'English', duration_seconds: null, created_at: '2026-12-01T10:00:00Z', segment_count: 0 },
      ])
      setLoading(false)
      return
    }
    const supabase = getSupabase()
    supabase.from('transcripts').select('id, language, status, created_at, recording:recordings(id, meeting:meetings(title))').order('created_at', { ascending: false }).then(({ data }) => {
      if (data) {
        setTranscripts(data.map((r: any) => ({
          id: r.id,
          meeting_title: r.recording?.meeting?.title ?? 'Untitled',
          status: r.status,
          language: r.language ?? 'English',
          duration_seconds: null,
          created_at: r.created_at,
          segment_count: 0,
        })))
      }
      setLoading(false)
    })
  }, [])

  const loadSegments = async (id: string) => {
    setSelectedId(id)
    if (!isSupabaseConfigured) {
      setSegments([
        { speaker: 'Vijay', text: 'Let us start with the weekly review. Karshima, what progress do you have on the BBA activity records?', start_ms: 0 },
        { speaker: 'Karshima', text: 'I have compiled the activity records for two programmes so far. The remaining programmes are still pending.', start_ms: 15000 },
        { speaker: 'Vijay', text: 'Good. Please share the cleaned records with me once they are ready so I can begin the analysis.', start_ms: 32000 },
        { speaker: 'Hepsi', text: 'On the OBE side, I have started coordinating with the Area Chairs for the attendance reconciliation.', start_ms: 48000 },
        { speaker: 'Yamini', text: 'I will follow up with the Area Chairs for the monthly reports by end of this week.', start_ms: 65000 },
      ])
      return
    }
    const supabase = getSupabase()
    const { data } = await supabase.from('transcript_segments').select('speaker_label, content, start_ms').eq('transcript_id', id).order('start_ms')
    if (data) setSegments(data.map((s: any) => ({ speaker: s.speaker_label ?? 'Speaker', text: s.content, start_ms: s.start_ms })))
  }

  const filtered = transcripts.filter((t) => !search || t.meeting_title.toLowerCase().includes(search.toLowerCase()))

  if (loading) return <LoadingRows rows={5} />

  return (
    <div className="space-y-6">
      <PageHeader title="Transcripts" description="Speech-to-text transcriptions of meeting recordings (English, Kannada, Hindi)" />

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input placeholder="Search transcripts..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-8" />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={FileText} title="No transcripts" description={search ? 'No transcripts match your search.' : 'Transcripts appear here once a recording has been processed.'} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            {filtered.map((t) => {
              const cfg = statusConfig[t.status]
              const Icon = cfg.icon
              return (
                <Card key={t.id} className={`cursor-pointer transition-colors hover:bg-accent/50 ${selectedId === t.id ? 'ring-2 ring-primary' : ''}`} onClick={() => loadSegments(t.id)}>
                  <CardContent className="flex items-center gap-3 p-4">
                    <div className="flex-1 min-w-0">
                      <p className="truncate font-medium text-sm">{t.meeting_title}</p>
                      <p className="text-xs text-muted-foreground">{new Date(t.created_at).toLocaleDateString()} · {t.language} · {formatDuration(t.duration_seconds)}</p>
                    </div>
                    <Badge variant={cfg.variant} className={`gap-1 ${cfg.color}`}>
                      <Icon className={`size-3 ${t.status === 'processing' ? 'animate-spin' : ''}`} />
                      {cfg.label}
                    </Badge>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          <Card className="sticky top-4">
            <CardHeader>
              <CardTitle className="text-base">
                {selectedId ? filtered.find((t) => t.id === selectedId)?.meeting_title : 'Transcript Viewer'}
              </CardTitle>
              <CardDescription>
                {selectedId ? `${segments.length} segments` : 'Select a transcript to view its content'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!selectedId ? (
                <p className="text-sm text-muted-foreground py-8 text-center">Click a transcript on the left to view it here.</p>
              ) : segments.length === 0 ? (
                <p className="text-sm text-muted-foreground py-8 text-center">No segments available yet. The transcript may still be processing.</p>
              ) : (
                <div className="max-h-[60vh] space-y-3 overflow-y-auto pr-2">
                  {segments.map((seg, i) => (
                    <div key={i} className="rounded-lg border p-3">
                      <div className="mb-1 flex items-center justify-between">
                        <span className="text-xs font-semibold text-primary">{seg.speaker}</span>
                        <span className="text-xs text-muted-foreground">{Math.floor(seg.start_ms / 60000)}:{String(Math.floor((seg.start_ms % 60000) / 1000)).padStart(2, '0')}</span>
                      </div>
                      <p className="text-sm">{seg.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
