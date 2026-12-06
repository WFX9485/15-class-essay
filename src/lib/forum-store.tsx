import * as React from 'react'

import type { BoardId, Post, User } from '@/data/fixtures'
import {
  addComment as addCommentFn,
  createPost as createPostFn,
  deletePost as deletePostFn,
  loadForum,
  signIn,
  signUp,
  toggleLike as toggleLikeFn,
  updateProfile as updateProfileFn,
  type ForumSnapshot,
} from './forum.functions'

/**
 * The screens talk to this context only. Every action now goes through a
 * server function that reads and writes Netlify Database.
 *
 * Identity is intentionally lightweight: a student "signs in" with the
 * account they registered, and the id is remembered in localStorage. There is
 * no password — appropriate for a single class site, not for anything wider.
 */
interface ForumState extends ForumSnapshot {
  ready: boolean
  getUser: (id: string) => User | undefined
  login: (username: string) => Promise<User>
  register: (input: { name: string; username: string; code: string }) => Promise<User>
  logout: () => void
  updateProfile: (patch: { name: string; bio: string }) => Promise<void>
  toggleLike: (postId: string) => Promise<void>
  addComment: (postId: string, content: string) => Promise<void>
  createPost: (input: {
    board: BoardId
    category: string
    title: string
    content: string
    tags: string[]
    attachment?: { name: string; size: string }
  }) => Promise<Post>
  deletePost: (postId: string) => Promise<void>
}

const ForumContext = React.createContext<ForumState | null>(null)

const STORAGE_KEY = 'class-essay:userId'

const AVATAR_COLORS = [
  'oklch(0.7 0.12 175)',
  'oklch(0.72 0.13 55)',
  'oklch(0.62 0.12 260)',
  'oklch(0.7 0.13 340)',
  'oklch(0.7 0.12 120)',
  'oklch(0.68 0.12 20)',
]

function readStoredId(): number | null {
  if (typeof window === 'undefined') return null
  const raw = window.localStorage.getItem(STORAGE_KEY)
  const parsed = raw ? Number(raw) : NaN
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null
}

export function ForumProvider({ children }: { children: React.ReactNode }) {
  const [snapshot, setSnapshot] = React.useState<ForumSnapshot>({
    users: [],
    posts: [],
    currentUser: null,
  })
  const [ready, setReady] = React.useState(false)
  const [userId, setUserId] = React.useState<number | null>(null)
  const idRef = React.useRef<number | null>(null)

  const refresh = React.useCallback(async (id: number | null) => {
    const next = await loadForum({ data: id })
    idRef.current = next.currentUser ? Number(next.currentUser.id) : null
    setSnapshot(next)
    return next
  }, [])

  React.useEffect(() => {
    let alive = true
    const stored = readStoredId()
    setUserId(stored)
    refresh(stored)
      .catch(() => {
        // A stale id or a cold database: fall back to a clean read.
        return refresh(null)
      })
      .finally(() => {
        if (alive) setReady(true)
      })
    return () => {
      alive = false
    }
  }, [refresh])

  const persist = (id: number | null) => {
    setUserId(id)
    if (typeof window === 'undefined') return
    if (id === null) window.localStorage.removeItem(STORAGE_KEY)
    else window.localStorage.setItem(STORAGE_KEY, String(id))
  }

  const requireId = () => {
    const id = idRef.current ?? userId
    if (!id) throw new Error('请先登录')
    return id
  }

  const value: ForumState = {
    ...snapshot,
    ready,
    getUser: (id) => snapshot.users.find((u) => u.id === id),

    login: async (username) => {
      const res = await signIn({ data: { username: username.trim() } })
      if (!res.ok) throw new Error(res.error)
      const id = Number(res.user.id)
      persist(id)
      await refresh(id)
      return res.user
    },

    register: async ({ name, username, code }) => {
      const color = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]
      const res = await signUp({
        data: { name: name.trim(), username: username.trim(), code, color },
      })
      if (!res.ok) throw new Error(res.error)
      const id = Number(res.user.id)
      persist(id)
      await refresh(id)
      return res.user
    },

    logout: () => {
      persist(null)
      idRef.current = null
      setSnapshot((s) => ({ ...s, currentUser: null }))
    },

    updateProfile: async (patch) => {
      const id = requireId()
      const res = await updateProfileFn({
        data: { userId: id, name: patch.name, bio: patch.bio },
      })
      if (!res.ok) throw new Error('更新失败')
      await refresh(id)
    },

    toggleLike: async (postId) => {
      const id = requireId()
      const res = await toggleLikeFn({ data: { postId: Number(postId), userId: id } })
      if (!res.ok) throw new Error('操作失败')
      await refresh(id)
    },

    addComment: async (postId, content) => {
      const id = requireId()
      const res = await addCommentFn({
        data: { postId: Number(postId), userId: id, content },
      })
      if (!res.ok) throw new Error('评论失败')
      await refresh(id)
    },

    createPost: async (input) => {
      const id = requireId()
      const res = await createPostFn({
        data: {
          authorId: id,
          board: input.board,
          category: input.category,
          title: input.title,
          content: input.content,
          tags: input.tags,
          attachmentName: input.attachment?.name,
          attachmentSize: input.attachment?.size,
        },
      })
      if (!res.ok) throw new Error('发布失败')
      const next = await refresh(id)
      const created = next.posts.find((p) => p.id === res.id)
      if (!created) throw new Error('发布成功，但读取失败，请刷新页面')
      return created
    },

    deletePost: async (postId) => {
      const id = requireId()
      const res = await deletePostFn({ data: { postId: Number(postId), userId: id } })
      if (!res.ok) throw new Error(res.error)
      await refresh(id)
    },
  }

  return <ForumContext.Provider value={value}>{children}</ForumContext.Provider>
}

export function useForum() {
  const ctx = React.useContext(ForumContext)
  if (!ctx) throw new Error('useForum must be used inside ForumProvider')
  return ctx
}

/** Timezone-independent date label so server and client render the same text. */
export function formatDate(iso: string) {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月${d.getUTCDate()}日 ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`
}

export function excerpt(text: string, len = 90) {
  const flat = text.replace(/\s+/g, ' ').trim()
  return flat.length > len ? `${flat.slice(0, len)}…` : flat
}