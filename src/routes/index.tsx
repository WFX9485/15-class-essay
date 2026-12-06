import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowRight, BookOpenText, Lightbulb, PenLine } from 'lucide-react'

import { PostCard } from '@/components/post-card'
import { UserAvatar } from '@/components/user-avatar'
import { Button } from '@/components/ui/button'
import { BOARDS, type BoardId } from '@/data/fixtures'
import { useForum } from '@/lib/forum-store'

export const Route = createFileRoute('/')({
  component: Home,
})

const boardIcons: Record<BoardId, typeof BookOpenText> = {
  essay: BookOpenText,
  material: Lightbulb,
}

function Home() {
  const { posts, users, ready } = useForum()
  const latest = posts.slice(0, 6)
  const hot = [...posts]
    .sort((a, b) => b.likedBy.length - a.likedBy.length)
    .slice(0, 5)
  const authorCounts = users
    .map((u) => ({ user: u, count: posts.filter((p) => p.authorId === u.id).length }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 4)

  return (
    <div className="mx-auto max-w-content px-4 py-10 sm:px-6">
      <section className="rounded-xl bg-primary px-6 py-10 text-primary-foreground sm:px-10 sm:py-14">
        <p className="text-sm opacity-80">高一（3）班 · 班级写作角</p>
        <h1 className="mt-2 font-display text-3xl font-bold sm:text-5xl">
          写下来，就是成长
        </h1>
        <p className="mt-4 max-w-xl leading-relaxed opacity-90">
          分享你的作文，收获同学和老师的点评；把读到的好句子、好事例攒起来，变成全班共享的素材库。
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild variant="secondary" size="lg">
            <Link to="/new">
              <PenLine /> 发布作品
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            className="bg-primary-foreground/15 text-primary-foreground hover:bg-primary-foreground/25"
          >
            <Link to="/board/$board" params={{ board: 'material' }}>
              逛逛素材库 <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2">
        {(Object.keys(BOARDS) as BoardId[]).map((id) => {
          const Icon = boardIcons[id]
          const count = posts.filter((p) => p.board === id).length
          return (
            <Link
              key={id}
              to="/board/$board"
              params={{ board: id }}
              className="group flex items-start gap-4 rounded-lg border bg-card p-5 transition-colors hover:border-primary/50 motion-reduce:transition-none"
            >
              <span
                className={
                  id === 'essay'
                    ? 'rounded-md bg-secondary p-3 text-secondary-foreground'
                    : 'rounded-md bg-accent p-3 text-accent-foreground'
                }
              >
                <Icon className="size-6" />
              </span>
              <div className="flex-1">
                <h2 className="font-display text-xl font-semibold group-hover:text-primary">
                  {BOARDS[id].name}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {BOARDS[id].description}
                </p>
                <p className="mt-3 text-xs text-muted-foreground">{count} 篇内容</p>
              </div>
              <ArrowRight className="mt-1 size-4 text-muted-foreground" />
            </Link>
          )
        })}
      </section>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_18rem]">
        <section>
          <h2 className="mb-4 font-display text-xl font-semibold">最新发布</h2>
          <div className="grid gap-4">
            {!ready && (
              <p className="rounded-lg border bg-card p-6 text-sm text-muted-foreground">
                正在加载…
              </p>
            )}
            {ready && latest.length === 0 && (
              <p className="rounded-lg border bg-card p-6 text-sm text-muted-foreground">
                还没有人发布，点右上角「发布」成为第一个吧。
              </p>
            )}
            {latest.map((p) => (
              <PostCard key={p.id} post={p} showBoard />
            ))}
          </div>
        </section>
        <aside className="space-y-6">
          <div className="rounded-lg border bg-card p-5">
            <h2 className="mb-3 font-display font-semibold">本周热门</h2>
            <ol className="space-y-3">
              {hot.map((p, i) => (
                <li key={p.id} className="flex gap-3 text-sm">
                  <span className="w-4 font-bold text-primary">{i + 1}</span>
                  <Link
                    to="/post/$postId"
                    params={{ postId: p.id }}
                    className="line-clamp-2 hover:text-primary"
                  >
                    {p.title}
                  </Link>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-lg border bg-card p-5">
            <h2 className="mb-3 font-display font-semibold">活跃写手</h2>
            <ul className="space-y-3">
              {authorCounts.map(({ user, count }) => (
                <li key={user.id} className="flex items-center gap-3 text-sm">
                  <UserAvatar user={user} />
                  <span className="flex-1">
                    {user.name}
                    {user.role === 'teacher' && (
                      <span className="ml-1.5 rounded bg-secondary px-1.5 py-0.5 text-xs text-secondary-foreground">
                        老师
                      </span>
                    )}
                  </span>
                  <span className="text-xs text-muted-foreground">{count} 篇</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  )
}
