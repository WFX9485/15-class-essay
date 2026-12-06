import { Link, createFileRoute } from '@tanstack/react-router'
import * as React from 'react'
import { toast } from 'sonner'

import { PostCard } from '@/components/post-card'
import { UserAvatar } from '@/components/user-avatar'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { useForum } from '@/lib/forum-store'

export const Route = createFileRoute('/me')({
  head: () => ({ meta: [{ title: '个人主页 · 班级文苑' }] }),
  component: MePage,
})

function MePage() {
  const { currentUser, posts, updateProfile, ready } = useForum()
  const [open, setOpen] = React.useState(false)
  const [name, setName] = React.useState('')
  const [bio, setBio] = React.useState('')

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
        <h1 className="font-display text-2xl font-bold">请先登录</h1>
        <Button asChild className="mt-6">
          <Link to="/login">去登录</Link>
        </Button>
      </div>
    )
  }

  const mine = posts.filter((p) => p.authorId === currentUser.id)
  const liked = posts.filter((p) => p.likedBy.includes(currentUser.id))
  const likesReceived = mine.reduce((n, p) => n + p.likedBy.length, 0)

  return (
    <div className="mx-auto max-w-content px-4 py-10 sm:px-6">
      <section className="flex flex-col gap-6 rounded-xl border bg-card p-6 sm:flex-row sm:items-center">
        <UserAvatar user={currentUser} className="size-16 text-2xl" />
        <div className="flex-1">
          <h1 className="font-display text-2xl font-bold">
            {currentUser.name}
            {currentUser.role === 'teacher' && (
              <span className="ml-2 align-middle rounded bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">老师</span>
            )}
          </h1>
          <p className="text-sm text-muted-foreground">@{currentUser.username}</p>
          <p className="mt-2 text-sm">{currentUser.bio || '这个人很懒，还没有写简介。'}</p>
        </div>
        <dl className="flex gap-6 text-center">
          <div><dt className="text-xs text-muted-foreground">发布</dt><dd className="text-xl font-bold">{mine.length}</dd></div>
          <div><dt className="text-xs text-muted-foreground">获赞</dt><dd className="text-xl font-bold">{likesReceived}</dd></div>
          <div><dt className="text-xs text-muted-foreground">收藏</dt><dd className="text-xl font-bold">{liked.length}</dd></div>
        </dl>
        <Dialog
          open={open}
          onOpenChange={(o) => {
            setOpen(o)
            if (o) {
              setName(currentUser.name)
              setBio(currentUser.bio)
            }
          }}
        >
          <DialogTrigger asChild>
            <Button variant="outline">编辑资料</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>编辑资料</DialogTitle>
              <DialogDescription>修改你在班级文苑中显示的名字和简介。</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">姓名</Label>
                <Input id="edit-name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-bio">简介</Label>
                <Textarea id="edit-bio" value={bio} onChange={(e) => setBio(e.target.value)} rows={3} />
              </div>
            </div>
            <DialogFooter>
              <Button
                onClick={async () => {
                  if (!name.trim()) return
                  try {
                    await updateProfile({ name: name.trim(), bio: bio.trim() })
                    setOpen(false)
                    toast.success('资料已更新')
                  } catch (err) {
                    toast.error(err instanceof Error ? err.message : '更新失败')
                  }
                }}
              >
                保存
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </section>

      <Tabs defaultValue="mine" className="mt-8">
        <TabsList>
          <TabsTrigger value="mine">我的发布</TabsTrigger>
          <TabsTrigger value="liked">我赞过的</TabsTrigger>
        </TabsList>
        {([['mine', mine, '还没有发布内容'], ['liked', liked, '还没有点赞过内容']] as const).map(
          ([key, list, empty]) => (
            <TabsContent key={key} value={key} className="mt-4">
              {list.length === 0 ? (
                <p className="py-16 text-center text-muted-foreground">{empty}</p>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {list.map((p) => (
                    <PostCard key={p.id} post={p} showBoard />
                  ))}
                </div>
              )}
            </TabsContent>
          ),
        )}
      </Tabs>
    </div>
  )
}
