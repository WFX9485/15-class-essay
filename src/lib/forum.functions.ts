import { createServerFn } from '@tanstack/react-start'
import { and, desc, eq } from 'drizzle-orm'
import { z } from 'zod'

import { db } from '../../db'
import { comments, likes, posts, users } from '../../db/schema'
import type { Post, User } from '@/data/fixtures'

/** Public shape shared with the client. Keep in sync with fixtures.ts types. */
export interface ForumSnapshot {
  users: User[]
  posts: Post[]
  currentUser: User | null
}

function toUser(row: typeof users.$inferSelect): User {
  return {
    id: String(row.id),
    name: row.name,
    username: row.username,
    role: row.role === 'teacher' ? 'teacher' : 'student',
    bio: row.bio,
    color: row.color,
  }
}

function toPost(
  row: typeof posts.$inferSelect,
  allComments: (typeof comments.$inferSelect)[],
  allLikes: (typeof likes.$inferSelect)[],
): Post {
  return {
    id: String(row.id),
    board: row.board === 'material' ? 'material' : 'essay',
    category: row.category,
    title: row.title,
    content: row.content,
    tags: row.tags ?? [],
    authorId: String(row.authorId),
    createdAt: row.createdAt.toISOString(),
    likedBy: allLikes
      .filter((l) => l.postId === row.id)
      .map((l) => String(l.userId)),
    comments: allComments
      .filter((c) => c.postId === row.id)
      .map((c) => ({
        id: String(c.id),
        authorId: String(c.authorId),
        content: c.content,
        createdAt: c.createdAt.toISOString(),
      })),
    attachment: row.attachmentName
      ? { name: row.attachmentName, size: row.attachmentSize ?? '' }
      : undefined,
  }
}

async function readSnapshot(currentUserId: number | null): Promise<ForumSnapshot> {
  const [userRows, postRows, commentRows, likeRows] = await Promise.all([
    db.select().from(users).orderBy(users.id),
    db
      .select()
      .from(posts)
      .where(eq(posts.status, 'published'))
      .orderBy(desc(posts.createdAt)),
    db.select().from(comments).orderBy(comments.createdAt),
    db.select().from(likes),
  ])

  const mappedUsers = userRows.map(toUser)
  const me =
    currentUserId === null
      ? null
      : (mappedUsers.find((u) => u.id === String(currentUserId)) ?? null)

  return {
    users: mappedUsers,
    posts: postRows.map((p) => toPost(p, commentRows, likeRows)),
    currentUser: me,
  }
}

export const loadForum = createServerFn({ method: 'GET' })
  .validator((userId: number | null) => userId)
  .handler(async ({ data: userId }) => readSnapshot(userId))

export const signIn = createServerFn({ method: 'POST' })
  .validator(z.object({ username: z.string().trim().min(1) }))
  .handler(async ({ data }) => {
    const [row] = await db
      .select()
      .from(users)
      .where(eq(users.username, data.username))
      .limit(1)
    if (!row) return { ok: false as const, error: '没有找到这个用户名，请先去注册' }
    return { ok: true as const, user: toUser(row) }
  })

export const signUp = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      name: z.string().trim().min(1).max(20),
      username: z
        .string()
        .trim()
        .regex(/^[a-zA-Z0-9_]{3,16}$/, '用户名只能是 3–16 位字母、数字或下划线'),
      code: z.string().trim(),
      color: z.string().trim().max(40),
    }),
  )
  .handler(async ({ data }) => {
    const expected = process.env.CLASS_INVITE_CODE?.trim()
    if (expected && data.code !== expected) {
      return { ok: false as const, error: '班级邀请码不正确' }
    }

    const [exists] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.username, data.username))
      .limit(1)
    if (exists) return { ok: false as const, error: '这个用户名已经被占用了' }

    const [row] = await db
      .insert(users)
      .values({
        name: data.name,
        username: data.username,
        color: data.color || 'oklch(0.7 0.12 200)',
      })
      .returning()

    return { ok: true as const, user: toUser(row) }
  })

export const createPost = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      authorId: z.number().int().positive(),
      board: z.enum(['essay', 'material']),
      category: z.string().trim().min(1).max(20),
      title: z.string().trim().min(1).max(60),
      content: z.string().trim().min(10).max(20000),
      tags: z.array(z.string().trim().min(1).max(12)).max(5),
      attachmentName: z.string().trim().max(120).optional(),
      attachmentSize: z.string().trim().max(20).optional(),
    }),
  )
  .handler(async ({ data }) => {
    const [row] = await db
      .insert(posts)
      .values({
        authorId: data.authorId,
        board: data.board,
        category: data.category,
        title: data.title,
        content: data.content,
        tags: data.tags,
        attachmentName: data.attachmentName ?? null,
        attachmentSize: data.attachmentSize ?? null,
      })
      .returning()
    return { ok: true as const, id: String(row.id) }
  })

export const toggleLike = createServerFn({ method: 'POST' })
  .validator(z.object({ postId: z.number().int().positive(), userId: z.number().int().positive() }))
  .handler(async ({ data }) => {
    const mine = and(eq(likes.postId, data.postId), eq(likes.userId, data.userId))
    const [existing] = await db.select().from(likes).where(mine).limit(1)

    if (existing) {
      await db.delete(likes).where(mine)
      return { ok: true as const }
    }

    await db
      .insert(likes)
      .values({ postId: data.postId, userId: data.userId })
      .onConflictDoNothing()
    return { ok: true as const }
  })

export const addComment = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      postId: z.number().int().positive(),
      userId: z.number().int().positive(),
      content: z.string().trim().min(1).max(1000),
    }),
  )
  .handler(async ({ data }) => {
    await db.insert(comments).values({
      postId: data.postId,
      authorId: data.userId,
      content: data.content,
    })
    return { ok: true as const }
  })

export const deletePost = createServerFn({ method: 'POST' })
  .validator(z.object({ postId: z.number().int().positive(), userId: z.number().int().positive() }))
  .handler(async ({ data }) => {
    const [post] = await db.select().from(posts).where(eq(posts.id, data.postId)).limit(1)
    if (!post) return { ok: false as const, error: '内容不存在' }

    const [me] = await db.select().from(users).where(eq(users.id, data.userId)).limit(1)
    const allowed = post.authorId === data.userId || me?.role === 'teacher'
    if (!allowed) return { ok: false as const, error: '只能删除自己发布的内容' }

    await db.delete(posts).where(eq(posts.id, data.postId))
    return { ok: true as const }
  })

export const updateProfile = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      userId: z.number().int().positive(),
      name: z.string().trim().min(1).max(20),
      bio: z.string().trim().max(120),
    }),
  )
  .handler(async ({ data }) => {
    await db
      .update(users)
      .set({ name: data.name, bio: data.bio })
      .where(eq(users.id, data.userId))
    return { ok: true as const }
  })