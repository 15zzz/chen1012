# 接口文档

> 姓名：陈卓然 | 学号：24001011012 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
>
> 所有接口由 `frontend/js/chen_api.js` 统一封装，返回格式统一为：
>
> ```json
> { "code": 0, "message": "ok", "data": {} }
> ```
>
> 失败示例：`{ "code": 401, "message": "未登录或登录已过期", "data": null }`。
> 前端页面不直接访问数据库表，均通过本接口层调用；请求失败与错误信息输出到浏览器控制台。

## 一、公共数据接口

### 1. 职位列表
- 方法：`GET`（Supabase 表查询 `chen_jobs`）
- 调用：`ChenApi.jobList({ keyword, city, category, job_type, degree, sort, page, size })`
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| keyword | string | 否 | 关键词，匹配职位/公司/分类/城市/标签 |
| city | string | 否 | 城市 |
| category | string | 否 | 职位分类 |
| job_type | string | 否 | 实习 / 校招 |
| degree | string | 否 | 学历要求 |
| sort | string | 否 | default / newest / salary |
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页数量，默认 8 |

- 响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "total": 20,
    "page": 1,
    "size": 8,
    "list": [
      {
        "id": 1,
        "title": "前端开发实习生",
        "company_id": 1,
        "company_name": "字节跳动",
        "city": "北京",
        "district": "海淀区",
        "salary_min": 300,
        "salary_max": 400,
        "salary_unit": "元/天",
        "category": "前端开发",
        "tags": ["React", "可转正", "免费三餐"]
      }
    ]
  }
}
```

### 2. 职位详情
- 方法：`GET`（按 id 查询 `chen_jobs`）
- 调用：`ChenApi.jobDetail(id)`
- 请求参数：`id`（number，必填，来自 URL `?id=`）
- 响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "id": 1,
    "title": "前端开发实习生",
    "company_name": "字节跳动",
    "duty": ["负责抖音电商后台管理系统的页面开发与维护"],
    "require": ["熟悉 HTML5 / CSS3 / JavaScript（ES6+）"]
  }
}
```

### 3. 职位搜索
- 调用：`ChenApi.searchJobs(keyword, page, size)`
- 说明：等价于 `jobList({ keyword, page, size })`，关键词匹配职位名称、公司、分类、城市与标签。
- 响应：同「职位列表」。

### 4. 企业列表 / 详情
- 调用：`ChenApi.companyList({ keyword, industry, page, size })`、`ChenApi.companyDetail(id)`
- 响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": { "id": 1, "name": "字节跳动", "industry": "互联网", "scale": "10000人以上", "city": "北京", "jobs_count": 186 }
}
```

## 二、账号接口（PostgreSQL 函数）

### 5. 登录
- 方法：`POST` → `rpc/chen_login`
- 调用：`ChenApi.login(email, password)`
- 请求参数：

```json
{ "p_email": "admin@chen.com", "p_password": "Admin123456" }
```

- 响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "token": "5f150a47-5346-44e7-9be4-d061d6287d50",
    "expire_time": "2026-12-10T08:42:59.557348+00:00",
    "user": { "id": 1, "email": "admin@chen.com", "name": "陈卓然", "role": "admin" }
  }
}
```

- 失败：`{ "code": 401, "message": "邮箱或密码错误", "data": null }`

### 6. 注册
- 方法：`POST` → `rpc/chen_register`
- 调用：`ChenApi.register({ email, password, name, school, major, degree, graduation_year, student_no })`
- 校验：邮箱格式、密码长度 ≥ 6、邮箱唯一；密码使用 bcrypt（pgcrypto `crypt`）加密存储。
- 响应示例：

```json
{
  "code": 0,
  "message": "注册成功",
  "data": { "token": "uuid", "expire_time": "2026-12-10T08:42:59+00:00", "user": { "id": 3, "role": "student" } }
}
```

### 7. 会话校验 / 退出
- 调用：`ChenApi.session(token)`、`ChenApi.logout(token)`
- 响应：成功 `{ "code": 0, "data": { "user": { ... } } }`；失效 `{ "code": 401, "message": "登录已过期，请重新登录" }`

## 三、投递接口

### 8. 投递职位
- 调用：`ChenApi.applyJob(token, jobId)`
- 说明：校验登录；按邮箱匹配学生信息，不存在则自动创建学生记录；重复投递返回 409。
- 响应示例：

```json
{ "code": 0, "message": "投递成功", "data": { "id": 22, "status": "已投递", "apply_time": "2026-12-03 17:20" } }
```

### 9. 我的投递
- 调用：`ChenApi.myApplications(token)`
- 响应示例：

```json
{ "code": 0, "data": [{ "id": 1, "job_id": 1, "status": "已投递", "apply_time": "2026-11-29 10:12", "job_title": "前端开发实习生", "company_name": "字节跳动" }] }
```

## 四、后台接口（均需管理员 token）

### 10. 统计概览
- 调用：`ChenApi.stats(token)`
- 响应示例：

```json
{
  "code": 0,
  "data": {
    "totals": { "jobs": 20, "companies": 20, "students": 20, "applications": 21 },
    "categories": [{ "name": "前端开发", "count": 3 }],
    "trend": [{ "date": "11-23", "count": 1 }]
  }
}
```

### 11. 后台列表（搜索 + 分页）
- 调用：`ChenApi.adminList(token, entity, keyword, page, size)`
- `entity`：`jobs` / `companies` / `students`
- 响应示例：

```json
{ "code": 0, "data": { "total": 20, "page": 1, "size": 8, "list": [{ "id": 17, "title": "Android 开发实习生" }] } }
```

### 12. 新增 / 编辑
- 调用：`ChenApi.adminSave(token, entity, id, data)`
- `id` 为 `null` 时新增，否则更新；`data` 字段与前台展示字段一致（不含 `chen_` 前缀）。
- 响应示例：`{ "code": 0, "message": "保存成功", "data": { "id": 1000, "title": "..." } }`

### 13. 删除
- 调用：`ChenApi.adminDelete(token, entity, id)`
- 响应示例：`{ "code": 0, "message": "删除成功", "data": { "deleted": 1 } }`

## 五、AI 接口

### 14. AI 简历诊断 / 岗位辅助
- 方法：`POST` → Supabase Edge Function `chen_ai_review`
- 调用：`ChenApi.llm(payload)`
- 简历诊断请求示例：

```json
{
  "mode": "resume",
  "resumeText": "陈卓然，南京信息工程大学软件工程...",
  "jd": { "title": "前端开发实习生", "company": "字节跳动", "duty": ["..."], "require": ["..."], "tags": ["React"] },
  "algorithm": { "score": 72, "tier": "STRONG", "matchedSkills": ["react"], "missingSkills": ["Vue"], "matchedKeywords": [], "missingKeywords": [] },
  "history": [{ "role": "assistant", "content": "上一轮诊断内容" }]
}
```

- 岗位辅助请求示例：`{ "mode": "jd", "title": "前端开发实习生", "duty": ["..."], "require": ["..."], "category": "前端开发" }`
- 响应示例：

```json
{ "code": 0, "message": "ok", "data": { "content": "### 1. 匹配判断 ...", "model": "deepseek-ai/DeepSeek-V4-Flash" } }
```

> API Key 仅保存在 Edge Function 服务端环境变量 `SILICONFLOW_API_KEY` 中，前端代码与仓库不包含密钥。AI 服务不可用时接口返回 5xx，页面保留本地算法结果。
