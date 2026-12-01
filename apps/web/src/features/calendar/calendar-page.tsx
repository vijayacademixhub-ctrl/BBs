import { useState, useMemo, useCallback } from 'react'
import { Calendar, ChevronLeft, ChevronRight, Download, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/components/common/page-header'

interface CalEvent {
  id: string
  title: string
  date: Date
  time: string
  type: 'meeting' | 'deadline' | 'review'
}

const typeColors: Record<CalEvent['type'], string> = {
  meeting: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  deadline: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  review: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
}

function generateEvents(year: number, month: number): CalEvent[] {
  const events: CalEvent[] = []
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  let id = 0

  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d)
    const dow = date.getDay()
    if (dow === 1) events.push({ id: String(++id), title: 'BBA Weekly Review', date, time: '10:00 AM', type: 'meeting' })
    if (dow === 3) events.push({ id: String(++id), title: 'OBE Coordination Meeting', date, time: '02:00 PM', type: 'meeting' })
    if (d === 1) events.push({ id: String(++id), title: 'Committee Monthly Review', date, time: '11:00 AM', type: 'review' })
    if (d === 15) events.push({ id: String(++id), title: 'Semester Planning Discussion', date, time: '09:30 AM', type: 'meeting' })
    if (d === 10) events.push({ id: String(++id), title: 'Activity Records Deadline', date, time: '05:00 PM', type: 'deadline' })
    if (d === 20) events.push({ id: String(++id), title: 'Monthly Reports Due', date, time: '05:00 PM', type: 'deadline' })
    if (d === 25) events.push({ id: String(++id), title: 'Attendance Reconciliation Due', date, time: '05:00 PM', type: 'deadline' })
    if (dow === 5 && d <= 7) events.push({ id: String(++id), title: 'Area Chair Review', date, time: '03:00 PM', type: 'review' })
  }
  return events
}

function toICS(events: CalEvent[]): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  const fmt = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AcademicOS//EN']
  for (const e of events) {
    const start = new Date(e.date)
    const parts = e.time.replace(/ [AP]M/, (s) => s).match(/\d+/g)!.map(Number); const h = parts[0] ?? 0, m = parts[1] ?? 0
    start.setHours(e.time.includes('PM') && h !== 12 ? h + 12 : h, m)
    const end = new Date(start.getTime() + 3600000)
    lines.push('BEGIN:VEVENT', `DTSTART:${fmt(start)}`, `DTEND:${fmt(end)}`, `SUMMARY:${e.title}`, `UID:${e.id}@academicos`, 'END:VEVENT')
  }
  lines.push('END:VCALENDAR')
  return lines.join('\r\n')
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function CalendarPage() {
  const today = new Date()
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth())
  const [selectedDay, setSelectedDay] = useState<number | null>(today.getDate())

  const events = useMemo(() => generateEvents(year, month), [year, month])

  const prev = useCallback(() => {
    if (month === 0) { setMonth(11); setYear((y) => y - 1) } else setMonth((m) => m - 1)
    setSelectedDay(null)
  }, [month])

  const next = useCallback(() => {
    if (month === 11) { setMonth(0); setYear((y) => y + 1) } else setMonth((m) => m + 1)
    setSelectedDay(null)
  }, [month])

  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDow = new Date(year, month, 1).getDay()

  const dayEvents = selectedDay ? events.filter((e) => e.date.getDate() === selectedDay) : []
  const eventsByDay = useMemo(() => {
    const m = new Map<number, CalEvent[]>()
    for (const e of events) { const d = e.date.getDate(); m.set(d, [...(m.get(d) ?? []), e]) }
    return m
  }, [events])

  const exportIcs = () => {
    const blob = new Blob([toICS(events)], { type: 'text/calendar' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `academicos-${year}-${String(month + 1).padStart(2, '0')}.ics`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const isToday = (d: number) => d === today.getDate() && month === today.getMonth() && year === today.getFullYear()
  const monthLabel = new Date(year, month).toLocaleString('default', { month: 'long', year: 'numeric' })

  return (
    <div className="space-y-6">
      <PageHeader title="Calendar" description="Meeting and deadline schedule with ICS export" />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={prev}><ChevronLeft className="size-4" /></Button>
          <span className="min-w-[10rem] text-center font-semibold">{monthLabel}</span>
          <Button variant="outline" size="icon" onClick={next}><ChevronRight className="size-4" /></Button>
        </div>
        <Button variant="outline" className="gap-2" onClick={exportIcs}><Download className="size-4" /> Export ICS</Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent className="p-2 sm:p-4">
            <div className="grid grid-cols-7 text-center text-xs font-medium text-muted-foreground">
              {DAYS.map((d) => <div key={d} className="py-2">{d}</div>)}
            </div>
            <div className="grid grid-cols-7">
              {Array.from({ length: firstDow }, (_, i) => <div key={`e${i}`} />)}
              {Array.from({ length: daysInMonth }, (_, i) => {
                const d = i + 1
                const hasEvents = eventsByDay.has(d)
                const sel = d === selectedDay
                return (
                  <button
                    key={d}
                    onClick={() => setSelectedDay(d)}
                    className={`relative flex flex-col items-center rounded-md py-2 text-sm transition-colors hover:bg-accent ${sel ? 'bg-primary text-primary-foreground hover:bg-primary/90' : ''} ${isToday(d) && !sel ? 'font-bold text-primary' : ''}`}
                  >
                    {d}
                    {hasEvents && (
                      <span className={`mt-0.5 size-1.5 rounded-full ${sel ? 'bg-primary-foreground' : 'bg-primary'}`} />
                    )}
                  </button>
                )
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Calendar className="size-4" />
              {selectedDay ? `${monthLabel.split(' ')[0]} ${selectedDay}` : 'Select a day'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {dayEvents.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                {selectedDay ? 'No events on this day.' : 'Click a day to view its events.'}
              </p>
            ) : (
              <div className="space-y-3">
                {dayEvents.map((e) => (
                  <div key={e.id} className="rounded-lg border p-3">
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-sm font-medium">{e.title}</span>
                      <Badge variant="outline" className={typeColors[e.type]}>{e.type}</Badge>
                    </div>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="size-3" /> {e.time}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
