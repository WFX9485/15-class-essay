# 班级文苑 · 产品路线图

班级作文分享与素材积累小论坛。按里程碑逐步交付，每一步都可独立上线。

## ✅ 里程碑 1：产品界面（已完成）
- 首页：班级写作角介绍、两大板块入口、最新发布、本周热门、活跃写手
- 板块页 `/board/essay`、`/board/material`：分类筛选、搜索、最新/最热排序
- 详情页 `/post/:id`：正文、附件、点赞、评论、分享、作者/老师删除
- 发布页 `/new`：选择板块与分类、标题、正文、标签、附件
- 登录 `/login`、注册 `/register`（班级邀请码）、个人主页 `/me`（资料编辑、我的发布、我赞过的）
- 数据目前来自 `src/data/fixtures.ts`，通过 `src/lib/forum-store.tsx` 在会话内交互，刷新后重置

## 里程碑 2：数据模型与持久化
- 使用 Netlify Database（Postgres + Drizzle）在 `db/schema.ts` 定义 `users`、`posts`、`comments`、`likes`（post_id + user_id 唯一）
- TanStack Start 服务端函数实现帖子列表/详情/发布/删除、评论、点赞切换
- 把 `forum-store` 的动作替换为服务端函数 + 路由 loader，移除 fixtures

## 里程碑 3：账号系统
- 接入 Netlify Identity（`@netlify/identity`）：注册、登录、退出、找回密码
- 班级邀请码校验（注册时在服务端校验，邀请码存为环境变量）
- 角色：学生 / 老师（老师可删除任意内容、置顶精选）
- 所有写操作在服务端校验登录身份

## 里程碑 4：附件上传
- 使用 Netlify Blobs 存储 Word / PDF / 图片附件，限制大小与类型
- 详情页提供下载；图片附件通过 Netlify Image CDN 显示缩略图

## 里程碑 5：社区体验打磨
- 老师「精选」标记与首页精选位
- 素材收藏夹（与点赞分开）、按标签浏览
- 评论回复与删除、分页加载
- 简单的内容举报 / 隐藏
