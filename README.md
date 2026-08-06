# CanvasBlog - 个人技术博客系统

基于 Next.js + FastAPI + Canvas UI 的个人技术博客，用于记录和发表工作中遇到的技术问题。

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | Next.js 15 (App Router) + TypeScript + Tailwind CSS |
| UI | @canvas-ui/react (Canvas 粒子动画背景) + 自定义暗色主题 |
| 后端 | Python FastAPI + SQLAlchemy 2.0 |
| 数据库 | PostgreSQL |
| 认证 | JWT + RBAC (admin / user 角色) |

## 功能模块

- **RBAC 登录系统**：注册/登录，JWT Token 认证，admin/user 角色权限控制
- **个人主页**：用户信息展示、简介编辑、我的文章列表
- **文章模块**：Markdown 编辑/预览、发布/草稿、标签筛选、分页浏览
- **权限控制**：仅 admin 可发布/编辑/删除文章，普通用户只读

## 快速开始

### 1. 启动 PostgreSQL

```bash
createdb canvas_blog
```

### 2. 启动后端

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# 配置数据库连接（可选，默认 postgresql://postgres:postgres@localhost:5432/canvas_blog）
cp .env.example .env

# 初始化数据（创建 admin 用户 + 示例文章）
python seed.py

# 启动服务
uvicorn app.main:app --reload --port 8000
```

API 文档：http://localhost:8000/docs

默认管理员账号：`admin` / `admin123`

### 3. 启动前端

```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```

访问：http://localhost:3000

## 项目结构

```
canvasUI-blog/
├── backend/
│   ├── app/
│   │   ├── core/          # 配置、安全、依赖注入
│   │   ├── db/            # 数据库连接
│   │   ├── models/        # SQLAlchemy 模型
│   │   ├── schemas/       # Pydantic 数据校验
│   │   ├── routers/       # API 路由 (auth, articles)
│   │   └── main.py        # FastAPI 入口
│   ├── seed.py            # 数据初始化脚本
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/           # Next.js 页面
│   │   │   ├── login/     # 登录
│   │   │   ├── register/  # 注册
│   │   │   ├── articles/  # 文章列表 + 详情
│   │   │   ├── editor/    # 文章编辑器 (admin)
│   │   │   └── profile/   # 个人主页
│   │   ├── components/    # Canvas 背景、导航栏
│   │   └── lib/           # API 客户端、Auth Context
│   └── package.json
└── README.md
```

## API 接口

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | /api/auth/register | 注册 | 公开 |
| POST | /api/auth/login | 登录 | 公开 |
| GET | /api/auth/me | 当前用户 | 登录 |
| PUT | /api/auth/me | 更新资料 | 登录 |
| GET | /api/articles | 文章列表 | 公开 |
| GET | /api/articles/:id | 文章详情 | 公开 |
| POST | /api/articles | 创建文章 | admin |
| PUT | /api/articles/:id | 更新文章 | admin |
| DELETE | /api/articles/:id | 删除文章 | admin |
