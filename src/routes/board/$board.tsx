import { createFileRoute, notFound } from '@tanstack/react-router'
import { Search } from 'lucide-react'
import * as React from 'react'

import { PostCard } from '@/components/post-card'
import { Input } from '@/components/ui/input'
import { BOARDS, type BoardId } from '@/data/fixtures'
import { useForum } from '@/lib/forum-store'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/board/$board')({
  loader: ({ params }) => {
    if (!(params.board in BOARDS)) throw notFound()
    return { board: params.board as BoardId }
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? [{ title: `${BOARDS[loaderData.board].name} · 班级文苑` }] : [],
  }),
  component: BoardPage,
})

type Sort = 'latest' | 'hot'

function BoardPage() {
  const { board } = Route.useLoaderData()
  return <BoardView key={board} board={board} />
}

function BoardView({ board }: { board: BoardId }) {
  const info = BOARDS[board]
  const { posts, ready } = useForum()
  const [category, setCategory] = React.useState<string>('全部')
  const [sort, setSort] = React.useState<Sort>('latest')
  const [query, setQuery] = React.useState('')

  const q = query.trim()
  const list = posts
    .filter((p) => p.board === board)
    .filter((p) => category === '全部' || p.category === category)
    .filter(
      (p) =>
        !q ||
        p.title.includes(q) ||
        p.content.includes(q) ||
        p.tags.some((t) => t.includes(q)),
    )
    .sort((a, b) =>
      sort === 'hot'
        ? b.likedBy.length - a.likedBy.length
        : b.createdAt.localeCompare(a.createdAt),
    )

  return (
    <div className="mx-auto max-w-content px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold">{info.name}</h1>
      <p className="mt-2 text-muted-foreground">{info.description}</p>

      <div className="mt-6 flex flex-col gap-4 border-b pb-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {['全部', ...info.categories].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={cn(
                'rounded-full border px-3 py-1 text-sm transition-colors motion-reduce:transition-none',
                category === c
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'bg-card hover:border-primary/50',
              )}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 sm:ml-auto">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索标题、内容、标签"
              aria-label="搜索"
              className="w-52 pl-8"
            />
          </div>
          <div className="flex rounded-md border p-0.5 text-sm">
            {(['latest', 'hot'] as Sort[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSort(s)}
                className={cn(
                  'rounded px-2.5 py-1',
                  sort === s ? 'bg-secondary text-secondary-foreground' : 'text-muted-foreground',
                )}
              >
                {s === 'latest' ? '最新' : '最热'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {!ready ? (
        <div className="py-20 text-center text-muted-foreground">正在加载…</div>
      ) : list.length === 0 ? (
        <div className="py-20 text-center text-muted-foreground">
          这里还没有内容，来做第一个发布的人吧。
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {list.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      )}
    </div>
  )
}
