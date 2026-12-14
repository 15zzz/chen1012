# 大学生实习就业网页（PC 端）

## 基本信息

| 项目 | 内容 |
| --- | --- |
| 项目名称 | 大学生实习就业网页 |
| 姓名 / 学号 | 陈卓然 / 24001011012 |
| 项目类别 | 自选 / 模仿（版式与信息架构参考「实习僧」官网） |
| 适配终端 | 电脑端网页版 |
| Git 仓库 | https://github.com/15zzz/chen1012 |
| 在线访问（GitHub Pages） | https://15zzz.github.io/chen1012/ （管理端：https://15zzz.github.io/chen1012/frontend/admin/login.html ） |

## 项目简介

面向大学生的实习与就业信息平台，首页按实习僧 PC 版式复刻：顶部导航、简历推广卡 + 分类侧栏、职位数数字瓦片、搜索、秋招 Banner、推广小卡、热门企业、三色活动条、三列职位流。提供职位搜索筛选、企业浏览、登录注册、个人中心、在线投递、AI 简历诊断，以及配套后台管理系统（仪表盘、职位/企业/学生管理、AI 辅助岗位发布）。

## 技术栈

- 前端：原生 HTML5 / CSS3 / JavaScript（ES6+），无框架、无 CDN
- 交互：轮播、Tab 切换、搜索筛选、分页、滚动吸顶、Canvas 图表、localStorage
- 数据与后端：Supabase（PostgreSQL + RLS + RPC + Edge Function）
- 鉴权：数据库函数 + 会话表（bcrypt 密码加密）
- AI：Supabase Edge Function `chen_ai_review` 代理硅基流动大模型 `deepseek-ai/DeepSeek-V4-Flash`，密钥不下发前端
- 扩展算法：加权可解释岗位匹配（技能 40% + 关键词 25% + 经历 20% + 教育 15%）

## 页面清单

### 前台（10 页）

| 页面 | 文件 | 说明 |
| --- | --- | --- |
| 首页 | `frontend/index.html` | 实习僧高保真版式、搜索、分类、Banner、企业墙、职位流 |
| 实习职位 | `frontend/jobs.html` | 关键词、城市、分类、学历筛选，排序与分页 |
| 职位详情 | `frontend/jobs-detail.html` | URL 传参、投递、收藏、相似职位 |
| 名企招聘 | `frontend/companies.html` | 企业列表、行业筛选、关键词搜索 |
| 企业详情 | `frontend/companies-detail.html` | 企业简介、在招职位 |
| AI 简历诊断 | `frontend/ai-review.html` | 本地匹配算法 + 大模型分维度建议 + 追问 |
| 个人中心（我的） | `frontend/resume.html` | 简历维护、投递记录、收藏、管理端入口 |
| 登录 | `frontend/login.html` | 表单校验、Canvas 验证码、登录态保持 |
| 注册 | `frontend/register.html` | 学生注册、自动登录 |
| 关于本站 | `frontend/about.html` | 项目说明、技术栈、数据说明 |

### 后台（6 页）

| 页面 | 文件 | 说明 |
| --- | --- | --- |
| 后台登录/注册 | `frontend/admin/login.html` | 管理员登录、注册、演示账号提示 |
| 仪表盘 | `frontend/admin/index.html` | 统计卡片、分类柱状图、近 7 天投递折线图 |
| 职位管理 | `frontend/admin/jobs.html` | 搜索、分页、增删改、AI 生成岗位描述与标签 |
| 企业管理 | `frontend/admin/companies.html` | 搜索、分页、增删改 |
| 学生管理 | `frontend/admin/students.html` | 搜索、分页、增删改 |
| 管理端入口 | `frontend/resume.html` | 个人中心提供「后台管理」链接 |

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

数据库函数：`chen_login`、`chen_register`、`chen_session`、`chen_logout`、`chen_apply_job`、`chen_my_applications`、`chen_stats`、`chen_admin_list`、`chen_admin_save`、`chen_admin_delete`。前端统一通过 `frontend/js/chen_api.js` 访问，响应格式为 `{ code, message, data }`。

- 完整 SQL：`chen_database.md`
- 导出文件：`database/chen_database.sql`
- 接口文档：`chen_interface.md`

## AI 与算法

1. `frontend/js/chen_match.js`：本地加权匹配，输出匹配分、分维度得分、命中/缺失技能与关键词、教育门槛判断
2. `frontend/js/chen_ai.js`：调用 `chen_ai_review` Edge Function，传入简历、JD 与算法结果，返回分维度诊断，并支持多轮追问
3. 后台职位编辑内置「AI 生成岗位描述/技能标签」，管理员确认后入库
4. 提示词记录：`chenzhuoran_prompt.md`（时间 / 提示词全文 / 模型）

## 目录结构

```
.
├── AGENTS.md                  # 项目开发规则
├── README.md                  # 项目说明
├── start.bat                  # 一键启动本地服务并打开首页
├── chenzhuoran_prompt.md      # 提示词记录（只追加）
├── chen_database.md           # 数据库 SQL 记录（只追加）
├── chen_interface.md          # 接口文档
├── 视频录制脚本.md            # 演示视频分镜与口播稿
├── database/
│   └── chen_database.sql      # 数据库导出
├── report_assets/             # 报告截图素材
├── 高级网页设计I 三级项目报告2026-已填写-最终.doc
└── frontend/
    ├── index.html / jobs.html / jobs-detail.html
    ├── companies.html / companies-detail.html
    ├── resume.html / login.html / register.html
    ├── ai-review.html / about.html
    ├── admin/                 # 后台管理页面
    ├── css/                   # style / chen_ref / chen_home / ai / admin
    ├── js/                    # 配置、接口、鉴权、算法、AI、公共交互
    ├── fonts/                 # iconfont 图标
    └── images/                # 首页素材、Banner、Logo、背景图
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

## 提交材料

| 内容 | 位置 |
| --- | --- |
| 源码（不含 node_modules） | `frontend/` 及根目录配置文件 |
| 提示词记录 | `chenzhuoran_prompt.md` |
| 数据库导出 | `database/chen_database.sql` |
| 项目报告 | `高级网页设计I 三级项目报告2026-已填写-最终.doc` |
| 演示视频 | 按 `视频录制脚本.md` 录制，MP4，1–3 分钟 |
| 提交压缩包 | `24001011012-陈卓然-三级项目提交.zip` |

演示视频要求：MP4、1–3 分钟、本人出镜或语音讲解，包含项目介绍、核心功能演示、技术亮点、AI 使用过程说明，真实运行、不剪辑拼接，命名为 `24001011012-陈卓然.mp4`。
