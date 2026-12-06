import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { BookOpenText, Lightbulb, Paperclip, X } from 'lucide-react'
import * as React from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { BOARDS, type BoardId } from '@/data/fixtures'
import { useForum } from '@/lib/forum-store'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/new')({
  head: () => ({ meta: [{ title: '发布 · 班级文苑' }] }),
  component: NewPostPage,
})

function NewPostPage() {
  const { currentUser, createPost, ready } = useForum()
  const navigate = useNavigate()
  const [board, setBoard] = React.useState<BoardId>('essay')
  const [category, setCategory] = React.useState(BOARDS.essay.categories[0])
  const [title, setTitle] = React.useState('')
  const [content, setContent] = React.useState('')
  const [tags, setTags] = React.useState('')
  const [file, setFile] = React.useState<File | null>(null)
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [pending, setPending] = React.useState(false)

  if (!ready) {
    return (
      <div className="mx-auto max-w-reading px-4 py-24 text-center text-muted-foreground">
        正在加载…
      </div>
    )
  }

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-reading px-4 py-24 text-center">
        <h1 className="font-display text-2xl font-bold">登录后才能发布</h1>
        <p className="mt-2 text-muted-foreground">用班级账号登录，分享你的作文或素材。</p>
        <div className="mt-6 flex justify-center gap-3">
          <Button asChild>
            <Link to="/login">登录</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/register">注册账号</Link>
          </Button>
        </div>
      </div>
    )
  }

  const pickBoard = (b: BoardId) => {
    setBoard(b)
    setCategory(BOARDS[b].categories[0])
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (!title.trim()) next.title = '请填写标题'
    if (content.trim().length < 10) next.content = '正文至少 10 个字'
    setErrors(next)
    if (Object.keys(next).length) return

    setPending(true)
    try {
      const post = await createPost({
        board,
        category,
        title: title.trim(),
        content: content.trim(),
        tags: tags.split(/[,，\s]+/).filter(Boolean).slice(0, 5),
        attachment: file
          ? { name: file.name, size: `${Math.max(1, Math.round(file.size / 1024))} KB` }
          : undefined,
      })
      toast.success('发布成功')
      navigate({ to: '/post/$postId', params: { postId: post.id } })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '发布失败，请稍后再试')
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="mx-auto max-w-reading px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold">发布新内容</h1>
      <form onSubmit={submit} className="mt-8 space-y-6" noValidate>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">发布到</legend>
          <div className="grid grid-cols-2 gap-3">
            {(Object.keys(BOARDS) as BoardId[]).map((b) => {
              const Icon = b === 'essay' ? BookOpenText : Lightbulb
              return (
                <button
                  key={b}
                  type="button"
                  onClick={() => pickBoard(b)}
                  aria-pressed={board === b}
                  className={cn(
                    'flex items-center gap-3 rounded-lg border bg-card p-4 text-left transition-colors motion-reduce:transition-none',
                    board === b ? 'border-primary ring-1 ring-primary' : 'hover:border-primary/50',
                  )}
                >
                  <Icon className="size-5 text-primary" />
                  <span>
                    <span className="block font-medium">{BOARDS[b].name}</span>
                    <span className="text-xs text-muted-foreground">
                      {b === 'essay' ? '完整的作文作品' : '名言、事例、好句'}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-sm font-medium">分类</legend>
          <div className="flex flex-wrap gap-2">
            {BOARDS[board].categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                aria-pressed={category === c}
                className={cn(
                  'rounded-full border px-3 py-1 text-sm',
                  category === c ? 'border-primary bg-primary text-primary-foreground' : 'bg-card',
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="space-y-2">
          <Label htmlFor="title">标题</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={board === 'essay' ? '给你的作文起个题目' : '例如：关于“坚持”的名言'}
            aria-invalid={!!errors.title}
            maxLength={60}
          />
          {errors.title && <p className="text-sm text-destructive">{errors.title}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="content">正文</Label>
          <Textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={12}
            placeholder={board === 'essay' ? '粘贴或输入作文正文…' : '写下素材内容，可附上适用主题和使用示例'}
            aria-invalid={!!errors.content}
            className="leading-7"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span className="text-destructive">{errors.content}</span>
            <span>{content.length} 字</span>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="tags">标签</Label>
          <Input
            id="tags"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="用空格或逗号分隔，最多 5 个，如：成长 亲情"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="file">附件（可选）</Label>
          {file ? (
            <div className="flex items-center gap-3 rounded-lg border bg-card p-3 text-sm">
              <Paperclip className="size-4 text-muted-foreground" />
              <span className="flex-1 truncate">{file.name}</span>
              <Button type="button" size="icon-xs" variant="ghost" aria-label="移除附件" onClick={() => setFile(null)}>
                <X />
              </Button>
            </div>
          ) : (
            <label
              htmlFor="file"
              className="flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed bg-card p-6 text-sm text-muted-foreground hover:border-primary/50"
            >
              <Paperclip className="size-5" />
              点击上传 Word / PDF / 图片
              <input
                id="file"
                type="file"
                accept=".doc,.docx,.pdf,.txt,image/*"
                className="sr-only"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </label>
          )}
        </div>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => navigate({ to: '/' })}>
            取消
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? '发布中…' : '发布'}
          </Button>
        </div>
      </form>
    </div>
  )
}
