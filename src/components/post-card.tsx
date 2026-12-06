import { Link } from '@tanstack/react-router'
import { Heart, MessageCircle, Paperclip } from 'lucide-react'

import { UserAvatar } from '@/components/user-avatar'
import { BOARDS, type Post } from '@/data/fixtures'
import { excerpt, formatDate, useForum } from '@/lib/forum-store'
import { cn } from '@/lib/utils'

export function PostCard({ post, showBoard }: { post: Post; showBoard?: boolean }) {
  const { getUser, currentUser } = useForum()
  const author = getUser(post.authorId)
  const liked = currentUser ? post.likedBy.includes(currentUser.id) : false

  return (
    <Link
      to="/post/$postId"
      params={{ postId: post.id }}
      className="group block rounded-lg border bg-card p-5 transition-colors hover:border-primary/50 motion-reduce:transition-none"
    >
      <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
        {showBoard && (
          <span
            className={cn(
              'rounded px-2 py-0.5 font-medium',
              post.board === 'essay'
                ? 'bg-secondary text-secondary-foreground'
                : 'bg-accent text-accent-foreground',
            )}
          >
            {BOARDS[post.board].short}
          </span>
        )}
        <span className="rounded bg-muted px-2 py-0.5 text-muted-foreground">
          {post.category}
        </span>
        {post.attachment && (
          <Paperclip className="size-3.5 text-muted-foreground" aria-label="含附件" />
        )}
      </div>
      <h3 className="font-display text-lg font-semibold leading-snug group-hover:text-primary">
        {post.title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {excerpt(post.content)}
      </p>
      <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
        <UserAvatar user={author} className="size-6 text-xs" />
        <span className="text-foreground">{author?.name}</span>
        <span>· {formatDate(post.createdAt).split(' ')[0]}</span>
        <span className="ml-auto flex items-center gap-3">
          <span className={cn('flex items-center gap-1', liked && 'text-accent-foreground')}>
            <Heart className={cn('size-3.5', liked && 'fill-current')} />
            {post.likedBy.length}
          </span>
          <span className="flex items-center gap-1">
            <MessageCircle className="size-3.5" />
            {post.comments.length}
          </span>
        </span>
      </div>
    </Link>
  )
}
