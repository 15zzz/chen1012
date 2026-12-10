# 提示词记录

| 时间 | 提示词全文 | 大模型名称 |
| --- | --- | --- |
| 2026-11-30 15:59:11 | 在当前项目根目录创建 AGENTS.md，写入以下规则：项目结构与技术栈（前端 frontend/ 原生 HTML/CSS/JS，css/js/fonts/images 子目录；后台数据库用 supabase，cdn 下载到本地，每表 20 条模拟数据，所有修改在 frontend 目录，使用 supabase mcp）；命名与注释（类名/变量名/函数名/表名以 chen_ 开头，文件头注释块含姓名/学号/时间/大模型）；记录文件（chenzhuoran_prompt.md 追加提示词，chen_database.md 追加 SQL，一律追加不可覆盖）；前端约定（数据与错误输出到控制台，新页面在 index.html 追加超链接，detail 页面除外）。 | DeepSeek-V4-Pro |
| 2026-11-30 15:59:11 | 请初始化本项目：1、git init + .gitignore（排除 node_modules、.env）+ 首次提交；2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖；3、创建前端首页 index.html，包括姓名、学号、项目名称、项目类别（自选、模仿），所有完成的 html 页面的超链接，有 canvas 背景动画，主体是页面链接导航，页面美观；4、创建 readme.md，在根目录下，包括学号、姓名。 | DeepSeek-V4-Pro |
| 2026-11-30 16:06:55 | 创建运行后台的bat文件，在根目录下，运行后跳转到前端首页，注意字符集。 | DeepSeek-V4-Pro |
| 2026-11-30 16:25:02 | 安装mcp：claude mcp add --scope project --transport http supabase "https://mcp.supabase.com/mcp?project_ref=azxwijlgacnfdukxzxoq&features=docs%2Caccount%2Cdatabase%2Cdebugging%2Cdevelopment%2Cfunctions%2Cbranching%2Cfeedback%2Cnotebooks"。再安装skill：npx skills add supabase/agent-skills | DeepSeek-V4-Pro |
| 2026-11-30 16:38:11 | 修复 git 缺失 remote-https 助手的问题（重装修复 Git），并重跑 npx skills add supabase/agent-skills 完成 skill 安装。 | DeepSeek-V4-Pro |
| 2026-12-01 14:12:36 | 我的网站主题为大学生实习就业网页，模仿实习僧网页，要做电脑端的网页版 | DeepSeek-V4.1-Flash |
| 2026-12-03 16:40:00 | /spec 参考项目说明.txt、其他说明.txt、高级网页设计I三级项目实验指导书.docx，完成项目的规划，项目是pc端，项目名称 大学生实习就业网页，管理端首页地址加在我的页面中 | DeepSeek-V4.1-Flash |
| 2026-12-03 16:55:00 | 按已批准的 spec 实施：重建 Supabase 数据表与 RLS，实现统一接口层、登录注册、AI 简历诊断（本地加权算法 + Edge Function 调用硅基流动）、后台三实体 CRUD 与仪表盘、首页轮播/滚动监听等交互，并同步文档 | DeepSeek-V4.1-Flash |
| 2026-12-03 17:00:00 | 实现后台管理模块：后台登录注册、仪表盘（统计卡片 + 分类柱状图 + 近 7 天投递折线图）、职位/企业/学生三实体列表搜索分页与增删改、职位编辑弹窗 AI 生成岗位描述与技能标签 | DeepSeek-V4.1-Flash |
| 2026-12-03 17:05:00 | 实现 AI 简历诊断：纯原生 JS 加权可解释匹配算法（技能40/关键词25/经历20/教育15）、AI 诊断页面双栏布局、分数环与维度进度条、大模型分维度建议与追问 | DeepSeek-V4.1-Flash |
| 2026-12-03 17:35:00 | 验证并修复：补齐 Supabase 表与函数的 anon 授权、统一项目名称、核对后台 CRUD 与 AI 接口、更新项目文档与验收清单 | DeepSeek-V4.1-Flash |
| 2026-12-03 19:10:00 | 参考实习僧 PC 首页重做界面：蓝色渐变 banner、登录卡、职位分类侧栏、搜索面板、三色快捷入口、名企墙与全站蓝色主题 | DeepSeek-V4.1-Flash |
| 2026-12-03 20:10:00 | 按照实习僧职位列表截图重做 jobs.html：顶部搜索条、热门/最新切换、筛选标签、三列职位卡片、更多职位加载、四列页脚 | DeepSeek-V4.1-Flash |
| 2026-12-03 21:00:00 | 按截图进一步复刻首页：生成校园招聘海报背景、登录面板、深色简历诊断卡、右栏轮播与 4+10 Logo 墙、三色通栏、三列职位信息流 | DeepSeek-V4.1-Flash |
| 2026-12-03 21:40:00 | 继续按截图缩小差距：全站自适应 1024 宽度、头部 56px、首屏 248px、平面搜索区、紧凑轮播/卡片、站点信息压缩为一行并保留全部页面入口 | DeepSeek-V4.1-Flash |
| 2026-12-03 22:20:00 | 首页细节打磨：头部仅保留登录与企业入口、压缩首屏与轮播、生成轮播海报图、缩小卡片字号与间距、修正轮播箭头遮挡 | DeepSeek-V4.1-Flash |
| 2026-12-03 23:05:00 | 首屏标题改为蓝色横幅 + 橙色副条样式，分类补齐 13 项，按 1920 截图缩放对比参考图 | DeepSeek-V4.1-Flash |
| 2026-12-04 09:10:00 | 按参考图补齐细节：首页头部仅保留企业入口、登录面板增加微信二维码、分类改两行文案、精选 Logo 改 5 家、新增右侧悬浮工具栏 | DeepSeek-V4.1-Flash |
| 2026-12-05 10:30:00 | 参考 D:\网页设计\高网作业 的高保真版式重做首页：迁移实习僧 Banner/推广图/企业 Logo 资源与样式，接入动态职位数据、搜索、Tab 切换、页脚与悬浮工具条 | DeepSeek-V4.1-Flash |
| 2026-12-05 11:10:00 | 清理重复 BOM，统一企业 Logo 展示尺寸与企业名称样式 | DeepSeek-V4.1-Flash |
| 2026-12-05 12:20:00 | 根据项目内容填写三级项目报告：基本信息表、章节截图（14 张）、第三章 AI 使用说明与总结，不确定项标红 | DeepSeek-V4.1-Flash |
| 2026-12-09 10:00:00 | 阶段3：更新 README、导出数据库 SQL、编写视频录制脚本、整理提交材料压缩包 | DeepSeek-V4.1-Flash |
| 2026-12-10 09:30:00 | 按实习僧截图调整首页比例：新增顶部活动横幅与学生登录卡、内容区收窄至 78vw、压缩 Banner/小卡/分类行高、三色条保持一行 | DeepSeek-V4.1-Flash |
| 2026-12-10 11:00:00 | 按实际实习僧截图重做首屏：使用参考横幅裁剪图与登录卡覆盖、Banner 替换、内容 76vw、5 张小卡、企业墙移入主栏 | DeepSeek-V4.1-Flash |
| 2026-12-10 11:30:00 | 隐藏顶部横幅中覆盖的登录二维码块，保留参考横幅原样 | DeepSeek-V4.1-Flash |
