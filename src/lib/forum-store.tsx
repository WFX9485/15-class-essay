import * as React from 'react'
import {
  POSTS,
  USERS,
  type BoardId,
  type Post,
  type User,
} from '@/data/fixtures'

/**
 * In-session forum state backed by the stub fixtures. Everything here resets
 * on reload; the roadmap (PLAN.md) swaps these actions for server functions.
 */
interface ForumState {
  users: User[]
  posts: Post[]
  currentUser: User | null
  getUser: (id: string) => User | undefined
  login: (username: string) => User
  register: (name: string, username: string) => User
  logout: () => void
  updateProfile: (patch: Pick<User, 'name' | 'bio'>) => void
  toggleLike: (postId: string) => void
  addComment: (postId: string, content: string) => void
  createPost: (input: {
    board: BoardId
    category: string
    title: string
    content: string
    tags: string[]
    attachment?: Post['attachment']
  }) => Post
  deletePost: (postId: string) => void
}

const ForumContext = React.createContext<ForumState | null>(null)

let seq = 100
const nextId = (prefix: string) => `${prefix}${++seq}`

export function ForumProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = React.useState<User[]>(USERS)
  const [posts, setPosts] = React.useState<Post[]>(POSTS)
  const [currentUserId, setCurrentUserId] = React.useState<string | null>(null)

  const currentUser = users.find((u) => u.id === currentUserId) ?? null

  const value: ForumState = {
    users,
    posts,
    currentUser,
    getUser: (id) => users.find((u) => u.id === id),
    login: (username) => {
      const found =
        users.find((u) => u.username === username.trim()) ?? users[0]
      setCurrentUserId(found.id)
      return found
    },
    register: (name, username) => {
      const user: User = {
        id: nextId('u'),
        name: name.trim(),
        username: username.trim(),
        role: 'student',
        bio: '',
        color: 'oklch(0.7 0.12 200)',
      }
      setUsers((prev) => [...prev, user])
      setCurrentUserId(user.id)
      return user
    },
    logout: () => setCurrentUserId(null),
    updateProfile: (patch) =>
      setUsers((prev) =>
        prev.map((u) => (u.id === currentUserId ? { ...u, ...patch } : u)),
      ),
    toggleLike: (postId) => {
      if (!currentUserId) return
      setPosts((prev) =>
        prev.map((p) =>
          p.id !== postId
            ? p
            : {
                ...p,
                likedBy: p.likedBy.includes(currentUserId)
                  ? p.likedBy.filter((id) => id !== currentUserId)
                  : [...p.likedBy, currentUserId],
              },
        ),
      )
    },
    addComment: (postId, content) => {
      if (!currentUserId) return
      setPosts((prev) =>
        prev.map((p) =>
          p.id !== postId
            ? p
            : {
                ...p,
                comments: [
                  ...p.comments,
                  {
                    id: nextId('c'),
                    authorId: currentUserId,
                    content,
                    createdAt: new Date().toISOString(),
                  },
                ],
              },
        ),
      )
    },
    createPost: (input) => {
      const post: Post = {
        ...input,
        id: nextId('p'),
        authorId: currentUserId ?? 'u1',
        createdAt: new Date().toISOString(),
        likedBy: [],
        comments: [],
      }
      setPosts((prev) => [post, ...prev])
      return post
    },
    deletePost: (postId) =>
      setPosts((prev) => prev.filter((p) => p.id !== postId)),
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
