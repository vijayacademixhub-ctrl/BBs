import { useState, useCallback } from 'react'
import { MessageSquare, Search, BookOpen, Clock, Send } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PageHeader } from '@/components/common/page-header'

interface QAPair {
  id: string
  question: string
  answer: string
  source: string
  sourceDate: string
  timestamp: Date
}

const SAMPLE_QA: QAPair[] = [
  {
    id: '1',
    question: 'What was decided about OBE attendance reconciliation?',
    answer:
      'During the OBE Coordination Meeting on 25 November 2026, it was decided that Hepsi would coordinate with the Area Chairs to reconcile attendance records across all programmes. The reconciliation must be completed before the end-of-semester audit. Any discrepancies above 5% require a written explanation from the respective programme coordinator.',
    source: 'OBE Coordination Meeting',
    sourceDate: '25 Nov 2026',
    timestamp: new Date('2026-11-28T10:15:00'),
  },
  {
    id: '2',
    question: 'Who is responsible for BBA activity records?',
    answer:
      'Karshima is responsible for compiling and maintaining the BBA activity records. As discussed in the BBA Weekly Review on 27 November 2026, she has completed records for two programmes so far and the remaining are pending. Cleaned records are to be shared with Vijay for analysis once ready.',
    source: 'BBA Weekly Review',
    sourceDate: '27 Nov 2026',
    timestamp: new Date('2026-11-28T11:00:00'),
  },
  {
    id: '3',
    question: 'What are the pending monthly reports?',
    answer:
      'Yamini committed to following up with the Area Chairs for the monthly reports by end of the week (ending 29 November 2026). The reports cover programme-wise activity summaries, faculty contribution logs, and student engagement metrics for the month of November.',
    source: 'BBA Weekly Review',
    sourceDate: '27 Nov 2026',
    timestamp: new Date('2026-11-29T09:30:00'),
  },
]

const FALLBACK_RESPONSES: Record<string, { answer: string; source: string; sourceDate: string }> = {
  default: {
    answer:
      'Based on the available meeting transcripts and documents, I found relevant information across recent discussions. For a more specific answer, try refining your query with keywords from a particular meeting or topic area.',
    source: 'Multiple Sources',
    sourceDate: 'Nov 2026',
  },
}

export function AssistantPage() {
  const [query, setQuery] = useState('')
  const [conversations, setConversations] = useState<QAPair[]>(SAMPLE_QA)
  const [recentQueries, setRecentQueries] = useState<string[]>([
    'OBE attendance reconciliation',
    'BBA activity records',
    'Pending monthly reports',
  ])

  const handleSubmit = useCallback(() => {
    const q = query.trim()
    if (!q) return

    const fallback = FALLBACK_RESPONSES.default!
    const newPair: QAPair = {
      id: crypto.randomUUID(),
      question: q,
      answer: fallback.answer,
      source: fallback.source,
      sourceDate: fallback.sourceDate,
      timestamp: new Date(),
    }

    setConversations((prev) => [...prev, newPair])
    setRecentQueries((prev) => [q, ...prev.filter((r) => r !== q)].slice(0, 8))
    setQuery('')
  }, [query])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Academic Assistant"
        description="Ask questions about past meetings, decisions, and documents"
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <MessageSquare className="size-5" />
                Conversation
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="max-h-[55vh] space-y-4 overflow-y-auto pr-2">
                {conversations.map((pair) => (
                  <div key={pair.id} className="space-y-2">
                    <div className="flex justify-end">
                      <div className="max-w-[80%] rounded-lg bg-primary px-4 py-2.5 text-sm text-primary-foreground">
                        {pair.question}
                      </div>
                    </div>
                    <div className="max-w-[90%] space-y-2 rounded-lg border bg-muted/40 px-4 py-3">
                      <p className="text-sm leading-relaxed">{pair.answer}</p>
                      <div className="flex items-center gap-2 pt-1">
                        <Badge variant="outline" className="gap-1 text-xs">
                          <BookOpen className="size-3" />
                          {pair.source}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{pair.sourceDate}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <form
                className="mt-4 flex items-center gap-2 border-t pt-4"
                onSubmit={(e) => {
                  e.preventDefault()
                  handleSubmit()
                }}
              >
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
                  <Input
                    placeholder="Ask about meetings, decisions, or documents..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="pl-8"
                  />
                </div>
                <Button type="submit" size="icon" disabled={!query.trim()}>
                  <Send className="size-4" />
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Clock className="size-4" />
                Recent Queries
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1.5">
                {recentQueries.map((rq, i) => (
                  <button
                    key={i}
                    className="w-full rounded-md px-2.5 py-1.5 text-left text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                    onClick={() => {
                      setQuery(rq)
                    }}
                  >
                    {rq}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <BookOpen className="size-4" />
                Sources Available
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-xs text-muted-foreground">
                <p>4 meeting transcripts</p>
                <p>26 tracked tasks</p>
                <p>31 indexed documents</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
