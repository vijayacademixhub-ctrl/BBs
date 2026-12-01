import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter, createMemoryRouter, Navigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/app-shell'
import { LoginPage } from '@/features/auth/login-page'
import { MfaPage } from '@/features/auth/mfa-page'
import { RequireAuth, RequireRole } from '@/features/auth/route-guards'
import { LoadingRows } from '@/components/common/states'
import { DashboardPage } from '@/features/dashboard/dashboard-page'

/**
 * Routes are split so that the initial download is the shell and the
 * dashboard only. Everything else arrives when it is first opened, which
 * matters on a mobile connection.
 */
const MeetingsPage = lazy(() => import('@/features/meetings/meetings-page').then((m) => ({ default: m.MeetingsPage })))
const MeetingFormPage = lazy(() => import('@/features/meetings/meeting-form-page').then((m) => ({ default: m.MeetingFormPage })))
const MeetingDetailPage = lazy(() => import('@/features/meetings/meeting-detail-page').then((m) => ({ default: m.MeetingDetailPage })))
const TasksPage = lazy(() => import('@/features/tasks/tasks-page').then((m) => ({ default: m.TasksPage })))
const DailyWorkPage = lazy(() => import('@/features/daily-work/daily-work-page').then((m) => ({ default: m.DailyWorkPage })))
const NotificationsPage = lazy(() => import('@/features/notifications/notifications-page').then((m) => ({ default: m.NotificationsPage })))
const SettingsPage = lazy(() => import('@/features/settings/settings-page').then((m) => ({ default: m.SettingsPage })))
const SystemStatusPage = lazy(() => import('@/features/system/system-status-page').then((m) => ({ default: m.SystemStatusPage })))
const NotFoundPage = lazy(() => import('@/features/system/not-found-page').then((m) => ({ default: m.NotFoundPage })))
const RecorderPage = lazy(() => import('@/features/recorder/recorder-page').then((m) => ({ default: m.RecorderPage })))
const TranscriptsPage = lazy(() => import('@/features/transcripts/transcripts-page').then((m) => ({ default: m.TranscriptsPage })))
const CalendarPage = lazy(() => import('@/features/calendar/calendar-page').then((m) => ({ default: m.CalendarPage })))
const VerificationPage = lazy(() => import('@/features/verification/verification-page').then((m) => ({ default: m.VerificationPage })))
const AssistantPage = lazy(() => import('@/features/assistant/assistant-page').then((m) => ({ default: m.AssistantPage })))
const TeamManagementPage = lazy(() => import('@/features/admin/team-management-page').then((m) => ({ default: m.TeamManagementPage })))
const ReportsPage = lazy(() => import('@/features/admin/reports-page').then((m) => ({ default: m.ReportsPage })))

function Lazy({ children }: { children: ReactNode }) {
  return <Suspense fallback={<LoadingRows rows={5} />}>{children}</Suspense>
}

/**
 * The router factory.
 *
 * Normal builds use the browser history, so URLs are real and shareable.
 *
 * A standalone build (VITE_ROUTER=memory) keeps routing entirely in memory.
 * That is for hosts which serve the files statically with no single-page
 * fallback, where a request for /dashboard would be a 404. Navigation inside
 * the application works identically; only deep links and the address bar are
 * given up, which is the right trade when the alternative is a broken route.
 */
const createRouter =
  (import.meta.env.VITE_ROUTER as string | undefined) === 'memory'
    ? createMemoryRouter
    : createBrowserRouter

export const router = createRouter([
  { path: '/login', element: <LoginPage /> },
  // Outside the shell: a session at aal1 can reach no application data, so
  // rendering the navigation around this page would be misleading.
  { path: '/mfa', element: <MfaPage /> },
  {
    path: '/',
    element: (
      <RequireAuth>
        <AppShell />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <DashboardPage /> },

      { path: 'meetings', element: <Lazy><MeetingsPage /></Lazy> },
      { path: 'meetings/new', element: <Lazy><MeetingFormPage mode="create" /></Lazy> },
      { path: 'meetings/:id', element: <Lazy><MeetingDetailPage /></Lazy> },
      { path: 'meetings/:id/edit', element: <Lazy><MeetingFormPage mode="edit" /></Lazy> },

      { path: 'tasks', element: <Lazy><TasksPage /></Lazy> },
      { path: 'daily-work', element: <Lazy><DailyWorkPage /></Lazy> },

      { path: 'recorder', element: <Lazy><RecorderPage /></Lazy> },
      { path: 'transcripts', element: <Lazy><TranscriptsPage /></Lazy> },
      { path: 'calendar', element: <Lazy><CalendarPage /></Lazy> },
      {
        path: 'verification',
        element: (
          <RequireRole roles={['super_admin', 'coordinator']}>
            <Lazy><VerificationPage /></Lazy>
          </RequireRole>
        ),
      },
      { path: 'assistant', element: <Lazy><AssistantPage /></Lazy> },
      {
        path: 'admin/users',
        element: (
          <RequireRole roles={['super_admin']}>
            <Lazy><TeamManagementPage /></Lazy>
          </RequireRole>
        ),
      },
      { path: 'admin/reports', element: <Lazy><ReportsPage /></Lazy> },
      {
        path: 'admin/system',
        element: (
          <RequireRole roles={['super_admin']}>
            <Lazy><SystemStatusPage /></Lazy>
          </RequireRole>
        ),
      },

      { path: 'notifications', element: <Lazy><NotificationsPage /></Lazy> },
      { path: 'settings', element: <Lazy><SettingsPage /></Lazy> },

      { path: '*', element: <Lazy><NotFoundPage /></Lazy> },
    ],
  },
])
