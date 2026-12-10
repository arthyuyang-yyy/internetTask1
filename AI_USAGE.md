# AI使用声明

课程原则：**可用AI、须声明、能解释**。本文件随开发更新，最终提交前由本人核对。

## 一、基本信息

| 项目 | 内容 |
| --- | --- |
| 作业名称 | 作业1 |
| 学号 | 待本人填写 |
| 姓名 | 待本人填写 |
| 提交日期 | 待实际提交时填写 |

## 二、总体声明

- [ ] 本次作业我未使用任何AI工具。
- [x] 本次作业使用了AI工具，下方记录实际使用情况；代码与设计的可解释性将在本人学习核对后确认。

## 三、所用AI工具清单

| 工具名称 | 提供方/来源 | 用途概述 |
| --- | --- | --- |
| Codex | OpenAI | 分析课程资料，辅助初始化仓库、选题、需求分析及项目文档 |

## 四、使用明细

| 对应模块/文件 | 用途（解决了什么问题） | 提示词或交互要点 | 采用程度 |
| --- | --- | --- | --- |
| README.md、.gitignore、AI_USAGE.md、仓库初始化 | 按已提供的课程总体要求建立作业仓库；上述文件由AI生成初稿 | 第3周先创建 internet 仓库，记录提交历史和AI使用，随后学习并完成作业一 | 直接采用 |
| README.md、AI_USAGE.md（主题与需求阶段） | AI生成图书借阅网站的需求、角色、功能验收标准、初步数据设计及本条使用记录初稿 | 用户确定图书借还主题，要求先完善文档，后由本人检查并push；区分计划与已实现功能 | 直接采用 |
| web/（Next.js 项目骨架） | 使用 create-next-app 初始化 JavaScript + App Router 项目，并安装 Next.js、React、ESLint 等依赖 | 按课程要求选择 JavaScript；保留仓库根目录已有文档与 Git 历史 | 直接采用 |
| web/src/app/page.js、page.module.css、globals.css、layout.js | AI编写图书目录首页初版、响应式样式、搜索与分类筛选交互及页面元信息；书目数据仍为演示数据 | 要求围绕班级共享书架设计首页，搜索书名/作者/分类，分类筛选，并清楚区分现有界面和未完成的借还功能；根据浏览器编译报错修正组合 CSS 类名，并运行生产构建确认编译通过 | 修改后采用，待本人学习核对 |
| web/src/data/books.js | 将书目演示数据集中管理，补充图书简介、出版信息和实体副本状态，并从副本状态计算可借数量 | 在保留首页搜索与分类筛选的基础上，让目录页和详情页读取同一份书目数据 | 待本人学习核对 |
| web/src/app/books/[id]/page.js、book-detail.module.css、page.js、page.module.css | 增加按图书编号访问的详情页；目录封面与“查看详情”链接跳转到对应图书，详情页展示简介、出版信息、馆藏位置和副本状态 | 先完成可浏览的详情页面；借阅、登录和数据库功能仍按 README 计划后续实现 | 待本人学习核对 |
| web/src/main.js、App.vue、router/index.js、views/*.vue、vite.config.js | 根据课程 Vue 3 内容，将原 Next.js/React 页面迁移为 Vue 单文件组件；用 Vue Router 实现目录、详情和未找到页面导航，复用原图书数据与页面样式 | 用户完成 Vue 3 学习后，要求根据课程 PPT 将作业项目调整为 Vue；保留现有页面功能和演示数据，不提前实现登录及数据库 | 待本人学习核对 |
| web/src/data/books.js、web/src/components/CatalogFilters.vue、BookCard.vue、CopyList.vue、web/src/views/HomeView.vue、BookDetailView.vue 及对应 CSS | 根据本次课程进度补齐图书搜索、真实分类和借阅状态筛选、借阅/归还演示、空结果提示、馆藏动态统计及父子组件通信；共用响应式演示书目保证目录与详情同步 | 用户已完成 Vue 3 第一至第六课，要求在现有项目上继续开发，使用已学的 `ref`、`computed`、数组方法、组件、props 和 emit；保留 Vue Router 与现有视觉设计，不引入后端或数据库 | AI 辅助编写并执行检查；本人需学习、核对和理解后再确认 |
| web/src/App.vue、web/src/data/books.js、web/src/views/RecordsView.vue 及对应 CSS、web/src/router/index.js | 在根组件恢复并持久化共享图书和借阅数据；增加借阅记录页和 `/records` 路由；登记借阅/归还时间、保持库存同步，并让搜索与分类筛选同步到 URL 查询参数；保留详情页与首页样式 | 用户已学习 Vue 3 组件通信、watch、生命周期、localStorage/JSON 与 Vue Router，要求沿用已学内容，检查已有组件，不重复拆分，不加入数据库或状态管理库，并保留未提交的依赖文件改动 | AI 辅助实现；用户需运行、检查并理解代码后确认 |
| web/src/api/*.js、web/src/data/books.js、web/src/views/ManageBooksView.vue、HomeView.vue、BookDetailView.vue、RecordsView.vue、web/src/router/index.js、README.md | 新增本地图书数据异步接口和图书管理页；支持新增、编辑、删除，校验书名/作者/库存，避免删除有借阅历史的书；为详情加载、借还和借阅记录补充状态提示与重复操作保护；整理 Axios 请求配置及未来 API 规划；通过 Node 脚本检查表单边界、借还、库存约束和 localStorage 恢复 | 用户完成 Vue 前端十四课，要求继续保留原视觉风格，使用 Promise/async/await 与 try/catch/finally，数据访问和页面展示适度分离；只使用浏览器本地演示数据，不实现真实后端、数据库或登录 | AI 辅助编写并执行检查；ESLint 与生产构建通过（ESLint 有格式类 warning）；浏览器本地页面核验因访问授权未获准而未执行，用户仍需运行、检查和理解后确认 |

以上是前端演示阶段的历史记录：当时使用 Vue 3 + Vite + Vue Router 和浏览器 localStorage，尚无登录、后端或数据库。后续已接入真实 API 与数据库，并加入账号权限；当前状态以 README 和下方后续记录为准。

## 五、可解释性确认

以下项目待本人完成学习和核对后勾选，不由AI代为确认：

- [ ] 我能说明本作业的整体设计、各模块作用与关键代码的实现思路；
- [ ] 教师抽查答辩时，我能复现并回答与AI生成内容相关的问题。

本人确认以上声明真实、准确。

学号/姓名：待本人确认填写　日期：待本人确认填写

## 六、后端与数据库阶段记录（2026-12-07）

以下内容是前述“本地演示数据、尚未接入后端”记录的后续开发阶段，保留前面的历史，不代表前面描述的阶段已经使用数据库。

| 文件范围 | AI 协助内容 | 人工核对与运行状态 |
| --- | --- | --- |
| `shared/initial-books.json`、`server/prisma/schema.prisma`、`server/prisma/migrations/`、`server/prisma/seed.js` | 从现有四本书和副本信息整理唯一种子数据源；设计 User、Book、BookCopy、BorrowRecord 关系、外键、状态和重复运行不重置借阅数据的初始化脚本。 | 保留原书名、作者、分类、简介、封面展示标记、馆藏编号、位置及初始借出状态。Prisma CLI 与 Client/适配器版本需本机保持兼容后执行迁移和种子。 |
| `server/src/`、`server/prisma7.config.ts` | AI 协助编写 Express API、参数校验、错误中间件、Prisma SQLite 初始化、图书 CRUD、事务式借阅/归还及演示账号处理。 | 本轮环境中的 Prisma CLI 是 8.0.0-rc.40，而 Prisma Client 和 SQLite 适配器为 7.10.1；已按 Prisma 官方并行安装方式改用 `@prisma/prisma7` 与 `prisma7` CLI。npm registry DNS 解析失败，未能下载该 CLI、刷新锁文件、生成客户端或实测数据库端点。 |
| `web/src/api/`、`web/src/views/`、`web/vite.config.js`、`web/src/App.vue` | 将原有前端 API 替换为 Fetch API 请求，增加 Vite `/api` 代理、网络错误提示、操作后刷新服务器数据；移除图书和借阅数据由 `localStorage` 作为最终来源的逻辑。 | 保留现有页面和交互风格。`npm.cmd run build` 通过；`npm.cmd run lint` 通过但仍有 113 条 Vue 排版 warning。Vite 启动成功，但沙箱拒绝本地 TCP socket，未完成浏览器人工验收。 |
| `README.md`、`.gitignore`、本文件 | 补齐后端启动、迁移、接口和数据限制说明，并记录本阶段 AI 协助范围。 | 本人需要安装/对齐依赖后启动前后端，检查数据库迁移、API、借还事务和页面刷新持久化，再确认并补填个人信息。未进行 Git commit 或 push。 |

补充检查：在独立 SQLite 文件上执行初始迁移 SQL，并核对初始图书/副本/借阅数、借还数据事务及关闭后重新打开数据库后的数据，均通过。该检查没有运行 Prisma Client 或 Express HTTP 接口。后端 CLI 安装、Prisma generate/API 集成、npm audit 和本地 HTTP 页面检查因 npm registry DNS 或沙箱 socket 限制未能完成；README 中已记录具体结果。

本阶段的项目代码包含 AI 辅助生成的内容。提交前应由本人阅读并理解 `server/src/routes/` 的请求处理与事务、`server/prisma/schema.prisma` 的外键关联、`server/prisma/seed.js` 的幂等初始化，以及 `web/src/api/` 的 HTTP 请求流程；需按课程要求如实申报 AI 使用并亲自运行验收。

## 七、登录与借还排查（2026-12-10）

- AI 阅读了 12 月 9 日新增的登录、权限、书目替换和迁移代码；这些代码已超出前述前端演示阶段。
- 修复详情页将管理员看到的全体借阅当作本人借阅的问题；归还按钮和查找记录均按当前学号过滤。
- 修复 Worker 将包含触发器修改的 D1 `meta.changes` 错当作单行计数的问题，避免借还成功却返回冲突错误。
- 统一 Worker 新密码与本地后端的盐编码方式，兼容旧 Worker 字节盐密码，使种子演示账号可以通过密码校验。
- 在 Worker 写入注册账号前检查 JWT 密钥配置，避免失败注册占用学号。
- 新增 `server/scripts/check-flows.cjs`：Express HTTP 与 Node 中的 Worker 业务检查各通过 29 个接口断言，另通过缺少密钥无残留账号及旧密码兼容检查。使用独立临时数据库，不改真实借阅数据。
- 前端 ESLint 错误检查及 Vite 生产构建通过；真实 workerd 启动失败，沙箱外重试与浏览器访问均未获授权。未完成页面点击及线上验收，未部署。
- 文档已区分当前代码、历史开发阶段及待验收的线上状态。Git 完整性以实际暂存/提交状态为准，未自动提交或推送。
