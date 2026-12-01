import { useState, useRef, useCallback, useEffect } from 'react'
import { Mic, Square, Pause, Play, Upload, Trash2, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/components/common/page-header'
import { EmptyState } from '@/components/common/states'
import { useAuth } from '@/features/auth/auth-context'
import { isSupabaseConfigured, getSupabase } from '@/lib/supabase/client'

type RecordingState = 'idle' | 'recording' | 'paused' | 'stopped'

interface SavedRecording {
  id: string
  name: string
  duration: number
  blob: Blob
  createdAt: Date
  uploaded: boolean
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

export function RecorderPage() {
  const { profile } = useAuth()
  const [state, setState] = useState<RecordingState>('idle')
  const [duration, setDuration] = useState(0)
  const [recordings, setRecordings] = useState<SavedRecording[]>([])
  const [error, setError] = useState<string | null>(null)
  const [uploading, setUploading] = useState<string | null>(null)

  const mediaRecorder = useRef<MediaRecorder | null>(null)
  const chunks = useRef<Blob[]>([])
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const startTimer = useCallback(() => {
    stopTimer()
    timerRef.current = setInterval(() => setDuration((d) => d + 1), 1000)
  }, [stopTimer])

  useEffect(() => () => { stopTimer(); streamRef.current?.getTracks().forEach((t) => t.stop()) }, [stopTimer])

  const startRecording = useCallback(async () => {
    setError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const recorder = new MediaRecorder(stream, { mimeType: MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : 'audio/webm' })
      chunks.current = []
      recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.current.push(e.data) }
      recorder.onstop = () => {
        const blob = new Blob(chunks.current, { type: recorder.mimeType })
        const rec: SavedRecording = {
          id: crypto.randomUUID(),
          name: `Recording ${new Date().toLocaleString()}`,
          duration,
          blob,
          createdAt: new Date(),
          uploaded: false,
        }
        setRecordings((prev) => [rec, ...prev])
        stream.getTracks().forEach((t) => t.stop())
        streamRef.current = null
      }
      mediaRecorder.current = recorder
      recorder.start(1000)
      setDuration(0)
      startTimer()
      setState('recording')
    } catch (err) {
      setError(err instanceof DOMException && err.name === 'NotAllowedError'
        ? 'Microphone permission denied. Please allow microphone access in your browser settings.'
        : 'Could not start recording. Check your microphone connection.')
    }
  }, [duration, startTimer])

  const pauseRecording = useCallback(() => {
    mediaRecorder.current?.pause()
    stopTimer()
    setState('paused')
  }, [stopTimer])

  const resumeRecording = useCallback(() => {
    mediaRecorder.current?.resume()
    startTimer()
    setState('recording')
  }, [startTimer])

  const stopRecording = useCallback(() => {
    mediaRecorder.current?.stop()
    stopTimer()
    setState('idle')
  }, [stopTimer])

  const uploadRecording = useCallback(async (rec: SavedRecording) => {
    if (!isSupabaseConfigured) { setError('No backend configured'); return }
    setUploading(rec.id)
    try {
      const supabase = getSupabase()
      const path = `recordings/${profile?.id ?? 'unknown'}/${rec.id}.webm`
      const { error: upErr } = await supabase.storage.from('meeting-recordings').upload(path, rec.blob, { contentType: 'audio/webm' })
      if (upErr) throw upErr
      setRecordings((prev) => prev.map((r) => r.id === rec.id ? { ...r, uploaded: true } : r))
    } catch (err) {
      setError(`Upload failed: ${err instanceof Error ? err.message : 'Unknown error'}`)
    } finally {
      setUploading(null)
    }
  }, [profile])

  const deleteRecording = useCallback((id: string) => {
    setRecordings((prev) => prev.filter((r) => r.id !== id))
  }, [])

  return (
    <div className="space-y-6">
      <PageHeader title="Meeting Recorder" description="Record meetings directly from your browser" />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mic className="size-5" />
            Audio Recorder
          </CardTitle>
          <CardDescription>
            Click Start to begin recording. Audio stays in your browser until you upload it.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col items-center gap-4 py-6">
            <div className={`flex size-24 items-center justify-center rounded-full border-4 transition-colors ${
              state === 'recording' ? 'border-red-500 bg-red-50 dark:bg-red-950 animate-pulse' :
              state === 'paused' ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-950' :
              'border-muted bg-muted/40'
            }`}>
              <span className="text-2xl font-mono font-bold">{formatDuration(duration)}</span>
            </div>

            <div className="flex items-center gap-2">
              {state === 'idle' && (
                <Button onClick={startRecording} size="lg" className="gap-2">
                  <Mic className="size-4" /> Start Recording
                </Button>
              )}
              {state === 'recording' && (
                <>
                  <Button onClick={pauseRecording} variant="outline" size="lg" className="gap-2">
                    <Pause className="size-4" /> Pause
                  </Button>
                  <Button onClick={stopRecording} variant="destructive" size="lg" className="gap-2">
                    <Square className="size-4" /> Stop
                  </Button>
                </>
              )}
              {state === 'paused' && (
                <>
                  <Button onClick={resumeRecording} variant="outline" size="lg" className="gap-2">
                    <Play className="size-4" /> Resume
                  </Button>
                  <Button onClick={stopRecording} variant="destructive" size="lg" className="gap-2">
                    <Square className="size-4" /> Stop
                  </Button>
                </>
              )}
            </div>

            {state === 'recording' && (
              <Badge variant="destructive" className="animate-pulse">Recording in progress</Badge>
            )}
            {state === 'paused' && (
              <Badge variant="outline">Paused</Badge>
            )}
          </div>

          {error && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
          )}
        </CardContent>
      </Card>

      {recordings.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Saved Recordings</CardTitle>
            <CardDescription>{recordings.length} recording{recordings.length !== 1 ? 's' : ''}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="divide-y">
              {recordings.map((rec) => (
                <div key={rec.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-sm">{rec.name}</p>
                    <p className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="size-3" /> {formatDuration(rec.duration)}
                      <span>·</span>
                      {rec.createdAt.toLocaleTimeString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {rec.uploaded ? (
                      <Badge variant="outline" className="text-green-600">Uploaded</Badge>
                    ) : (
                      <Button size="sm" variant="outline" disabled={uploading === rec.id} onClick={() => uploadRecording(rec)} className="gap-1">
                        <Upload className="size-3" /> {uploading === rec.id ? 'Uploading...' : 'Upload'}
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => deleteRecording(rec.id)}>
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : state === 'idle' ? (
        <EmptyState
          icon={Mic}
          title="No recordings yet"
          description="Start a recording above. Your audio stays in the browser until you upload it."
        />
      ) : null}
    </div>
  )
}
