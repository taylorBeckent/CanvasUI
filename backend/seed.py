"""Seed script: creates an admin user and sample technical articles."""
from app.core.security import hash_password
from app.db.session import SessionLocal, Base, engine
from app.models.models import Article, RoleEnum, User

Base.metadata.create_all(bind=engine)
db = SessionLocal()

SAMPLE_ARTICLES = [
    {
        "title": "Docker 容器网络不通的完整排查思路",
        "summary": "记录一次 Docker 容器之间无法通过服务名互相访问的排查全过程，涵盖网络模式、DNS 解析与防火墙。",
        "tags": "Docker,DevOps,网络",
        "content": """## 问题描述

在本地搭建微服务开发环境时，使用 `docker-compose` 启动了多个服务，但容器之间无法通过服务名互相访问，报错：

```
curl: (6) Could not resolve host: user-service
```

## 排查过程

### 1. 确认网络模式

首先检查容器使用的网络：

```bash
docker network ls
docker inspect <container_id> | grep NetworkMode
```

发现容器运行在默认的 `bridge` 网络上，而默认 bridge 网络**不支持**通过容器名进行 DNS 解析。

### 2. 验证 DNS 解析

进入容器内部测试：

```bash
docker exec -it web-service sh
nslookup user-service
```

确认 DNS 无法解析服务名。

### 3. 检查自定义网络

只有**自定义网络**（user-defined network）才内置 DNS 服务发现能力。

## 解决方案

在 `docker-compose.yml` 中显式定义网络：

```yaml
services:
  web-service:
    networks:
      - app-network
  user-service:
    networks:
      - app-network

networks:
  app-network:
    driver: bridge
```

重启后服务名解析恢复正常。

## 经验总结

> 默认 bridge 网络与自定义网络的核心区别在于：自定义网络提供自动 DNS 解析，而默认网络只能通过 IP 互通。

生产环境中务必使用自定义网络，并合理规划网络隔离。
""",
    },
    {
        "title": "Python 异步编程中的常见陷阱与最佳实践",
        "summary": "在 FastAPI 项目中混用同步与异步代码导致接口响应变慢，本文分析原因并给出解决方案。",
        "tags": "Python,FastAPI,异步",
        "content": """## 问题描述

在 FastAPI 项目中，部分接口响应时间异常偏高，QPS 上不去。经过排查，发现是在 `async` 路由中调用了同步阻塞函数。

## 原因分析

FastAPI 基于事件循环（event loop）运行。如果在协程中调用阻塞函数，会阻塞整个事件循环：

```python
# 错误示范：在 async 路由中调用同步阻塞函数
@app.get("/data")
async def get_data():
    result = requests.get("https://api.example.com")  # 阻塞！
    return result.json()
```

`requests.get` 是同步 IO，会卡住事件循环，导致其他请求全部等待。

## 解决方案

### 方案一：改用异步 HTTP 客户端

```python
import httpx

@app.get("/data")
async def get_data():
    async with httpx.AsyncClient() as client:
        result = await client.get("https://api.example.com")
    return result.json()
```

### 方案二：使用 run_in_executor

对于无法改造的同步代码，可以放到线程池执行：

```python
import asyncio

@app.get("/data")
async def get_data():
    loop = asyncio.get_event_loop()
    result = await loop.run_in_executor(None, blocking_function)
    return result
```

### 方案三：使用同步路由

如果整个路由都是同步逻辑，直接定义为普通函数，FastAPI 会自动放到线程池：

```python
@app.get("/data")
def get_data():  # 注意：不是 async def
    return requests.get("https://api.example.com").json()
```

## 经验总结

- `async def` 路由内禁止调用阻塞 IO
- CPU 密集型任务考虑 `ProcessPoolExecutor`
- 使用 `time.sleep` 调试异步代码是大忌，请用 `asyncio.sleep`
""",
    },
    {
        "title": "Next.js App Router 数据获取策略实践",
        "summary": "在 Next.js App Router 中如何正确选择 Server Component 与 Client Component 的数据获取方式。",
        "tags": "Next.js,React,SSR",
        "content": """## 背景

迁移到 Next.js App Router 后，数据获取的方式发生了根本变化。本文总结项目中的实践经验。

## 核心原则

### 1. 优先使用 Server Component

Server Component 在服务端渲染，可以直接访问数据库，且不会增加客户端 JS 体积：

```tsx
// app/posts/page.tsx
export default async function PostsPage() {
  const posts = await db.post.findMany();
  return <PostList posts={posts} />;
}
```

### 2. 交互组件使用 Client Component

需要 `useState`、`useEffect`、事件处理的组件标记为客户端组件：

```tsx
"use client";

export function LikeButton({ postId }: { postId: number }) {
  const [liked, setLiked] = useState(false);
  return <button onClick={() => setLiked(!liked)}>赞</button>;
}
```

### 3. 客户端数据获取用 SWR / React Query

```tsx
"use client";
import useSWR from "swr";

export function UserProfile({ id }: { id: number }) {
  const { data, isLoading } = useSWR(`/api/users/${id}`, fetcher);
  if (isLoading) return <Skeleton />;
  return <Profile data={data} />;
}
```

## 常见误区

| 误区 | 正确做法 |
|------|----------|
| 在 Client Component 直接查数据库 | 通过 API 或 Server Component 获取 |
| 所有组件都标记 "use client" | 尽量下沉客户端边界 |
| 在 Server Component 使用 useState | 拆分出 Client Component |

## 总结

数据获取下沉到服务端，交互边界尽量小，是 App Router 性能优化的关键。
""",
    },
    {
        "title": "Git 合并冲突导致代码丢失的惨痛教训",
        "summary": "一次错误的 git rebase 操作导致同事半天的代码消失，复盘整个事故与预防措施。",
        "tags": "Git,团队协作,事故复盘",
        "content": """## 事故经过

周五下午，同事在 feature 分支开发完功能后执行了 `git rebase main`，解决冲突时误选了 `--ours`，导致 main 上的新代码被覆盖。更糟的是随后执行了 `git push --force`。

## 影响范围

- main 分支上 3 个已合并的 PR 代码丢失
- 其他同事 pull 后出现各种诡异 bug
- 回滚耗时约 2 小时

## 救援过程

### 1. 使用 reflog 找回提交

```bash
git reflog
# 找到 force push 之前的 commit hash
git reset --hard <commit_hash>
git push --force-with-lease
```

`reflog` 记录了本地所有 HEAD 变动，是最后的救命稻草。

### 2. 从其他同事本地恢复

幸好朋友 A 在事故前 pull 过完整代码，从他的本地仓库重新推送。

## 预防措施

1. **禁用裸 `--force`**，统一使用 `--force-with-lease`
2. **保护主分支**，在 GitLab/GitHub 设置 branch protection
3. **rebase 前必备份**：`git branch backup-branch`
4. **解决冲突要逐个确认**，不要无脑 `--ours` / `--theirs`

## 经验总结

> 任何改写历史的操作（rebase、amend、reset）都要假设它会出错，提前留好退路。

`--force-with-lease` 会在远程有他人新提交时拒绝推送，是团队协作的安全网。
""",
    },
    {
        "title": "MySQL 慢查询优化：从 8 秒到 50 毫秒",
        "summary": "一个列表接口响应缓慢，通过 EXPLAIN 分析执行计划并添加复合索引，性能提升 160 倍。",
        "tags": "MySQL,性能优化,数据库",
        "content": """## 问题描述

后台订单列表接口响应时间高达 8 秒，数据量约 200 万条。

## 定位问题

开启慢查询日志，定位到问题 SQL：

```sql
SELECT * FROM orders
WHERE status = 'paid' AND created_at > '2024-01-01'
ORDER BY created_at DESC
LIMIT 20;
```

使用 `EXPLAIN` 分析：

```
+----+-------------+--------+------+---------------+------+---------+------+---------+----------------+
| id | select_type | table  | type | possible_keys | key  | key_len | rows | Extra          |
+----+-------------+--------+------+---------------+------+---------+------+---------+----------------+
|  1 | SIMPLE      | orders | ALL  | NULL          | NULL | NULL    | 200w | Using filesort |
+----+-------------+--------+------+---------------+------+---------+------+---------+----------------+
```

`type=ALL` 表示**全表扫描**，`Using filesort` 表示额外排序，两者叠加导致性能灾难。

## 优化方案

### 添加复合索引

根据查询条件设计复合索引，遵循最左前缀原则：

```sql
ALTER TABLE orders ADD INDEX idx_status_created (status, created_at);
```

### 再次 EXPLAIN

```
type=range, key=idx_status_created, Extra=Using index condition
```

## 优化效果

| 指标 | 优化前 | 优化后 |
|------|--------|--------|
| 响应时间 | 8000ms | 50ms |
| 扫描行数 | 200 万 | 约 3000 |

## 经验总结

- 复合索引字段顺序：等值查询列在前，范围查询列在后
- `ORDER BY` 字段尽量纳入索引，避免 filesort
- 避免 `SELECT *`，只取必要字段以利用覆盖索引
""",
    },
    {
        "title": "前端内存泄漏排查：一个被遗忘的 setInterval",
        "summary": "SPA 页面切换后内存持续上涨，最终定位到一个未清理的定时器和闭包引用。",
        "tags": "JavaScript,前端,性能优化",
        "content": """## 现象

用户反馈系统使用一段时间后越来越卡。通过 Chrome DevTools 的 Memory 面板抓取堆快照，发现内存随路由切换持续上涨，无法回收。

## 排查过程

### 1. 对比堆快照

切换页面 10 次后对比两次快照，发现大量 `Detached DOM tree` 和某个组件实例无法被回收。

### 2. 定位泄漏源

在可疑组件中发现：

```javascript
useEffect(() => {
  const timer = setInterval(() => {
    setData(fetchLatest());  // 持续引用组件状态
  }, 1000);
  // 忘记 return 清理函数！
}, []);
```

组件卸载后 `setInterval` 仍在运行，回调通过闭包持有组件引用，导致整个组件树无法被 GC。

## 解决方案

```javascript
useEffect(() => {
  const timer = setInterval(() => {
    setData(fetchLatest());
  }, 1000);
  return () => clearInterval(timer);  // 清理
}, []);
```

## 常见泄漏场景

1. 未清理的定时器 / 事件监听
2. 未取消的网络请求
3. 全局变量 / 缓存无限增长
4. 闭包意外持有大对象

## 经验总结

> 凡是 `useEffect` 中创建的资源（定时器、监听器、订阅），都必须在清理函数中释放。

养成"创建即清理"的肌肉记忆，能避免 90% 的前端内存泄漏。
""",
    },
    {
        "title": "Kubernetes Pod 频繁重启的排查记录",
        "summary": "生产环境某服务 Pod 反复 CrashLoopBackOff，从日志、探针到资源限制逐层排查。",
        "tags": "Kubernetes,DevOps,运维",
        "content": """## 问题描述

某服务部署到 K8s 后，Pod 状态反复在 `Running` 和 `CrashLoopBackOff` 之间切换。

## 排查步骤

### 1. 查看 Pod 事件

```bash
kubectl describe pod <pod-name>
```

发现事件：

```
Liveness probe failed: HTTP probe failed with statuscode: 503
Back-off restarting failed container
```

### 2. 查看容器日志

```bash
kubectl logs <pod-name> --previous
```

`--previous` 参数查看上一次崩溃的日志，发现应用启动时需要 30 秒加载模型，而存活探针 10 秒就开始检测。

### 3. 根因

应用启动慢于探针超时时间，K8s 误判容器不健康并反复重启，形成恶性循环。

## 解决方案

调整探针配置，增加初始化等待：

```yaml
livenessProbe:
  httpGet:
    path: /health
    port: 8080
  initialDelaySeconds: 60
  periodSeconds: 10
  failureThreshold: 3
startupProbe:
  httpGet:
    path: /health
    port: 8080
  failureThreshold: 30
  periodSeconds: 2
```

引入 `startupProbe` 专门处理慢启动场景，启动完成前不会触发 liveness 检测。

## 经验总结

- 慢启动应用务必配置 `startupProbe`
- `initialDelaySeconds` 要覆盖最坏启动时间
- 健康检查接口要轻量，避免依赖外部服务
""",
    },
    {
        "title": "Redis 缓存击穿与雪崩的防御实践",
        "summary": "大促期间缓存集中过期引发数据库压力暴增，本文梳理缓存三大问题的防御方案。",
        "tags": "Redis,缓存,高并发",
        "content": """## 背景

大促活动中，数据库 CPU 突然飙升至 100%，排查发现是热点 key 缓存过期瞬间，大量请求穿透到数据库。

## 三大缓存问题

### 1. 缓存穿透

查询不存在的数据，缓存无法命中，请求全部打到数据库。

**防御**：
- 缓存空值（设置短 TTL）
- 布隆过滤器拦截非法请求

### 2. 缓存击穿

热点 key 过期瞬间，高并发请求同时重建缓存。

**防御**：
- 互斥锁（setnx）保证只有一个请求重建
- 热点 key 永不过期 + 异步更新

```python
def get_data(key):
    value = redis.get(key)
    if value:
        return value
    # 互斥锁
    if redis.set(f"lock:{key}", 1, nx=True, ex=10):
        try:
            value = db.query(key)
            redis.set(key, value, ex=3600)
        finally:
            redis.delete(f"lock:{key}")
        return value
    time.sleep(0.05)
    return get_data(key)
```

### 3. 缓存雪崩

大量 key 同时过期，或 Redis 宕机。

**防御**：
- 过期时间加随机抖动
- 多级缓存（本地缓存 + Redis）
- 熔断降级

```python
ttl = 3600 + random.randint(0, 600)  # 随机抖动
```

## 经验总结

| 问题 | 核心特征 | 关键防御 |
|------|----------|----------|
| 穿透 | 查不存在的数据 | 布隆过滤器 |
| 击穿 | 单个热点 key 过期 | 互斥锁 |
| 雪崩 | 大量 key 同时过期 | 随机 TTL |

缓存设计要从最坏情况出发，做好兜底与降级。
""",
    },
]

if not db.query(User).filter(User.username == "admin").first():
    admin = User(
        username="admin",
        email="admin@blog.dev",
        hashed_password=hash_password("admin123"),
        role=RoleEnum.admin,
        bio="全栈工程师。记录工作中踩过的坑与解决方案，分享技术思考。",
    )
    db.add(admin)
    db.commit()
    db.refresh(admin)

    for item in SAMPLE_ARTICLES:
        db.add(Article(**item, is_published=True, author_id=admin.id))
    db.commit()
    print(f"Seed completed: admin user + {len(SAMPLE_ARTICLES)} articles created")
else:
    print("Admin user already exists, skipping seed")

db.close()
