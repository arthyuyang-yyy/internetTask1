# 班级共享书架——图书借阅管理系统

《Internet 开发》课程作业一。项目保留原有 Vue 3 页面布局、颜色、字号、图书封面和交互方式，并提供本地开发版与 Cloudflare 线上版。线上版原有目录可访问；本次登录改动尚未部署。

## 线上访问

[打开班级共享书架](https://class-shared-books.yeyuyang-library.workers.dev/)

线上网页由 Cloudflare Workers 提供，图书、馆藏副本和借阅记录保存在 Cloudflare D1。访问线上网站不需要启动本地前端、后端或数据库。本地开发使用的 SQLite 数据库与线上 D1 数据库相互独立，不会自动同步。

图书目录和详情页可公开浏览。学生注册后用学号登录，可借阅、归还并查看自己的记录；图书增删改仅管理员可用。当前目录包含 20 种玄幻、仙侠和奇幻网文，每种 4 册。旧书目已归档隐藏，真实借阅历史保留；演示账号 `demo-reader / reader123` 的 5 条示例借阅已改为玄幻小说。新账号注册后默认是学生；本地管理员可在后端目录运行 `npm.cmd run db:promote-admin -- <已注册学号>` 授予管理员权限。公开部署前应配置 JWT 密钥，并更换或禁用示例账号。

## 功能

- 图书目录、详情页、关键词搜索、分类筛选和库存状态筛选。
- 图书副本与馆藏位置展示；借阅时扣减库存并创建借阅记录，归还时更新记录并恢复库存。
- 学生的“我的借阅”只展示本人记录；管理员可查看所有学生的记录及对应学号。
- 图书管理支持新增、修改和删除；减少库存时保留已借出副本，带历史记录的图书不能删除。
- API 参数校验、重复操作保护、事务、统一错误响应和接口 404。
- 数据库迁移与幂等种子数据；当前目录含 20 种大陆热门玄幻、仙侠和奇幻网文，每种 4 册，共 80 册馆藏副本。

## 技术栈

| 部分 | 技术 |
| --- | --- |
| 前端 | Vue 3、Composition API、Vue Router、Vite、JavaScript、CSS、Fetch API |
| 本地后端 | Node.js、Express 5、REST API、Prisma ORM 7.10.1 |
| 本地数据库 | SQLite、`better-sqlite3`、`@prisma/adapter-better-sqlite3` 7.10.1 |
| 线上部署 | Cloudflare Workers、Workers Static Assets |
| 线上数据库 | Cloudflare D1；借还状态由数据库触发器同步维护 |

Prisma Client 和 SQLite 适配器使用 Prisma 7.10.1。为避免与当前 Prisma 8 CLI 命令冲突，Prisma 7 CLI 以 `@prisma/prisma7` 包安装，并通过 `prisma7` 命令运行；这套 `schema.prisma` / Migrate 配置不使用 Prisma 8 ORM 命令。

## 目录结构

```text
internet/
├── shared/initial-books.json       # 20种玄幻、仙侠和奇幻网文的种子书目
├── cloudflare/
│   ├── migrations/                  # D1 表结构、种子数据和借还触发器
│   ├── src/index.js                 # Cloudflare Worker API
│   └── README.md                    # Cloudflare 部署与更新步骤
├── server/
│   ├── prisma/schema.prisma        # Prisma 数据模型
│   ├── prisma/migrations/          # SQLite 迁移及锁定文件
│   ├── prisma/seed.js              # 可重复运行的初始数据脚本
│   ├── prisma.config.ts            # Prisma 7 CLI 配置
│   └── src/
│       ├── db/prisma.js            # SQLite 适配器与 Prisma Client
│       ├── middleware/errors.js    # 404 和统一错误处理中间件
│       ├── routes/                 # 图书、借阅记录及健康检查接口
│       └── index.js                # Express 入口
└── web/
    ├── src/api/                    # 前端统一 HTTP 请求模块
    ├── src/components/             # 现有 Vue 组件
    ├── src/router/                 # Vue Router 路由
    └── src/views/                  # 首页、详情、借阅、管理页面
```

## 前后端结构

浏览器中的 Vue 页面通过 `web/src/api/` 请求 `/api`。本地开发时，Vite 将请求代理到 `http://localhost:3000`，由 Express 和 Prisma 访问 `server/prisma/dev.db`。线上部署时，Cloudflare Worker 提供 `/api` 接口，Workers Static Assets 提供构建后的 Vue 页面，D1 保存线上数据。线上版与本地版使用不同的数据库实现，但保持相同的前端 API 路径。

## 数据库模型

| 模型 | 主要字段 | 关系与用途 |
| --- | --- | --- |
| `User` | `id`、`username`（学号）、`passwordHash`、`role`、`createdAt` | 一个用户对应多条个人借阅记录；密码仅以 PBKDF2 加盐散列保存。 |
| `Book` | 书名、作者、分类、封面展示字段、`totalStock`、`availableStock`、`isActive` | 一种图书对应多份馆藏副本；下架旧书时保留关联借阅历史。 |
| `BookCopy` | 唯一馆藏编号、位置、状态、是否在馆藏中、`bookId` | 外键关联图书；已借出的副本不能停用。 |
| `BorrowRecord` | `id`、`userId`、`bookCopyId`、借阅/归还时间、状态 | 外键关联用户和具体副本；删除图书时历史记录会阻止删除。 |

库存由服务端在事务中维护；借阅仅在可借库存大于零时成功，归还只接受未归还记录，库存不能超过总库存。减库存时将不再使用的可借副本标为停用，以保留关联过往借阅的实体记录。

## API

所有接口前缀为 `/api`，请求和响应均使用 JSON。

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET | `/health` | 检查 API 和数据库连接。 |
| GET | `/books?search=关键词&category=分类` | 获取图书，可按书名、作者、分类搜索。 |
| GET | `/books/:id` | 查询图书详情及有效馆藏副本。 |
| POST | `/books` | 新增图书和初始馆藏副本。 |
| PUT | `/books/:id` | 修改图书信息及馆藏总量。 |
| DELETE | `/books/:id` | 删除无借阅历史的图书。 |
| POST | `/books/:id/borrow` | 借阅；可传 `{ "copyCode": "BK-001-01" }`。 |
| POST | `/books/:id/return` | 归还该图书的一条活动记录；可传 `recordId` 或 `copyCode`。 |
| GET | `/borrow-records` | 查询演示用户的借阅和归还记录。 |
| POST | `/borrow-records/:id/return` | 按借阅记录编号归还。 |
| POST | `/auth/register` | 用学号和密码创建学生账号。 |
| POST | `/auth/login` | 登录并获取 JWT。 |
| GET | `/auth/me` | 获取当前登录账号信息。 |

输入错误通常返回 400；资源不存在返回 404；库存不足、重复归还或存在关联历史等冲突返回 409；未处理服务器异常返回 500。错误响应形如 `{ "error": { "code": "OUT_OF_STOCK", "message": "当前没有可借副本。" } }`。

## 本地开发环境要求

- Windows 11、Node.js 24.22.3（或兼容的 Node.js 24）、npm、Git。
- 要在本机开发或运行本地版时，前后端分别运行。
- PowerShell 中使用 `npm.cmd` 和 `npx.cmd`。

只想访问已部署的网站时，无需安装上述开发环境，直接使用本 README 顶部的线上网址即可。

## 安装与数据库初始化

在 PowerShell 中打开两个终端。首次克隆项目后，在后端目录安装依赖并创建本地环境文件：

```powershell
cd D:\Internet教程\作业一\internet\server
npm.cmd install
Copy-Item .env.example .env
```

`.env` 默认内容为：

```text
DATABASE_URL="file:./prisma/dev.db"
PORT=3000
```

生成 Prisma Client、应用仓库内迁移、运行种子数据：

```powershell
npm.cmd run db:generate
npm.cmd run db:deploy
npm.cmd run db:seed
```

以后修改 `schema.prisma` 时，在开发环境生成并应用新迁移：

```powershell
npm.cmd run db:migrate -- --name describe_change
npm.cmd run db:generate
```

`db:seed` 可重复运行，不会重复创建种子副本，也不会把已有的真实借阅记录改回初始状态。不要将 `.env` 或本地 SQLite 数据库提交到 Git。

## 本地开发启动方式

终端一启动后端：

```powershell
cd D:\Internet教程\作业一\internet\server
npm.cmd run dev
```

终端二启动前端：

```powershell
cd D:\Internet教程\作业一\internet\web
npm.cmd install
npm.cmd run dev
```

本地开发时浏览器打开 `http://localhost:5173`。后端健康检查地址为 `http://localhost:3000/api/health`。这些地址只用于本机开发；线上网站请访问本 README 顶部的 Cloudflare 地址。

## 检查方法

前端静态检查与生产构建：

```powershell
cd D:\Internet教程\作业一\internet\web
npm.cmd run lint
npm.cmd run build
```

后端接口可以用浏览器、PowerShell `Invoke-RestMethod` 或 VS Code REST Client 手动检查。例如：

```powershell
Invoke-RestMethod http://localhost:3000/api/health
Invoke-RestMethod http://localhost:3000/api/books
Invoke-RestMethod 'http://localhost:3000/api/books?search=程序&category=计算机'
```

数据库持久化检查：完成借阅后刷新页面或停止并重启服务，再打开图书详情和“我的借阅”确认记录与库存仍然存在。库存边界、非法请求、重复归还和管理接口也应在隔离的测试数据上检查。

## 线上部署记录

- Cloudflare D1 的三份迁移已应用：数据库表结构、初始图书数据和借还状态触发器。
- `npm.cmd run deploy` 已成功构建前端并部署 Worker。
- 线上地址：[https://class-shared-books.yeyuyang-library.workers.dev/](https://class-shared-books.yeyuyang-library.workers.dev/)。

## 当前限制

- 学号由用户自行填写，系统不连接学校身份源验证学籍；忘记密码需管理员协助处理。
- 不模拟到期日期、预约、罚款或多账号并发借阅策略。
- 线上 Worker 使用 D1；本地开发版仍使用 SQLite。二者的数据不会自动同步。
- 这是课程演示项目，线上地址为公开访问；没有账号和权限限制。

## 开发过程记录

Git 记录保留了前端、后端和 Cloudflare 部署的开发过程。Cloudflare 部署与更新说明见 [`cloudflare/README.md`](cloudflare/README.md)。

## AI 使用说明

AI 协助阅读课程资料与仓库、设计数据关系、实现服务端和前后端接口、整理说明文档及排查问题。实际使用记录见 [AI_USAGE.md](AI_USAGE.md)。提交前应由本人运行项目、理解关键代码并按课程要求补全学号、姓名和日期。
