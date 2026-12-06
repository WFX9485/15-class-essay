import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import * as React from 'react'
import { toast } from 'sonner'

import { AuthCard } from '@/components/auth-card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useForum } from '@/lib/forum-store'

export const Route = createFileRoute('/login')({
  head: () => ({ meta: [{ title: '登录 · 班级文苑' }] }),
  component: LoginPage,
})

function LoginPage() {
  const { login, users } = useForum()
  const navigate = useNavigate()
  const [username, setUsername] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [error, setError] = React.useState('')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!username.trim() || !password) {
      setError('请输入用户名和密码')
      return
    }
    const user = login(username)
    toast.success(`欢迎回来，${user.name}`)
    navigate({ to: '/' })
  }

  return (
    <AuthCard title="登录班级文苑" subtitle="使用你的班级账号登录">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="username">用户名</Label>
          <Input id="username" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">密码</Label>
          <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" className="w-full">登录</Button>
      </form>
      <div className="mt-6 rounded-md bg-muted p-3 text-xs text-muted-foreground">
        <p className="mb-2">演示账号（任意密码）：</p>
        <div className="flex flex-wrap gap-2">
          {users.slice(0, 3).map((u) => (
            <button
              key={u.id}
              type="button"
              className="rounded border bg-card px-2 py-1 text-foreground hover:border-primary/50"
              onClick={() => {
                setUsername(u.username)
                setPassword('demo')
              }}
            >
              {u.name}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        还没有账号？{' '}
        <Link to="/register" className="text-primary hover:underline">立即注册</Link>
      </p>
    </AuthCard>
  )
}
