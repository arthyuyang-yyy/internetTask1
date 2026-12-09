# Cloudflare 部署

此目录提供 Cloudflare Workers + D1 的部署版本。现有 `server/` Express + 本地 SQLite 继续用于课程中的本地开发；Cloudflare 版本使用独立的 Worker API 和 D1 数据库，前端仍读取同一批 `/api` 接口。

## 需要准备

- 一个 Cloudflare 账号。
- 本机已安装 Node.js 和 npm。
- 项目代码已保存到本地。无需把 Cloudflare 密码或 API Token 发给任何人。

## 首次部署

在 PowerShell 中打开项目目录下的 `cloudflare` 文件夹：

```powershell
cd D:\Internet教程\作业一\internet\cloudflare
npm.cmd install
npx.cmd wrangler login
npm.cmd run db:create
```

`wrangler login` 会打开浏览器，请你自行登录 Cloudflare 并授权。创建 D1 数据库时，若 Wrangler 询问是否把数据库绑定写入 `wrangler.jsonc`，选择确认；这样它会自动填写数据库 ID 和 `DB` 绑定。

然后把表结构和示例图书写入 Cloudflare 远程数据库，并部署网站：

```powershell
npm.cmd run db:migrate:remote
```

启用学号登录前，先为 Worker 配置 JWT 密钥（至少 32 个字符）：

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
npx.cmd wrangler secret put JWT_SECRET
```

把随机字符串粘贴到 Wrangler 提示中。数据库迁移后，预置记录账号为 `demo-reader / reader123`；新用户可在网站注册。管理员账号需先注册，再将该学号升级为管理员：

```powershell
npx.cmd wrangler d1 execute class-shared-books-db --remote --command 'UPDATE "User" SET role=''ADMIN'' WHERE username=''你的学号'''
```

示例账号用于课程演示，不要在真实业务中沿用默认密码。

完成密钥配置和管理员升级后再部署：

```powershell
npm.cmd run deploy
```

部署完成后，Wrangler 会显示网站的 `workers.dev` 地址。可以把这个地址发给老师查看。

## 本地预览 Cloudflare 版本

```powershell
npm.cmd run db:migrate:local
npm.cmd run dev
```

这会在本地运行 Worker 和本地 D1 模拟数据库，通常访问 `http://localhost:8787`。它与 `server/prisma/dev.db` 是两份独立数据。

## 后续更新

- 只改网页或 Worker 代码：运行 `npm.cmd run deploy`。
- 改数据库表结构：新增一份 `migrations/` SQL 文件，先应用迁移，再部署。
- `0005_fantasy_catalog.sql` 会归档旧目录并加入 20 种新书，每种 4 册；旧借阅记录仍保留。
- `0006_refresh_seed_loans.sql` 只替换演示账号的种子借阅，让管理员的全体借阅页展示新书；学生自己的历史记录不会被改动。
- 本地 Express 服务仍按根目录 README 中的方式启动；Cloudflare 上的数据不会自动同步回本地 SQLite。

## 借阅数据一致性

D1 版本通过数据库触发器，在新增或归还借阅记录时同步更新实体副本状态和可借库存。这样不依赖 Prisma D1 适配器目前尚不支持的交互式事务。
