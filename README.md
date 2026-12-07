# 班级共享书架——图书借阅管理系统

《Internet 开发》课程作业一。项目保留原有 Vue 3 页面布局、颜色、字号、图书封面和交互方式，并在此基础上接入 Express、Prisma 和 SQLite。图书、馆藏副本和借阅记录由数据库保存，刷新或重启服务后仍可读取。

## 功能

- 图书目录、详情页、关键词搜索、分类筛选和库存状态筛选。
- 图书副本与馆藏位置展示；借阅时扣减库存并创建借阅记录，归还时更新记录并恢复库存。
- “我的借阅”展示演示读者的借阅和归还历史。
- 图书管理支持新增、修改和删除；减少库存时保留已借出副本，带历史记录的图书不能删除。
- API 参数校验、重复操作保护、事务、统一错误响应和接口 404。
- 数据库初次迁移与幂等种子数据；保留原有 4 种书目、书名作者、分类、简介、封面样式、馆藏编号、位置和初始借阅状态。

## 技术栈

| 部分 | 技术 |
| --- | --- |
| 前端 | Vue 3、Composition API、Vue Router、Vite、JavaScript、CSS、Fetch API |
| 后端 | Node.js、Express 5、REST API、Prisma ORM 7.10.1 |
| 数据库 | SQLite |
| SQLite 驱动 | `better-sqlite3` 与 `@prisma/adapter-better-sqlite3` 7.10.1 |

Prisma Client 和 SQLite 适配器使用 Prisma 7.10.1。为避免与当前 Prisma 8 CLI 命令冲突，Prisma 7 CLI 以 `@prisma/prisma7` 包安装，并通过 `prisma7` 命令运行；这套 `schema.prisma` / Migrate 配置不使用 Prisma 8 ORM 命令。

## 目录结构

```text
internet/
├── shared/initial-books.json       # 前后端共用的原始演示书目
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

浏览器中的 Vue 页面通过 `web/src/api/` 请求 `/api`。Vite 开发服务器将这些请求代理到 `http://localhost:3000`。Express 校验请求并调用 Prisma；Prisma 通过 SQLite 适配器读写 `server/prisma/dev.db`。借阅和归还使用数据库事务，同时更新馆藏副本、可借库存与借阅记录。

## 数据库模型

| 模型 | 主要字段 | 关系与用途 |
| --- | --- | --- |
| `User` | `id`、`username`、`createdAt` | 一个用户对应多条借阅记录；当前种子用户为 `demo-reader`。 |
| `Book` | 书名、作者、分类、封面展示字段、`totalStock`、`availableStock` | 一种图书对应多份馆藏副本。 |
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

输入错误通常返回 400；资源不存在返回 404；库存不足、重复归还或存在关联历史等冲突返回 409；未处理服务器异常返回 500。错误响应形如 `{ "error": { "code": "OUT_OF_STOCK", "message": "当前没有可借副本。" } }`。

## 环境要求

- Windows 11、Node.js 24.22.3（或兼容的 Node.js 24）、npm、Git。
- 依赖安装与 Prisma 版本核对完成后，前后端分别运行。
- PowerShell 中使用 `npm.cmd` 和 `npx.cmd`。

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

## Windows 启动方式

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

浏览器打开 `http://localhost:5173`。后端健康检查地址为 `http://localhost:3000/api/health`。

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

### 本次执行记录（2026-12-07）

- `web`: `npm.cmd run build` 通过；`npm.cmd run lint` 通过，0 errors、113 条 Vue 排版 warning。
- Node.js 语法及 JSON 文件检查通过。
- 将首次迁移 SQL 应用到隔离的 SQLite 文件后，检查了 4 本初始图书、11 个副本、5 条初始借阅记录、借还事务和关闭后重开数据库的数据持久性，均通过。该检查直接使用 `better-sqlite3` 执行迁移 SQL，不能替代 Prisma CLI 或 HTTP API 的集成测试。
- Prisma CLI 生成测试未通过：环境预装 Prisma 8.0.0-rc.40，但 ORM Client/适配器是 7.10.1；项目已将 CLI 配置为 Prisma 官方提供的 `@prisma/prisma7` 并行命令。npm registry DNS 失败，无法下载该包并刷新 `server/package-lock.json`。
- `npm.cmd audit` 因无法连接 npm registry 而未能返回安全报告。尝试启动 Vite 开发服务器时 Vite 已启动，但当前沙箱拒绝本地 TCP socket，PowerShell 无法访问页面；真实 HTTP API 与浏览器交互因此未在此环境完成。

## 当前限制

- 没有注册、登录、身份认证或管理员权限；所有浏览器操作共用 `demo-reader` 演示账号，借阅记录不按真实个人隔离。
- 不模拟到期日期、预约、罚款或多账号并发借阅策略。
- SQLite 用于本地课程作业，不适合作为多人生产图书馆系统的部署方案。
- 当前运行环境的 npm registry DNS 解析失败，无法在这里下载 Prisma 7 CLI 包、刷新后端锁文件、生成 Prisma Client 或启动真实数据库接口。首次在可联网环境执行 `npm.cmd install` 会安装 `@prisma/prisma7` 并同步后端锁文件；然后再按上述步骤运行。前端 build/lint 已在现有依赖上运行。

## 开发过程记录

此前 Git 记录保留了初始化、Vue 3 迁移、搜索与借还、本地借阅持久化以及 API 数据访问封装等阶段。本次在现有前端基础上补齐 Prisma/SQLite 服务端与完整联调；没有重写 Git 历史，也没有自动提交或推送。

## AI 使用说明

AI 协助阅读课程资料与仓库、设计数据关系、实现服务端和前后端接口、整理说明文档及排查问题。实际使用记录见 [AI_USAGE.md](AI_USAGE.md)。提交前应由本人运行项目、理解关键代码并按课程要求补全学号、姓名和日期。
