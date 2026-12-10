# Cloudflare 部署

本目录将 Vue 前端和 Worker API 部署到 Cloudflare，使用 D1 保存线上图书、账号和借阅记录。线上数据与 `server/prisma/dev.db` 中的本机数据分开保存，不会自动同步。

线上地址：[班级共享书架](https://class-shared-books.yeyuyang-library.workers.dev/)

## 环境准备

- 安装 Node.js 24 和 npm。
- 准备 Cloudflare 账号。
- 在 PowerShell 进入本目录并安装依赖：

```powershell
cd D:\Internet教程\作业一\internet\cloudflare
npm.cmd install
npx.cmd wrangler login
```

`wrangler login` 会打开 Cloudflare 授权页面。完成登录和授权后，回到终端继续操作。不要将密码或 API Token 提交到 GitHub。

## 首次创建线上数据库

当前项目已配置 D1 数据库。**已有线上站点不要再次创建数据库**，直接检查并应用迁移：

```powershell
npx.cmd wrangler d1 migrations list class-shared-books-db --remote
npm.cmd run db:migrate:remote
```

只有在创建全新的 Cloudflare 环境时，才需要运行 `npm.cmd run db:create`，并按 Wrangler 提示把数据库绑定信息写入 `wrangler.jsonc`。

迁移 `0005_fantasy_catalog.sql` 会归档旧目录并添加 20 种新书；`0006_refresh_seed_loans.sql` 会更新演示账号的示例借阅记录。它们会保留真实用户的借阅历史。运行迁移前应确认这是期望的线上书目。

## 配置登录和管理员

Worker 需要 `JWT_SECRET` 才能处理登录。仅首次配置或确认密钥尚未设置时运行：

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
npx.cmd wrangler secret put JWT_SECRET
```

把生成的值粘贴到 Wrangler 提示中，不要写入代码、README、`.env` 或 GitHub。重复更换密钥会使已登录会话失效。

网站上的新账号默认是学生。要授予线上管理员权限，先在 Cloudflare 网站注册账号，再在本目录运行以下命令并替换学号：

```powershell
npx.cmd wrangler d1 execute class-shared-books-db --remote --command 'UPDATE "User" SET role=''ADMIN'' WHERE username=''你的学号'''
```

本机的账号角色不会同步到 D1，需要单独设置线上账号。

## 部署和更新

在 `cloudflare` 目录运行：

```powershell
npm.cmd run deploy
```

此命令先构建 `web/` 前端，再部署 Worker 和静态资源。仅修改前端或 Worker 代码时，不需要重新应用数据库迁移；只有新增数据库迁移时，才先运行 `npm.cmd run db:migrate:remote`，然后部署。

## 本地预览 Cloudflare 版本

```powershell
npm.cmd run db:migrate:local
npm.cmd run dev
```

通常访问 `http://localhost:8787`。这使用 Wrangler 的本地 D1 模拟数据库，与 Express 使用的 SQLite 也是两份独立数据。
