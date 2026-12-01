import { BarChart3, TrendingUp, Users, FileText, Download, CheckCircle2, Clock, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/common/page-header'

const summaryCards = [
  { label: 'Total Tasks', value: 26, icon: BarChart3, color: 'text-blue-600' },
  { label: 'Completed', value: 8, icon: CheckCircle2, color: 'text-green-600' },
  { label: 'In Progress', value: 12, icon: Clock, color: 'text-yellow-600' },
  { label: 'Overdue', value: 6, icon: AlertCircle, color: 'text-red-600' },
]

const taskDistribution = [
  { name: 'Vijay', tasks: 10, color: 'bg-blue-500' },
  { name: 'Hepsi', tasks: 6, color: 'bg-emerald-500' },
  { name: 'Karshima', tasks: 5, color: 'bg-purple-500' },
  { name: 'Yamini', tasks: 5, color: 'bg-amber-500' },
]

const weeklyTrend = [
  { week: 'Week 1 (Nov 11–17)', completed: 3, total: 8 },
  { week: 'Week 2 (Nov 18–24)', completed: 2, total: 9 },
  { week: 'Week 3 (Nov 25–Dec 1)', completed: 3, total: 9 },
]

const compliance = [
  { name: 'Vijay', submitted: 18, expected: 20, rate: 90 },
  { name: 'Hepsi', submitted: 16, expected: 20, rate: 80 },
  { name: 'Karshima', submitted: 14, expected: 20, rate: 70 },
  { name: 'Yamini', submitted: 17, expected: 20, rate: 85 },
]

function exportCSV() {
  const rows = [
    ['Metric', 'Value'],
    ['Total Tasks', '26'],
    ['Completed', '8'],
    ['In Progress', '12'],
    ['Overdue', '6'],
    [''],
    ['Member', 'Tasks Assigned'],
    ...taskDistribution.map((m) => [m.name, String(m.tasks)]),
    [''],
    ['Week', 'Completed', 'Total'],
    ...weeklyTrend.map((w) => [w.week, String(w.completed), String(w.total)]),
    [''],
    ['Member', 'Submissions', 'Expected', 'Rate'],
    ...compliance.map((c) => [c.name, String(c.submitted), String(c.expected), `${c.rate}%`]),
    [''],
    ['Meeting Activity', ''],
    ['Total Meetings', '12'],
    ['Total Recordings', '8'],
    ['Transcripts Completed', '5'],
  ]
  const csv = rows.map((r) => r.join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'academicos-report.csv'
  a.click()
  URL.revokeObjectURL(a.href)
}

export function ReportsPage() {
  const maxTasks = Math.max(...taskDistribution.map((m) => m.tasks))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PageHeader title="Reports" description="Team workload, task completion and meeting activity reporting" />
        <Button onClick={exportCSV} className="gap-2">
          <Download className="size-4" /> Export Report
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((c) => (
          <Card key={c.label}>
            <CardContent className="flex items-center gap-4 p-5">
              <div className={`rounded-lg bg-muted p-2.5 ${c.color}`}>
                <c.icon className="size-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{c.value}</p>
                <p className="text-sm text-muted-foreground">{c.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="size-4" /> Task Distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {taskDistribution.map((m) => (
              <div key={m.name} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{m.name}</span>
                  <span className="text-muted-foreground">{m.tasks} tasks</span>
                </div>
                <div className="h-3 w-full rounded-full bg-muted">
                  <div
                    className={`h-3 rounded-full ${m.color} transition-all`}
                    style={{ width: `${(m.tasks / maxTasks) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="size-4" /> Completion Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-2 font-medium">Week</th>
                    <th className="pb-2 font-medium">Completed</th>
                    <th className="pb-2 font-medium">Total</th>
                    <th className="pb-2 font-medium">Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {weeklyTrend.map((w) => (
                    <tr key={w.week} className="border-b last:border-0">
                      <td className="py-2.5">{w.week}</td>
                      <td className="py-2.5">{w.completed}</td>
                      <td className="py-2.5">{w.total}</td>
                      <td className="py-2.5">
                        <Badge variant="outline">{Math.round((w.completed / w.total) * 100)}%</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CheckCircle2 className="size-4" /> Daily Work Compliance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {compliance.map((c) => (
              <div key={c.name} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{c.name}</span>
                  <span className="text-muted-foreground">{c.submitted}/{c.expected} submissions ({c.rate}%)</span>
                </div>
                <div className="h-3 w-full rounded-full bg-muted">
                  <div
                    className={`h-3 rounded-full transition-all ${c.rate >= 85 ? 'bg-green-500' : c.rate >= 70 ? 'bg-yellow-500' : 'bg-red-500'}`}
                    style={{ width: `${c.rate}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="size-4" /> Meeting Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-center">
              {[
                { label: 'Meetings', value: 12, icon: Users },
                { label: 'Recordings', value: 8, icon: BarChart3 },
                { label: 'Transcripts', value: 5, icon: FileText },
              ].map((s) => (
                <div key={s.label} className="rounded-lg border p-4">
                  <s.icon className="mx-auto mb-2 size-5 text-muted-foreground" />
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
