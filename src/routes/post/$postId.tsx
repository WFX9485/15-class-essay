import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { ArrowLeft, Heart, MessageCircle, Paperclip, Share2, Trash2 } from 'lucide-react'
import * as React from 'react'
import { toast } from 'sonner'

import { UserAvatar } from '@/components/user-avatar'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { BOARDS } from '@/data/fixtures'
import { formatDate, useForum } from '@/lib/forum-store'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/post/$postId')({
  component: PostPage,
})

function PostPage() {
  const { postId } = Route.useParams()
  const { posts, getUser, currentUser, toggleLike, addComment, deletePost, ready } = useForum()
  const navigate = useNavigate()
  const [draft, setDraft] = React.useState('')
  const post = posts.find((p) => p.id === postId)

  if (!ready) {
    return (
      <div className="mx-auto max-w-reading px-4 py-24 text-center text-muted-foreground">
        正在加载…
      </div>
    )
  }

  if (!post) {
    return (
      <div className="mx-auto max-w-reading px-4 py-24 text-center">
        <h1 className="font-display text-2xl font-bold">这篇内容不存在</h1>
        <p className="mt-2 text-muted-foreground">可能已被作者删除。</p>
        <Button asChild className="mt-6">
          <Link to="/">回到首页</Link>
        </Button>
      </div>
    )
  }

  const author = getUser(post.authorId)
  const liked = currentUser ? post.likedBy.includes(currentUser.id) : false
  const canDelete =
    currentUser && (currentUser.id === post.authorId || currentUser.role === 'teacher')

  const requireLogin = () => {
    toast('请先登录', { description: '登录后即可点赞和评论' })
    navigate({ to: '/login' })
  }

  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentUser) return requireLogin()
    if (!draft.trim()) return
    try {
      await addComment(post.id, draft.trim())
      setDraft('')
      toast.success('评论已发布')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '评论失败')
    }
  }

  const like = async () => {
    if (!currentUser) return requireLogin()
    try {
      await toggleLike(post.id)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '操作失败')
    }
  }

  const remove = async () => {
    try {
      await deletePost(post.id)
      toast.success('已删除')
      navigate({ to: '/board/$board', params: { board: post.board } })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '删除失败')
    }
  }

  return (
    <div className="mx-auto max-w-reading px-4 py-10 sm:px-6">
      <Link
        to="/board/$board"
        params={{ board: post.board }}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> {BOARDS[post.board].name}
      </Link>

      <article className="mt-4">
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded bg-muted px-2 py-0.5 text-muted-foreground">{post.category}</span>
          {post.tags.map((t) => (
            <span key={t} className="rounded bg-secondary px-2 py-0.5 text-secondary-foreground">
              #{t}
            </span>
          ))}
        </div>
        <h1 className="mt-3 font-display text-3xl font-bold leading-tight">{post.title}</h1>
        <div className="mt-4 flex items-center gap-3 text-sm">
          <UserAvatar user={author} />
          <div>
            <div className="font-medium">
              {author?.name}
              {author?.role === 'teacher' && (
                <span className="ml-1.5 rounded bg-secondary px-1.5 py-0.5 text-xs text-secondary-foreground">
                  老师
                </span>
              )}
            </div>
            <div className="text-xs text-muted-foreground">{formatDate(post.createdAt)}</div>
          </div>
        </div>

        <div className="mt-8 space-y-4 text-[1.05rem] leading-8 whitespace-pre-line">
          {post.content}
        </div>

        {post.attachment && (
          <div className="mt-6 flex items-center gap-3 rounded-lg border bg-card p-4 text-sm">
            <Paperclip className="size-4 text-muted-foreground" />
            <span className="flex-1">{post.attachment.name}</span>
            <span className="text-muted-foreground">{post.attachment.size}</span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => toast('附件下载将在上线存储功能后开放')}
            >
              下载
            </Button>
          </div>
        )}

        <div className="mt-8 flex items-center gap-2 border-y py-4">
          <Button
            variant={liked ? 'default' : 'outline'}
            onClick={like}
            className={cn(liked && 'bg-accent-foreground hover:bg-accent-foreground/90')}
            aria-pressed={liked}
          >
            <Heart className={cn(liked && 'fill-current')} /> {post.likedBy.length}
          </Button>
          <Button variant="outline" onClick={() => document.getElementById('comment')?.focus()}>
            <MessageCircle /> {post.comments.length}
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              void navigator.clipboard?.writeText(window.location.href)
              toast.success('链接已复制')
            }}
          >
            <Share2 /> 分享
          </Button>
          {canDelete && (
            <Button
              variant="ghost"
              className="ml-auto text-destructive hover:text-destructive"
              onClick={remove}
            >
              <Trash2 /> 删除
            </Button>
          )}
        </div>
      </article>

      <section className="mt-8">
        <h2 className="font-display text-xl font-semibold">评论 {post.comments.length}</h2>
        <form onSubmit={submitComment} className="mt-4 flex gap-3">
          <UserAvatar user={currentUser ?? undefined} />
          <div className="flex-1">
            <Textarea
              id="comment"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={currentUser ? '写下你的点评或感想…' : '登录后参与评论'}
              rows={3}
              aria-label="评论内容"
            />
            <div className="mt-2 flex justify-end">
              <Button type="submit" size="sm" disabled={!!currentUser && !draft.trim()}>
                {currentUser ? '发表评论' : '登录后评论'}
              </Button>
            </div>
          </div>
        </form>

        <ul className="mt-6 divide-y">
          {post.comments.length === 0 && (
            <li className="py-8 text-center text-sm text-muted-foreground">还没有评论，抢个沙发吧。</li>
          )}
          {post.comments.map((c) => {
            const u = getUser(c.authorId)
            return (
              <li key={c.id} className="flex gap-3 py-4">
                <UserAvatar user={u} />
                <div className="flex-1">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium">{u?.name}</span>
                    {u?.role === 'teacher' && (
                      <span className="rounded bg-secondary px-1.5 py-0.5 text-xs text-secondary-foreground">
                        老师
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground">{formatDate(c.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed">{c.content}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
