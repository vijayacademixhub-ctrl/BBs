import { useState } from 'react'
import { Users, Shield, UserPlus, UserMinus } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/common/page-header'

type Role = 'super_admin' | 'coordinator' | 'member'

interface Member {
  id: string
  name: string
  email: string
  role: Role
  active: boolean
  lastActive: string
}

const INITIAL_MEMBERS: Member[] = [
  { id: '1', name: 'Vijay Mourish DG', email: 'vijay@bbs.local', role: 'super_admin', active: true, lastActive: '2026-12-01' },
  { id: '2', name: 'Hepsi', email: 'hepsi@bbs.local', role: 'coordinator', active: true, lastActive: '2026-11-30' },
  { id: '3', name: 'Karshima', email: 'karshima@bbs.local', role: 'member', active: true, lastActive: '2026-11-29' },
  { id: '4', name: 'Yamini', email: 'yamini@bbs.local', role: 'member', active: true, lastActive: '2026-11-28' },
]

const roleBadge: Record<Role, { label: string; variant: 'default' | 'secondary' | 'outline' }> = {
  super_admin: { label: 'Super Admin', variant: 'default' },
  coordinator: { label: 'Coordinator', variant: 'secondary' },
  member: { label: 'Member', variant: 'outline' },
}

const ROLES: Role[] = ['super_admin', 'coordinator', 'member']

export function TeamManagementPage() {
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const active = members.filter((m) => m.active).length
  const coordinators = members.filter((m) => m.role === 'coordinator').length
  const admins = members.filter((m) => m.role === 'super_admin').length

  const changeRole = (id: string, role: Role) => {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, role } : m)))
    setEditingId(null)
  }

  const toggleActive = (id: string) => {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, active: !m.active } : m)))
  }

  const showNotice = (msg: string) => {
    setNotice(msg)
    setTimeout(() => setNotice(null), 3000)
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Team Management" description="Manage accounts, roles and access for the Baseline Builders team" />

      {notice && (
        <div className="rounded-md bg-primary/10 px-4 py-2 text-sm font-medium text-primary">{notice}</div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Members', value: members.length, icon: Users },
          { label: 'Active', value: active, icon: Users },
          { label: 'Coordinators', value: coordinators, icon: Shield },
          { label: 'Admins', value: admins, icon: Shield },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                <s.icon className="size-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex justify-end">
        <Button className="gap-2" onClick={() => showNotice('Add Member: this will be available once the invite flow is built.')}>
          <UserPlus className="size-4" /> Add Member
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Team Members</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="divide-y">
            {members.map((m) => {
              const rb = roleBadge[m.role]
              return (
                <div key={m.id} className="flex flex-wrap items-center gap-3 py-4">
                  <div className="flex size-10 items-center justify-center rounded-full bg-muted text-sm font-semibold">
                    {m.name.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm">{m.name}</p>
                    <p className="text-xs text-muted-foreground">{m.email}</p>
                  </div>

                  <div className="relative">
                    {editingId === m.id ? (
                      <div className="flex gap-1">
                        {ROLES.map((r) => (
                          <Button key={r} size="sm" variant={r === m.role ? 'default' : 'outline'} onClick={() => changeRole(m.id, r)}>
                            {roleBadge[r].label}
                          </Button>
                        ))}
                        <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>Cancel</Button>
                      </div>
                    ) : (
                      <Badge variant={rb.variant} className="cursor-pointer" onClick={() => setEditingId(m.id)}>
                        {rb.label}
                      </Badge>
                    )}
                  </div>

                  <Badge variant={m.active ? 'outline' : 'destructive'} className={m.active ? 'text-green-600' : ''}>
                    {m.active ? 'Active' : 'Inactive'}
                  </Badge>

                  <span className="hidden text-xs text-muted-foreground sm:inline">
                    Last active: {new Date(m.lastActive).toLocaleDateString()}
                  </span>

                  <Button size="sm" variant="ghost" onClick={() => toggleActive(m.id)} title={m.active ? 'Deactivate' : 'Activate'}>
                    <UserMinus className="size-4" />
                  </Button>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
