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
  const { register, users } = useForum()
  const navigate = useNavigate()
  const [form, setForm] = React.useState({ name: '', username: '', password: '', code: '' })
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (!form.name.trim()) next.name = '请填写姓名'
    if (!/^[a-zA-Z0-9_]{3,16}$/.test(form.username)) next.username = '3–16 位字母、数字或下划线'
    else if (users.some((u) => u.username === form.username)) next.username = '该用户名已被使用'
    if (form.password.length < 6) next.password = '密码至少 6 位'
    if (!form.code.trim()) next.code = '请填写老师提供的班级邀请码'
    setErrors(next)
    if (Object.keys(next).length) return
    const user = register(form.name, form.username)
    toast.success(`注册成功，欢迎你，${user.name}`)
    navigate({ to: '/' })
  }

  const field = (k: keyof typeof form, label: string, type = 'text') => (
    <div className="space-y-2">
      <Label htmlFor={k}>{label}</Label>
      <Input id={k} type={type} value={form[k]} onChange={set(k)} aria-invalid={!!errors[k]} />
      {errors[k] && <p className="text-sm text-destructive">{errors[k]}</p>}
    </div>
  )

  return (
    <AuthCard title="加入班级文苑" subtitle="凭班级邀请码注册，仅限本班同学和老师">
      <form onSubmit={submit} className="space-y-4" noValidate>
        {field('name', '姓名')}
        {field('username', '用户名')}
        {field('password', '密码', 'password')}
        {field('code', '班级邀请码')}
        <Button type="submit" className="w-full">注册</Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        已有账号？{' '}
        <Link to="/login" className="text-primary hover:underline">去登录</Link>
      </p>
    </AuthCard>
  )
}
