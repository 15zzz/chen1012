# 大学生实习就业网页（PC 端）

## 基本信息

| 项目 | 内容 |
| --- | --- |
| 项目名称 | 大学生实习就业网页 |
| 姓名 / 学号 | 陈卓然 / 24001011012 |
| 项目类别 | 自选 / 模仿（视觉与信息架构参考「实习僧」官网） |
| 适配终端 | 电脑端网页版（最小宽度 1200px） |
| Git 仓库 | https://github.com/15zzz/chen1012 |

## 项目简介

面向大学生的实习与就业信息平台，提供职位搜索与筛选、企业浏览、简历维护、在线投递、个人中心、AI 简历诊断，以及配套的后台管理系统（仪表盘、职位/企业/学生管理、AI 岗位辅助）。

## 技术栈

- 前端：原生 HTML5 / CSS3 / JavaScript（ES6+），无任何框架、无 CDN
- 交互与动画：Canvas 粒子背景、轮播、滚动监听、localStorage、Canvas 图表与验证码
- 图标：本地 iconfont 字体
- 数据与后端：Supabase（PostgreSQL），`supabase-js` 已下载到 `frontend/js/supabase.js`
- 鉴权：数据库函数 + 会话表（bcrypt 密码加密）
- AI：Supabase Edge Function `chen_ai_review` 代理硅基流动大模型（`deepseek-ai/DeepSeek-V4-Flash`）

## 页面清单

### 前台（10 页）

| 页面 | 文件 | 说明 |
| --- | --- | --- |
| 首页 | `frontend/index.html` | 搜索、精选轮播、分类、热门实习、名企推荐、页面导航 |
| 实习职位 | `frontend/jobs.html` | 多条件筛选、关键词搜索、排序、分页 |
| 职位详情 | `frontend/jobs-detail.html` | URL 传参加载详情、投递、收藏、相似职位 |
| 名企招聘 | `frontend/companies.html` | 企业列表、行业筛选、关键词搜索 |
| 企业详情 | `frontend/companies-detail.html` | 企业简介、在招职位 |
| AI 简历诊断 | `frontend/ai-review.html` | 本地加权匹配算法 + 大模型分维度建议 + 追问 |
| 个人中心（我的） | `frontend/resume.html` | 简历维护、投递记录、收藏、管理端入口 |
| 登录 | `frontend/login.html` | 表单校验、canvas 验证码、登录态保持 |
| 注册 | `frontend/register.html` | 学生注册、自动登录、写入学生表 |
| 关于本站 | `frontend/about.html` | 项目说明、技术栈、数据说明 |

### 后台（6 页，单独计算）

| 页面 | 文件 | 说明 |
| --- | --- | --- |
| 后台登录/注册 | `frontend/admin/login.html` | 管理员登录、注册，演示账号提示 |
| 仪表盘 | `frontend/admin/index.html` | 统计卡片 + 分类柱状图 + 近 7 天投递折线图 |
| 职位管理 | `frontend/admin/jobs.html` | 列表、搜索、分页、增删改、AI 生成岗位描述 |
| 企业管理 | `frontend/admin/companies.html` | 列表、搜索、分页、增删改 |
| 学生管理 | `frontend/admin/students.html` | 列表、搜索、分页、增删改 |
| 后台首页入口 | 个人中心「后台管理」 | `frontend/resume.html` 中提供 `admin/index.html` 链接 |

> 文件名包含 `detail` 的页面为详情页，不在首页列表中提供入口。

## 数据库与接口

业务表均以 `chen_` 开头：

| 表名 | 说明 | 数据量 |
| --- | --- | --- |
| `chen_companies` | 企业信息 | 20 |
| `chen_jobs` | 实习 / 校招职位 | 20 |
| `chen_categories` | 职位分类 | 20 |
| `chen_students` | 学生信息 | 20 |
| `chen_applications` | 投递记录 | 21 |
| `chen_users` | 登录账号（bcrypt 密码） | 2 |
| `chen_sessions` | 登录会话 | 动态 |

数据库函数提供统一接口：`chen_login`、`chen_register`、`chen_session`、`chen_logout`、`chen_apply_job`、`chen_my_applications`、`chen_stats`、`chen_admin_list`、`chen_admin_save`、`chen_admin_delete`。前端统一通过 `frontend/js/chen_api.js` 访问，响应格式为 `{ code, message, data }`。

完整建表、函数与测试数据见 `chen_database.md`，接口说明见 `chen_interface.md`。

## 目录结构

```
.
├── AGENTS.md                  # 项目开发规则
├── readme.md                  # 项目说明
├── start.bat                  # 一键启动本地服务并打开首页
├── chenzhuoran_prompt.md      # 提示词记录（只追加）
├── chen_database.md           # 数据库 SQL 记录（只追加）
├── chen_interface.md          # 接口文档
└── frontend/
    ├── index.html / jobs.html / jobs-detail.html
    ├── companies.html / companies-detail.html
    ├── resume.html / login.html / register.html
    ├── ai-review.html / about.html
    ├── admin/                 # 后台管理页面
    │   ├── login.html / index.html
    │   ├── jobs.html / companies.html / students.html
    │   ├── css/admin.css
    │   └── js/chen_admin.js
    ├── css/
    │   ├── style.css
    │   └── ai.css
    ├── js/
    │   ├── supabase.js        # Supabase 客户端（本地）
    │   ├── chen_config.js     # 数据库与 AI 配置
    │   ├── chen_data.js       # 本地模拟数据（离线兜底）
    │   ├── chen_api.js        # 统一接口层
    │   ├── chen_auth.js       # 登录态管理
    │   ├── chen_captcha.js    # canvas 图形验证码
    │   ├── chen_match.js      # 加权可解释匹配算法
    │   ├── chen_ai.js         # AI 诊断页逻辑
    │   ├── chen_app.js        # 公共逻辑与组件
    │   └── main.js            # 首页 Canvas 动画
    ├── fonts/                 # iconfont 图标
    └── images/
```

## 启动方式

双击根目录 `start.bat`：启动本地 HTTP 服务（端口 8000）并自动打开首页。

也可手动启动：

```bash
python -m http.server 8000 --directory frontend
```

访问 <http://localhost:8000/index.html>。

## 演示账号

| 角色 | 邮箱 | 密码 |
| --- | --- | --- |
| 管理员 | admin@chen.com | Admin123456 |
| 学生 | student@chen.com | Student123 |

## 数据来源切换

页面优先读取 Supabase 云端数据库；未配置或连接失败时自动降级为 `frontend/js/chen_data.js` 本地模拟数据，页脚显示当前数据来源。所有读取结果与错误信息均输出到浏览器控制台。
