# 班级文苑

一个供班级同学分享作文、积累写作素材的小型论坛。分为「作文分享」和「素材积累」两个板块，支持发布、点赞、评论和账号管理，界面风格扁平简约。

## 当前功能
- 首页、两大板块列表（分类筛选、搜索、排序）
- 帖子详情：点赞、评论、附件展示
- 发布作文 / 素材（含附件选择）
- 登录、注册（班级邀请码）、个人主页与资料编辑

> 目前使用 `src/data/fixtures.ts` 中的示例数据，交互仅在当前会话有效。登录页提供演示账号，任意密码即可登录。

## 技术栈
- TanStack Start + React 19 + TypeScript
- Tailwind CSS 4 + shadcn/ui 组件
- 部署在 Netlify

## 本地运行
```bash
pnpm install
netlify dev   # 或 pnpm dev
```

## 后续计划
数据库持久化（Netlify Database）、Netlify Identity 账号体系、Netlify Blobs 附件上传、老师精选等。详见 [PLAN.md](PLAN.md)。
