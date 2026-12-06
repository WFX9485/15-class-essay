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
  const { login } = useForum()
  const navigate = useNavigate()
  const [username, setUsername] = React.useState('')
  const [error, setError] = React.useState('')
  const [pending, setPending] = React.useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!username.trim()) {
      setError('请输入用户名')
      return
    }
    setPending(true)
    setError('')
    try {
      const user = await login(username)
      toast.success(`欢迎回来，${user.name}`)
      navigate({ to: '/' })
    } catch (err) {
      setError(err instanceof Error ? err.message : '登录失败')
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthCard title="登录班级文苑" subtitle="输入你的用户名即可，本班站点不设密码">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="username">用户名</Label>
          <Input
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            aria-invalid={!!error}
          />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? '登录中…' : '登录'}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        还没有账号？{' '}
        <Link to="/register" className="text-primary hover:underline">
          立即注册
        </Link>
      </p>
    </AuthCard>
  )
}