import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import * as React from 'react'
import { toast } from 'sonner'

import { AuthCard } from '@/components/auth-card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useForum } from '@/lib/forum-store'

export const Route = createFileRoute('/register')({
  head: () => ({ meta: [{ title: '注册 · 班级文苑' }] }),
  component: RegisterPage,
})

function RegisterPage() {
  const { register } = useForum()
  const navigate = useNavigate()
  const [form, setForm] = React.useState({ name: '', username: '', code: '' })
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [pending, setPending] = React.useState(false)
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (!form.name.trim()) next.name = '请填写姓名'
    if (!/^[a-zA-Z0-9_]{3,16}$/.test(form.username)) next.username = '3–16 位字母、数字或下划线'
    setErrors(next)
    if (Object.keys(next).length) return

    setPending(true)
    try {
      const user = await register({
        name: form.name,
        username: form.username,
        code: form.code.trim(),
      })
      toast.success(`注册成功，欢迎你，${user.name}`)
      navigate({ to: '/' })
    } catch (err) {
      setErrors({ code: err instanceof Error ? err.message : '注册失败' })
    } finally {
      setPending(false)
    }
  }

  const field = (k: keyof typeof form, label: string, placeholder = '') => (
    <div className="space-y-2">
      <Label htmlFor={k}>{label}</Label>
      <Input
        id={k}
        value={form[k]}
        onChange={set(k)}
        placeholder={placeholder}
        aria-invalid={!!errors[k]}
      />
      {errors[k] && <p className="text-sm text-destructive">{errors[k]}</p>}
    </div>
  )

  return (
    <AuthCard title="加入班级文苑" subtitle="填上你的名字，就可以开始发布和点评">
      <form onSubmit={submit} className="space-y-4" noValidate>
        {field('name', '姓名', '例如：林晓')}
        {field('username', '用户名', '3–16 位字母、数字或下划线')}
        {field('code', '班级邀请码', '老师给的邀请码；未设置可留空')}
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? '注册中…' : '注册'}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        已有账号？{' '}
        <Link to="/login" className="text-primary hover:underline">
          去登录
        </Link>
      </p>
    </AuthCard>
  )
}