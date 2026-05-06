# 投资理财教程（Web 版）

本仓库把 `投资理财教程/` 下的 Markdown 教程渲染成可在线访问的 Web 应用。

## 本地运行

```bash
pnpm install
pnpm dev
```

打开 `http://localhost:3000`。

## 构建与启动

```bash
pnpm build
pnpm start
```

## 路由说明

- 首页：`/`
- 教程总目录：`/docs/00-总目录与学习路径`
- 旧版一页纸总览：`/docs/overview`
- 其余 Markdown：`/docs/<相对路径（去掉 .md）>`

## 部署（推荐 Vercel）

- 将仓库推到 GitHub
- 在 Vercel 新建项目并选择该仓库
- Build Command：`pnpm build`
- Output：Next.js 默认

