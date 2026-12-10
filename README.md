# 班级共享书架

《Internet 开发》课程作业一：一个支持图书浏览、借阅、归还和管理的 Web 应用。项目提供本机开发版和 Cloudflare 线上版。

**线上网站：**[班级共享书架](https://class-shared-books.yeyuyang-library.workers.dev/)

https://class-shared-books.yeyuyang-library.workers.dev/

## 功能

- 浏览图书、搜索书名和作者、按分类及库存状态筛选。
- 查看图书详情、馆藏编号和位置。
- 学生注册后可以借书、还书并查看个人记录。
- 管理员可以维护书目、查看全体借阅记录，并在图书详情中查看每册在借图书对应的借阅学号。

## 技术结构

| 版本 | 前端 | 后端 | 数据库 |
| --- | --- | --- | --- |
| 本机开发 | Vue 3、Vite | Node.js、Express、Prisma | SQLite |
| Cloudflare 线上版 | Vue 3 静态资源 | Cloudflare Workers | Cloudflare D1 |

本机数据库和线上 D1 **彼此独立**。本机创建的账号、图书和借阅记录不会自动出现在 Cloudflare；线上新账号也不会同步到本机。

## 本机运行

需要 Node.js 24、npm 和 Git。在项目根目录打开两个 PowerShell 终端。

### 1. 初始化后端

```powershell
cd D:\Internet教程\作业一\internet\server
npm.cmd install
Copy-Item .env.example .env
```

编辑 `server/.env`，设置仅用于本机的 `JWT_SECRET`（至少 32 个字符），然后初始化数据库：

```powershell
npm.cmd run db:generate
npm.cmd run db:deploy
npm.cmd run db:seed
npm.cmd run dev
```

### 2. 启动前端

在第二个终端运行：

```powershell
cd D:\Internet教程\作业一\internet\web
npm.cmd install
npm.cmd run dev
```

打开 `http://localhost:5173`。本机后端健康检查地址是 `http://localhost:3000/api/health`。

新注册账号默认是学生。若要在本机授予管理员权限，在 `server` 目录运行：

```powershell
npm.cmd run db:promote-admin -- <已注册学号>
```

## Cloudflare 部署

Cloudflare 使用另一份数据库和账号。部署、迁移、配置管理员的步骤见 [`cloudflare/README.md`](cloudflare/README.md)。修改网页或 Worker 后，在 `cloudflare` 目录运行 `npm.cmd run deploy`。

## 数据与密钥

本机 SQLite 与 Cloudflare D1 相互独立，账号、书目和借阅记录不会自动同步。数据库结构和迁移脚本属于项目代码；本机数据库文件、`.env`、Cloudflare 本地变量和密钥不应纳入版本库。项目的 `.gitignore` 已排除这些本地文件。

## 项目目录

```text
internet/
├── cloudflare/       # Worker API、D1 迁移和线上部署说明
├── server/           # Express API、Prisma 模型和 SQLite 迁移
├── shared/           # 共享的初始书目数据
└── web/              # Vue 前端
```

## 检查命令

```powershell
# 前端静态检查和生产构建
cd D:\Internet教程\作业一\internet\web
npm.cmd run lint
npm.cmd run build

# 后端及 Worker 业务流程回归
cd D:\Internet教程\作业一\internet\server
npm.cmd run test:flows
```

## AI 使用说明

AI 协助阅读课程资料、设计和实现项目功能、整理文档及排查问题。使用记录见 [AI_USAGE.md](AI_USAGE.md)。提交课程作业前，请按课程要求补全个人信息，并确保自己理解提交的代码。
