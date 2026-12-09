-- ============================================================
-- 大学生实习就业网页 数据库导出（PostgreSQL / Supabase）
-- 姓名：陈卓然 | 学号：24001011012 | 时间：2026-12-09
-- 说明：由 chen_database.md 导出，包含建表、函数、RLS 策略与测试数据
-- ============================================================


-- ============================================================
-- 实习僧校园版 数据库结构（PostgreSQL / Supabase）
-- 命名规则：表名与字段名统一以 chen_ 开头
-- ============================================================

-- 1. 企业表
create table if not exists chen_companies (
  chen_id          bigint primary key,
  chen_name        text not null,
  chen_industry    text,
  chen_scale       text,
  chen_stage       text,
  chen_city        text,
  chen_logo_color  text,
  chen_jobs_count  integer default 0,
  chen_tags        jsonb default '[]'::jsonb,
  chen_desc        text
);
comment on table chen_companies is '企业信息表';

-- 2. 职位表
create table if not exists chen_jobs (
  chen_id            bigint primary key,
  chen_title         text not null,
  chen_company_id    bigint references chen_companies(chen_id),
  chen_company_name  text,
  chen_city          text,
  chen_district      text,
  chen_salary_min    integer,
  chen_salary_max    integer,
  chen_salary_unit   text default '元/天',
  chen_job_type      text,
  chen_category      text,
  chen_duration      text,
  chen_days_per_week integer,
  chen_degree        text,
  chen_tags          jsonb default '[]'::jsonb,
  chen_publish_time  text,
  chen_view_count    integer default 0,
  chen_duty          jsonb default '[]'::jsonb,
  chen_require       jsonb default '[]'::jsonb
);
comment on table chen_jobs is '实习 / 校招职位表';

-- 3. 职位分类表
create table if not exists chen_categories (
  chen_id    bigint primary key,
  chen_name  text not null,
  chen_icon  text
);
comment on table chen_categories is '职位分类表';

-- 4. 学生表
create table if not exists chen_students (
  chen_id              bigint primary key,
  chen_name            text not null,
  chen_student_no      text unique,
  chen_school          text,
  chen_major           text,
  chen_degree          text,
  chen_graduation_year integer,
  chen_phone           text,
  chen_email           text,
  chen_expect_city     text,
  chen_expect_job      text,
  chen_skills          text
);
comment on table chen_students is '学生（求职者）信息表';

-- 5. 投递记录表
create table if not exists chen_applications (
  chen_id         bigint primary key,
  chen_student_id bigint references chen_students(chen_id),
  chen_job_id     bigint references chen_jobs(chen_id),
  chen_status     text default '已投递',
  chen_apply_time text
);
comment on table chen_applications is '简历投递记录表';

-- 允许前端 anon 角色读取（演示用）
alter table chen_companies   enable row level security;
alter table chen_jobs        enable row level security;
alter table chen_categories  enable row level security;
alter table chen_students    enable row level security;
alter table chen_applications enable row level security;

create policy "chen_public_read_companies"  on chen_companies   for select using (true);
create policy "chen_public_read_jobs"       on chen_jobs        for select using (true);
create policy "chen_public_read_categories" on chen_categories  for select using (true);
create policy "chen_public_read_students"   on chen_students    for select using (true);
create policy "chen_public_read_apps"       on chen_applications for select using (true);

-- ============================================================
-- 测试数据（每张表 20 条以上）
-- ============================================================

-- 企业表数据
insert into chen_companies (chen_id, chen_name, chen_industry, chen_scale, chen_stage, chen_city, chen_logo_color, chen_jobs_count, chen_tags, chen_desc) values
  (1, '字节跳动', '互联网', '10000人以上', 'D轮及以上', '北京', '#325ab4', 186, '["免费三餐","弹性工作","下午茶"]', '全球化的内容与技术平台，旗下拥有抖音、今日头条、飞书等产品，致力于用技术连接世界。'),
  (2, '网易', '互联网', '10000人以上', '已上市', '杭州', '#cf3d3d', 132, '["五险一金","双休","年终奖"]', '以游戏、音乐、教育、电商为核心的互联网科技公司，打造有品质的产品与内容生态。'),
  (3, '阿里云', '云计算', '10000人以上', '已上市', '杭州', '#ff6a00', 98, '["技术大牛","股票期权","培训体系"]', '全球领先的云计算及人工智能科技公司，为全球客户提供云服务器、数据库与智能计算服务。'),
  (4, '小红书', '互联网社区', '1000-9999人', 'D轮及以上', '上海', '#ff2442', 76, '["氛围轻松","成长快","下午茶"]', '年轻人的生活方式社区，以真实、多元、向上的内容帮助用户发现美好生活。'),
  (5, '哔哩哔哩', '互联网', '1000-9999人', '已上市', '上海', '#fb7299', 65, '["二次元","弹性打卡","餐补"]', '国内知名的视频弹幕网站，围绕ACG文化构建多元内容生态与社区氛围。'),
  (6, '美团', '互联网', '10000人以上', '已上市', '北京', '#ffc300', 143, '["六险一金","扁平管理","班车"]', '以“帮大家吃得更好，生活更好”为使命的科技零售公司，业务覆盖外卖、到店、酒旅等。'),
  (7, '大疆创新', '智能硬件', '1000-9999人', '不需要融资', '深圳', '#1f2329', 54, '["硬件研发","专利激励","免费班车"]', '全球领先的无人飞行器与影像系统研发制造商，用技术创新重新定义飞行与拍摄。'),
  (8, '蔚来汽车', '新能源汽车', '1000-9999人', '已上市', '上海', '#0e9c8a', 87, '["新能源","股票期权","健身房"]', '全球化的智能电动汽车公司，致力于为用户创造愉悦的生活方式与出行体验。'),
  (9, '蚂蚁集团', '金融科技', '10000人以上', 'D轮及以上', '杭州', '#1677ff', 112, '["金融科技","技术驱动","年终奖"]', '以支付宝为核心的金融科技平台，为消费者与小微企业提供普惠金融服务。'),
  (10, '腾讯', '互联网', '10000人以上', '已上市', '深圳', '#0a84ff', 205, '["平台生态","导师制","免费班车"]', '以社交、游戏、金融科技为核心的互联网综合服务提供商，连接亿万用户。'),
  (11, '百度', '人工智能', '10000人以上', '已上市', '北京', '#2b6cff', 118, '["AI大模型","技术氛围","餐补"]', '拥有强大互联网基础的领先AI公司，在搜索、自动驾驶、大模型等方向持续投入。'),
  (12, '京东', '电子商务', '10000人以上', '已上市', '北京', '#e1251b', 156, '["供应链","六险一金","宿舍"]', '以供应链为基础的技术与服务企业，为消费者提供高品质的零售与物流体验。'),
  (13, '拼多多', '电子商务', '1000-9999人', '已上市', '上海', '#e02e24', 72, '["高成长","扁平","年终奖"]', '以“多实惠、多乐趣”为核心的电商平台，通过技术提升供应链效率。'),
  (14, '快手', '短视频', '1000-9999人', '已上市', '北京', '#ff5000', 91, '["短视频","弹性工作","下午茶"]', '面向普通人的短视频社区，用有温度的记录与分享连接每一个人。'),
  (15, '商汤科技', '人工智能', '1000-9999人', 'D轮及以上', '上海', '#1d3f8f', 63, '["计算机视觉","博士团队","论文奖励"]', '人工智能软件公司，聚焦计算机视觉与深度学习平台的研发与产业化落地。'),
  (16, '华为', '通信', '10000人以上', '不需要融资', '深圳', '#cf0a2c', 234, '["通信技术","导师制","培训体系"]', '全球领先的ICT基础设施与智能终端提供商，致力于把数字世界带入每个人、每个家庭。'),
  (17, '小米', '智能硬件', '10000人以上', '已上市', '北京', '#ff6900', 128, '["智能硬件","性价比","餐补"]', '以手机、智能硬件和IoT平台为核心的消费电子及智能制造公司。'),
  (18, '携程', '在线旅游', '10000人以上', '已上市', '上海', '#2577e3', 84, '["在线旅游","弹性工作","旅游津贴"]', '全球领先的一站式旅行平台，为旅行者提供酒店、机票、度假等全方位服务。'),
  (19, '中国建筑', '建筑工程', '10000人以上', '已上市', '北京', '#0d5c9c', 46, '["央企","五险一金","带薪年假"]', '全球规模最大的投资建设集团之一，业务覆盖房屋建筑、基础设施与地产开发。'),
  (20, '德勤', '专业咨询', '1000-9999人', '不需要融资', '上海', '#86bc25', 58, '["全球四大","培训体系","出差补贴"]', '全球领先的专业服务机构，为客户提供审计、税务、咨询与风险管理的综合解决方案。')
on conflict (chen_id) do nothing;

-- 职位分类表数据
insert into chen_categories (chen_id, chen_name, chen_icon) values
  (1, '前端开发', 'icon-test7'),
  (2, '后端开发', 'icon-test10'),
  (3, '算法工程师', 'icon-test2'),
  (4, '测试工程师', 'icon-test'),
  (5, '运维开发', 'icon-test3'),
  (6, '产品经理', 'icon-jianjie'),
  (7, 'UI设计', 'icon-test13'),
  (8, '交互设计', 'icon-test11'),
  (9, '新媒体运营', 'icon-test9'),
  (10, '内容运营', 'icon-shuben'),
  (11, '市场营销', 'icon-test14'),
  (12, '人力资源', 'icon-iconfonticon5'),
  (13, '财务分析', 'icon-test2'),
  (14, '法务', 'icon-anquan'),
  (15, '销售', 'icon-dianzan'),
  (16, '数据分析', 'icon-test'),
  (17, '硬件研发', 'icon-jiju'),
  (18, '供应链', 'icon-dingdan'),
  (19, '客户服务', 'icon-aixin'),
  (20, '翻译', 'icon-tushu')
on conflict (chen_id) do nothing;

-- 职位表数据
insert into chen_jobs (chen_id, chen_title, chen_company_id, chen_company_name, chen_city, chen_district, chen_salary_min, chen_salary_max, chen_salary_unit, chen_job_type, chen_category, chen_duration, chen_days_per_week, chen_degree, chen_tags, chen_publish_time, chen_view_count, chen_duty, chen_require) values
  (1, '前端开发实习生', 1, '字节跳动', '北京', '海淀区', 300, 400, '元/天', '实习', '前端开发', '3个月以上', 4, '本科及以上', '["React","可转正","免费三餐"]', '2026-11-29', 2864, '["负责抖音电商后台管理系统的页面开发与维护","参与组件库的搭建与通用组件封装","配合后端完成接口联调，保证页面性能与交互体验","参与前端工程化建设，提升团队研发效率"]', '["计算机相关专业本科及以上学历，每周至少到岗4天","熟悉 HTML5 / CSS3 / JavaScript（ES6+）","掌握 React 或 Vue 任一框架，了解其原理","有良好的编码习惯与沟通能力，有个人项目或开源经验优先"]'),
  (2, '后端开发实习生（Java）', 3, '阿里云', '杭州', '滨江区', 320, 450, '元/天', '实习', '后端开发', '6个月以上', 5, '硕士及以上', '["Java","分布式","可转正"]', '2026-11-28', 1987, '["参与云产品控制台后端服务的设计与开发","负责核心接口的性能优化与稳定性保障","参与技术方案评审与代码 Review"]', '["计算机相关专业硕士在读，可长期实习","扎实的 Java 基础，熟悉 JVM、多线程与常用设计模式","了解 Spring Boot、MySQL、Redis 等常用技术栈","对分布式系统有基本认知"]'),
  (3, '算法工程师实习生（推荐方向）', 14, '快手', '北京', '朝阳区', 400, 600, '元/天', '实习', '算法工程师', '6个月以上', 5, '硕士及以上', '["推荐算法","机器学习","论文奖励"]', '2026-11-27', 3211, '["参与短视频推荐系统召回、排序模型的迭代优化","负责用户行为数据的特征工程与模型实验","跟踪业界前沿论文并落地验证"]', '["计算机、数学、统计等相关专业硕士及以上","熟悉 Python，掌握 TensorFlow 或 PyTorch","有推荐系统、深度学习相关项目经验","有顶会论文或竞赛奖项优先"]'),
  (4, 'UI 视觉设计实习生', 4, '小红书', '上海', '黄浦区', 250, 350, '元/天', '实习', 'UI设计', '3个月以上', 4, '本科及以上', '["Figma","作品集","下午茶"]', '2026-11-27', 1542, '["负责小红书社区活动页、运营banner的视觉设计","参与设计规范与组件库的维护","配合产品与开发完成设计走查"]', '["设计相关专业本科及以上，每周到岗4天","熟练使用 Figma / Sketch / PS 等设计工具","具备良好的审美与色彩感知能力","投递请附作品集链接"]'),
  (5, '产品经理实习生（社区方向）', 5, '哔哩哔哩', '上海', '杨浦区', 220, 320, '元/天', '实习', '产品经理', '3个月以上', 4, '本科及以上', '["社区产品","二次元","可转正"]', '2026-11-26', 1863, '["负责社区互动功能的需求调研与方案设计","撰写产品需求文档，跟进研发与上线","通过数据分析持续优化产品体验"]', '["本科及以上学历，有互联网产品实习经验优先","热爱社区产品，对B站内容生态有理解","具备良好的逻辑思维与数据分析能力"]'),
  (6, '测试开发实习生', 6, '美团', '北京', '朝阳区', 280, 380, '元/天', '实习', '测试工程师', '6个月以上', 5, '本科及以上', '["自动化测试","六险一金","可转正"]', '2026-11-26', 1120, '["负责外卖业务的质量保障工作","参与自动化测试框架与用例的编写","跟踪线上问题并推动解决"]', '["计算机相关专业本科及以上","熟悉 Java 或 Python，了解常见测试方法","有接口自动化测试经验优先"]'),
  (7, '嵌入式软件实习生', 7, '大疆创新', '深圳', '南山区', 300, 450, '元/天', '实习', '硬件研发', '6个月以上', 5, '硕士及以上', '["嵌入式","无人机","硬件研发"]', '2026-11-25', 964, '["参与无人机飞控系统嵌入式软件的开发","负责底层驱动与通信模块的调试","编写相关技术文档"]', '["电子、自动化、计算机相关专业硕士在读","熟悉 C / C++，了解 FreeRTOS 等嵌入式系统","有单片机或机器人项目经验优先"]'),
  (8, '用户运营实习生', 8, '蔚来汽车', '上海', '嘉定区', 200, 300, '元/天', '实习', '内容运营', '3个月以上', 4, '本科及以上', '["用户运营","新能源","免费班车"]', '2026-11-25', 883, '["负责蔚来社区用户活动的策划与执行","维护核心用户社群，提升用户活跃度","输出活动数据复盘报告"]', '["本科及以上学历，专业不限","有社群运营或活动策划经验","具备良好的文字表达与沟通能力"]'),
  (9, '数据分析实习生', 9, '蚂蚁集团', '杭州', '西湖区', 300, 420, '元/天', '实习', '数据分析', '6个月以上', 5, '硕士及以上', '["SQL","数据建模","可转正"]', '2026-11-24', 2210, '["负责业务数据的监控、清洗与分析","搭建业务指标体系与数据看板","为业务决策提供数据支持"]', '["统计、数学、计算机相关专业硕士在读","熟练使用 SQL 与 Python 进行数据处理","熟悉常用统计方法与可视化工具"]'),
  (10, '游戏客户端开发实习生', 10, '腾讯', '深圳', '南山区', 350, 500, '元/天', '实习', '前端开发', '6个月以上', 5, '本科及以上', '["Unity","C#","可转正"]', '2026-11-24', 2756, '["参与手游客户端功能模块的开发","负责 UI 交互逻辑与特效的实现","配合策划与美术完成需求落地"]', '["计算机相关专业本科及以上","熟悉 C# 或 C++，了解 Unity 引擎","有游戏开发项目经验优先"]'),
  (11, '自然语言处理实习生', 11, '百度', '北京', '海淀区', 400, 600, '元/天', '实习', '算法工程师', '6个月以上', 5, '硕士及以上', '["大模型","NLP","论文奖励"]', '2026-11-23', 3402, '["参与大语言模型的训练、微调与评测","负责文本理解、生成相关算法的研发","跟进前沿论文并复现验证"]', '["计算机、人工智能相关专业硕士及以上","熟悉 Python 与 PyTorch，了解 Transformer 架构","有 NLP 相关论文或项目经验优先"]'),
  (12, '供应链运营实习生', 12, '京东', '北京', '大兴区', 200, 280, '元/天', '实习', '供应链', '3个月以上', 4, '本科及以上', '["供应链","六险一金","宿舍"]', '2026-11-23', 742, '["负责仓配环节的数据跟踪与异常处理","协助优化库存周转与履约时效","输出运营分析报告"]', '["物流、供应链、管理相关专业本科及以上","熟练使用 Excel，具备数据敏感度","工作细致、责任心强"]'),
  (13, '增长营销实习生', 13, '拼多多', '上海', '长宁区', 200, 320, '元/天', '实习', '市场营销', '3个月以上', 4, '本科及以上', '["增长","活动策划","年终奖"]', '2026-11-22', 1104, '["负责平台营销活动的策划与执行","分析活动数据并持续优化投放策略","协同设计、开发推进活动上线"]', '["本科及以上学历，市场营销相关专业优先","具备活动策划与数据分析能力","思维活跃，执行力强"]'),
  (14, '人力资源实习生（招聘方向）', 14, '快手', '北京', '海淀区', 180, 250, '元/天', '实习', '人力资源', '3个月以上', 4, '本科及以上', '["招聘","弹性工作","下午茶"]', '2026-11-21', 658, '["负责技术岗位的简历筛选与面试安排","维护招聘渠道与人才库","协助组织校园招聘活动"]', '["本科及以上学历，人力资源相关专业优先","沟通能力强，做事细致有条理","每周可到岗4天以上"]'),
  (15, '视觉算法实习生', 15, '商汤科技', '上海', '徐汇区', 450, 650, '元/天', '实习', '算法工程师', '6个月以上', 5, '硕士及以上', '["计算机视觉","深度学习","专利奖励"]', '2026-11-21', 2870, '["参与目标检测与图像分割算法的研发","负责模型训练、压缩与部署优化","撰写技术论文与专利"]', '["计算机、电子信息相关专业硕士及以上","熟悉 PyTorch，掌握常见视觉模型","有 CV 顶会论文或竞赛经历优先"]'),
  (16, '通信协议开发实习生', 16, '华为', '深圳', '龙岗区', 350, 500, '元/天', '实习', '后端开发', '6个月以上', 5, '硕士及以上', '["通信","C++","导师制"]', '2026-11-20', 1930, '["参与5G通信协议栈的开发与调优","负责协议模块的单元测试与问题定位","参与技术方案的编写与评审"]', '["通信、计算机相关专业硕士在读","熟悉 C / C++，了解 TCP/IP 协议","有通信或网络编程项目经验优先"]'),
  (17, 'Android 开发实习生', 17, '小米', '北京', '海淀区', 260, 380, '元/天', '实习', '前端开发', '6个月以上', 5, '本科及以上', '["Android","Kotlin","可转正"]', '2026-11-20', 1398, '["负责 MIUI 系统应用的开发与维护","参与性能优化与兼容性适配","配合测试完成问题修复"]', '["计算机相关专业本科及以上","熟悉 Java / Kotlin，了解 Android 开发","有 App 开发经验优先"]'),
  (18, '财务分析实习生', 20, '德勤', '上海', '静安区', 200, 300, '元/天', '实习', '财务分析', '3个月以上', 4, '本科及以上', '["四大","财务分析","培训体系"]', '2026-11-19', 987, '["协助完成财务数据整理与报表编制","参与财务模型搭建与经营分析","支持项目组完成尽调资料准备"]', '["会计、财务、金融相关专业本科及以上","熟练使用 Excel，了解财务报表分析","英语读写能力良好"]'),
  (19, '内容运营实习生', 2, '网易', '杭州', '滨江区', 180, 260, '元/天', '实习', '内容运营', '3个月以上', 4, '本科及以上', '["内容运营","双休","年终奖"]', '2026-11-18', 1421, '["负责网易号内容选题与编辑发布","维护作者社群，策划征文活动","跟踪内容数据并优化推荐策略"]', '["本科及以上学历，中文、新闻相关专业优先","文字功底扎实，有内容创作经验","对热点敏感，有网感"]'),
  (20, '客户服务专员（校招）', 18, '携程', '上海', '长宁区', 6000, 8000, '元/月', '校招', '客户服务', '长期', 5, '本科及以上', '["校招","在线旅游","旅游津贴"]', '2026-11-17', 1103, '["负责处理用户旅行订单咨询与售后","维护客户关系，提升服务满意度","收集用户反馈并推动服务优化"]', '["2027届本科及以上毕业生","普通话标准，具备良好的沟通与应变能力","可接受轮班，抗压能力强"]')
on conflict (chen_id) do nothing;

-- 学生表数据
insert into chen_students (chen_id, chen_name, chen_student_no, chen_school, chen_major, chen_degree, chen_graduation_year, chen_phone, chen_email, chen_expect_city, chen_expect_job, chen_skills) values
  (1, '陈卓然', '24001011012', '南京信息工程大学', '软件工程', '本科', 2027, '138****0012', 'chenzhuoran@example.com', '南京', '前端开发', 'HTML/CSS/JavaScript、React、Git'),
  (2, '林小雨', '24001011013', '浙江大学', '计算机科学与技术', '硕士', 2027, '139****2231', 'linxiaoyu@example.com', '杭州', '后端开发', 'Java、Spring Boot、MySQL'),
  (3, '王浩然', '24001011014', '上海交通大学', '人工智能', '硕士', 2027, '137****8821', 'wanghaoran@example.com', '上海', '算法工程师', 'Python、PyTorch、NLP'),
  (4, '李思远', '24001011015', '武汉大学', '视觉传达设计', '本科', 2028, '136****3345', 'lisiyuan@example.com', '深圳', 'UI设计', 'Figma、PS、插画'),
  (5, '赵欣怡', '24001011016', '中山大学', '市场营销', '本科', 2028, '135****7789', 'zhaoxinyi@example.com', '广州', '市场营销', '活动策划、数据分析、文案'),
  (6, '张子豪', '24001011017', '电子科技大学', '电子信息工程', '本科', 2027, '133****5521', 'zhangzihao@example.com', '成都', '硬件研发', 'C/C++、单片机、PCB设计'),
  (7, '周梓萱', '24001011018', '厦门大学', '统计学', '硕士', 2027, '132****9902', 'zhouzixuan@example.com', '上海', '数据分析', 'SQL、Python、Tableau'),
  (8, '吴俊杰', '24001011019', '华中科技大学', '软件工程', '本科', 2028, '131****4410', 'wujunjie@example.com', '武汉', '前端开发', 'Vue、TypeScript、小程序'),
  (9, '孙嘉丽', '24001011020', '南开大学', '人力资源管理', '本科', 2028, '130****6678', 'sunjiali@example.com', '天津', '人力资源', '招聘、员工关系、Excel'),
  (10, '刘宇航', '24001011021', '北京航空航天大学', '自动化', '硕士', 2027, '188****3321', 'liuyuhang@example.com', '北京', '算法工程师', 'C++、ROS、路径规划'),
  (11, '黄雅琴', '24001011022', '四川大学', '新闻传播学', '本科', 2028, '187****8876', 'huangyaqin@example.com', '成都', '内容运营', '新媒体写作、短视频剪辑'),
  (12, '郑凯文', '24001011023', '同济大学', '车辆工程', '硕士', 2027, '186****1123', 'zhengkaiwen@example.com', '上海', '硬件研发', 'MATLAB、仿真、电控'),
  (13, '何雨桐', '24001011024', '东南大学', '会计学', '本科', 2028, '185****4567', 'heyutong@example.com', '南京', '财务分析', '财务报表、Excel、CPA备考'),
  (14, '马晨曦', '24001011025', '西安交通大学', '信息管理', '本科', 2028, '184****7788', 'machenxi@example.com', '西安', '数据分析', 'SQL、Excel、Python'),
  (15, '许文博', '24001011026', '大连理工大学', '机械设计', '本科', 2027, '183****9900', 'xuwenbo@example.com', '大连', '供应链', '工艺设计、CAD、生产管理'),
  (16, '冯诗琪', '24001011027', '华东师范大学', '教育学', '本科', 2028, '182****2233', 'fengshiqi@example.com', '上海', '客户服务', '沟通表达、课程设计'),
  (17, '邓子睿', '24001011028', '哈尔滨工业大学', '计算机科学与技术', '硕士', 2027, '181****5566', 'dengzirui@example.com', '深圳', '后端开发', 'Go、分布式系统、K8s'),
  (18, '范晓彤', '24001011029', '中国传媒大学', '数字媒体艺术', '本科', 2028, '180****8899', 'fanxiaotong@example.com', '北京', '交互设计', '交互原型、动效设计、Axure'),
  (19, '彭俊豪', '24001011030', '山东大学', '英语', '本科', 2028, '159****1122', 'pengjunhao@example.com', '青岛', '翻译', '英语专八、笔译、CAT工具'),
  (20, '梁思敏', '24001011031', '湖南大学', '法学', '本科', 2028, '158****3344', 'liangsimin@example.com', '长沙', '法务', '合同审核、法律检索')
on conflict (chen_id) do nothing;

-- 投递记录表数据
insert into chen_applications (chen_id, chen_student_id, chen_job_id, chen_status, chen_apply_time) values
  (1, 1, 1, '已投递', '2026-11-29 10:12'),
  (2, 1, 10, '邀面试', '2026-11-28 15:40'),
  (3, 1, 17, '已查看', '2026-11-27 09:05'),
  (4, 1, 4, '不合适', '2026-11-25 18:22'),
  (5, 2, 2, '邀面试', '2026-11-28 11:30'),
  (6, 2, 16, '已投递', '2026-11-26 14:18'),
  (7, 3, 3, '邀面试', '2026-11-27 16:02'),
  (8, 3, 11, '已查看', '2026-11-25 10:45'),
  (9, 3, 15, '已投递', '2026-11-24 20:11'),
  (10, 4, 4, '已投递', '2026-11-26 13:26'),
  (11, 5, 13, '已查看', '2026-11-25 09:40'),
  (12, 6, 7, '邀面试', '2026-11-24 17:55'),
  (13, 7, 9, '已投递', '2026-11-23 11:08'),
  (14, 8, 1, '不合适', '2026-11-22 19:33'),
  (15, 9, 14, '已投递', '2026-11-21 10:20'),
  (16, 10, 11, '邀面试', '2026-11-20 14:47'),
  (17, 11, 19, '已查看', '2026-11-19 16:10'),
  (18, 12, 8, '已投递', '2026-11-18 09:55'),
  (19, 13, 18, '邀面试', '2026-11-17 15:36'),
  (20, 14, 12, '不合适', '2026-11-16 10:02'),
  (21, 15, 12, '已投递', '2026-11-15 13:14')
on conflict (chen_id) do nothing;

-- ============================================================
-- 2026-12-03 实际执行（Supabase 项目 azxwijlgacnfdukxzxoq）
-- 说明：本节为实际部署到 Supabase 的 SQL，按执行顺序记录；
--       前文已包含 5 张业务表的字段与测试数据，本节补充主键自增、RLS、
--       账号/会话表、数据库函数与管理员测试账号。
-- ============================================================

-- 1. 扩展与主键自增（如从本节之前的建表语句重建，可执行以下 5 条）
create extension if not exists pgcrypto with schema extensions;
alter table chen_companies   alter column chen_id add generated by default as identity (start with 1000);
alter table chen_jobs        alter column chen_id add generated by default as identity (start with 1000);
alter table chen_categories  alter column chen_id add generated by default as identity (start with 1000);
alter table chen_students    alter column chen_id add generated by default as identity (start with 1000);
alter table chen_applications alter column chen_id add generated by default as identity (start with 1000);

-- 2. 账号与会话表
create table if not exists chen_users (
  chen_id bigint generated by default as identity primary key,
  chen_email text unique not null,
  chen_password text not null,
  chen_name text,
  chen_role text not null default 'student',
  chen_school text,
  chen_create_time timestamptz not null default now()
);

create table if not exists chen_sessions (
  chen_token uuid primary key default gen_random_uuid(),
  chen_user_id bigint not null references chen_users(chen_id) on delete cascade,
  chen_expire_time timestamptz not null
);

-- 3. RLS：业务表允许匿名只读，写操作只能通过下面的 SECURITY DEFINER 函数完成
alter table chen_users    enable row level security;
alter table chen_sessions enable row level security;

drop policy if exists chen_public_read_companies on chen_companies;
drop policy if exists chen_public_read_jobs on chen_jobs;
drop policy if exists chen_public_read_categories on chen_categories;
drop policy if exists chen_public_read_students on chen_students;
drop policy if exists chen_public_read_applications on chen_applications;

create policy chen_public_read_companies on chen_companies for select using (true);
create policy chen_public_read_jobs on chen_jobs for select using (true);
create policy chen_public_read_categories on chen_categories for select using (true);
create policy chen_public_read_students on chen_students for select using (true);
create policy chen_public_read_applications on chen_applications for select using (true);

-- 4. 鉴权与账号函数
create or replace function chen_current_user(p_token uuid)
returns chen_users language sql security definer set search_path = public, extensions as $$
  select u.* from chen_sessions s join chen_users u on u.chen_id = s.chen_user_id
  where s.chen_token = p_token and s.chen_expire_time > now() limit 1
$$;
revoke execute on function chen_current_user(uuid) from public;

create or replace function chen_login(p_email text, p_password text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_user chen_users; v_token uuid; v_expire timestamptz;
begin
  select * into v_user from chen_users where chen_email = lower(btrim(coalesce(p_email, '')));
  if v_user.chen_id is null or v_user.chen_password <> extensions.crypt(coalesce(p_password, ''), v_user.chen_password) then
    return jsonb_build_object('code', 401, 'message', '邮箱或密码错误', 'data', null);
  end if;
  delete from chen_sessions where chen_expire_time < now();
  v_expire := now() + interval '7 days';
  insert into chen_sessions (chen_user_id, chen_expire_time) values (v_user.chen_id, v_expire) returning chen_token into v_token;
  return jsonb_build_object('code', 0, 'message', 'ok', 'data', jsonb_build_object('token', v_token, 'expire_time', v_expire,
    'user', jsonb_build_object('id', v_user.chen_id, 'email', v_user.chen_email, 'name', v_user.chen_name, 'role', v_user.chen_role, 'school', v_user.chen_school)));
end $$;

create or replace function chen_register(p_email text, p_password text, p_name text, p_school text default '', p_major text default '', p_degree text default '本科', p_graduation_year integer default 2027, p_student_no text default '')
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_user chen_users; v_token uuid; v_expire timestamptz; v_email text;
begin
  v_email := lower(btrim(coalesce(p_email, '')));
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    return jsonb_build_object('code', 400, 'message', '邮箱格式不正确', 'data', null);
  end if;
  if length(coalesce(p_password, '')) < 6 then
    return jsonb_build_object('code', 400, 'message', '密码至少 6 位', 'data', null);
  end if;
  if exists (select 1 from chen_users where chen_email = v_email) then
    return jsonb_build_object('code', 409, 'message', '该邮箱已注册', 'data', null);
  end if;
  insert into chen_users (chen_email, chen_password, chen_name, chen_role, chen_school)
  values (v_email, extensions.crypt(p_password, extensions.gen_salt('bf')), coalesce(p_name, ''), 'student', coalesce(p_school, ''))
  returning * into v_user;
  insert into chen_students (chen_name, chen_student_no, chen_school, chen_major, chen_degree, chen_graduation_year, chen_email, chen_expect_city, chen_expect_job, chen_skills)
  values (coalesce(p_name, ''), nullif(btrim(coalesce(p_student_no, '')), ''), coalesce(p_school, ''), coalesce(p_major, ''), coalesce(p_degree, '本科'), p_graduation_year, v_email, '', '', '');
  v_expire := now() + interval '7 days';
  insert into chen_sessions (chen_user_id, chen_expire_time) values (v_user.chen_id, v_expire) returning chen_token into v_token;
  return jsonb_build_object('code', 0, 'message', '注册成功', 'data', jsonb_build_object('token', v_token, 'expire_time', v_expire,
    'user', jsonb_build_object('id', v_user.chen_id, 'email', v_user.chen_email, 'name', v_user.chen_name, 'role', v_user.chen_role, 'school', v_user.chen_school)));
end $$;

create or replace function chen_session(p_token uuid)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_user chen_users;
begin
  select * into v_user from chen_current_user(p_token);
  if v_user.chen_id is null then
    return jsonb_build_object('code', 401, 'message', '登录已过期，请重新登录', 'data', null);
  end if;
  return jsonb_build_object('code', 0, 'message', 'ok', 'data', jsonb_build_object('user',
    jsonb_build_object('id', v_user.chen_id, 'email', v_user.chen_email, 'name', v_user.chen_name, 'role', v_user.chen_role, 'school', v_user.chen_school)));
end $$;

create or replace function chen_logout(p_token uuid)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
begin
  delete from chen_sessions where chen_token = p_token;
  return jsonb_build_object('code', 0, 'message', '已退出登录', 'data', null);
end $$;

-- 5. 投递函数
create or replace function chen_apply_job(p_token uuid, p_job_id bigint)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_user chen_users; v_student chen_students; v_app chen_applications;
begin
  select * into v_user from chen_current_user(p_token);
  if v_user.chen_id is null then
    return jsonb_build_object('code', 401, 'message', '请先登录后再投递', 'data', null);
  end if;
  select * into v_student from chen_students where lower(chen_email) = lower(v_user.chen_email) limit 1;
  if v_student.chen_id is null then
    insert into chen_students (chen_name, chen_school, chen_email)
    values (coalesce(v_user.chen_name, '同学'), coalesce(v_user.chen_school, ''), v_user.chen_email) returning * into v_student;
  end if;
  if exists (select 1 from chen_applications where chen_student_id = v_student.chen_id and chen_job_id = p_job_id) then
    return jsonb_build_object('code', 409, 'message', '你已投递过该职位', 'data', null);
  end if;
  insert into chen_applications (chen_student_id, chen_job_id, chen_status, chen_apply_time)
  values (v_student.chen_id, p_job_id, '已投递', to_char(now(), 'YYYY-MM-DD HH24:MI')) returning * into v_app;
  return jsonb_build_object('code', 0, 'message', '投递成功', 'data', jsonb_build_object('id', v_app.chen_id, 'status', v_app.chen_status, 'apply_time', v_app.chen_apply_time));
end $$;

create or replace function chen_my_applications(p_token uuid)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_user chen_users; v_student chen_students; v_list jsonb;
begin
  select * into v_user from chen_current_user(p_token);
  if v_user.chen_id is null then
    return jsonb_build_object('code', 401, 'message', '请先登录', 'data', null);
  end if;
  select * into v_student from chen_students where lower(chen_email) = lower(v_user.chen_email) limit 1;
  if v_student.chen_id is null then
    return jsonb_build_object('code', 0, 'message', 'ok', 'data', jsonb_build_array());
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', a.chen_id, 'job_id', a.chen_job_id, 'status', a.chen_status,
    'apply_time', a.chen_apply_time, 'job_title', j.chen_title, 'company_name', j.chen_company_name) order by a.chen_apply_time desc), '[]'::jsonb)
  into v_list from chen_applications a left join chen_jobs j on j.chen_id = a.chen_job_id where a.chen_student_id = v_student.chen_id;
  return jsonb_build_object('code', 0, 'message', 'ok', 'data', v_list);
end $$;

-- 6. 后台统计、列表、保存、删除函数（均先校验登录与 admin 角色，未通过返回 401/403）
create or replace function chen_stats(p_token uuid)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_user chen_users; v_jobs int; v_companies int; v_students int; v_apps int; v_cates jsonb; v_trend jsonb; v_anchor date;
begin
  select * into v_user from chen_current_user(p_token);
  if v_user.chen_id is null then return jsonb_build_object('code', 401, 'message', '未登录或登录已过期', 'data', null); end if;
  if v_user.chen_role <> 'admin' then return jsonb_build_object('code', 403, 'message', '无后台管理权限', 'data', null); end if;
  select count(*) into v_jobs from chen_jobs;
  select count(*) into v_companies from chen_companies;
  select count(*) into v_students from chen_students;
  select count(*) into v_apps from chen_applications;
  select coalesce(jsonb_agg(jsonb_build_object('name', chen_category, 'count', cnt) order by cnt desc), '[]'::jsonb)
  into v_cates from (select coalesce(chen_category, '未分类') as chen_category, count(*) as cnt from chen_jobs group by 1) t;
  select coalesce(max(chen_apply_time::timestamp)::date, current_date) into v_anchor from chen_applications where chen_apply_time ~ '^\d{4}-\d{2}-\d{2}';
  select coalesce(jsonb_agg(jsonb_build_object('date', to_char(d, 'MM-DD'), 'count', coalesce(a.cnt, 0)) order by d), '[]'::jsonb)
  into v_trend from generate_series(v_anchor - 6, v_anchor, interval '1 day') d
  left join (select chen_apply_time::timestamp::date as dd, count(*) as cnt from chen_applications where chen_apply_time ~ '^\d{4}-\d{2}-\d{2}' group by 1) a on a.dd = d::date;
  return jsonb_build_object('code', 0, 'message', 'ok', 'data', jsonb_build_object(
    'totals', jsonb_build_object('jobs', v_jobs, 'companies', v_companies, 'students', v_students, 'applications', v_apps),
    'categories', v_cates, 'trend', v_trend));
end $$;

create or replace function chen_admin_list(p_token uuid, p_entity text, p_keyword text default '', p_page integer default 1, p_size integer default 8)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_user chen_users; v_total int := 0; v_list jsonb := '[]'::jsonb; v_kw text; v_page int; v_size int; v_off int;
begin
  select * into v_user from chen_current_user(p_token);
  if v_user.chen_id is null then return jsonb_build_object('code', 401, 'message', '未登录或登录已过期', 'data', null); end if;
  if v_user.chen_role <> 'admin' then return jsonb_build_object('code', 403, 'message', '无后台管理权限', 'data', null); end if;
  v_kw := '%' || btrim(coalesce(p_keyword, '')) || '%';
  v_page := greatest(coalesce(p_page, 1), 1);
  v_size := least(greatest(coalesce(p_size, 8), 1), 50);
  v_off := (v_page - 1) * v_size;
  if p_entity = 'jobs' then
    select count(*) into v_total from chen_jobs where chen_title ilike v_kw or coalesce(chen_company_name, '') ilike v_kw or coalesce(chen_category, '') ilike v_kw;
    select coalesce(jsonb_agg(t order by t.chen_id desc), '[]'::jsonb) into v_list from (select * from chen_jobs where chen_title ilike v_kw or coalesce(chen_company_name, '') ilike v_kw or coalesce(chen_category, '') ilike v_kw order by chen_id desc limit v_size offset v_off) t;
  elsif p_entity = 'companies' then
    select count(*) into v_total from chen_companies where chen_name ilike v_kw or coalesce(chen_industry, '') ilike v_kw or coalesce(chen_city, '') ilike v_kw;
    select coalesce(jsonb_agg(t order by t.chen_id desc), '[]'::jsonb) into v_list from (select * from chen_companies where chen_name ilike v_kw or coalesce(chen_industry, '') ilike v_kw or coalesce(chen_city, '') ilike v_kw order by chen_id desc limit v_size offset v_off) t;
  elsif p_entity = 'students' then
    select count(*) into v_total from chen_students where chen_name ilike v_kw or coalesce(chen_student_no, '') ilike v_kw or coalesce(chen_school, '') ilike v_kw;
    select coalesce(jsonb_agg(t order by t.chen_id desc), '[]'::jsonb) into v_list from (select * from chen_students where chen_name ilike v_kw or coalesce(chen_student_no, '') ilike v_kw or coalesce(chen_school, '') ilike v_kw order by chen_id desc limit v_size offset v_off) t;
  else
    return jsonb_build_object('code', 400, 'message', '不支持的实体类型', 'data', null);
  end if;
  return jsonb_build_object('code', 0, 'message', 'ok', 'data', jsonb_build_object('total', v_total, 'list', v_list, 'page', v_page, 'size', v_size));
end $$;

create or replace function chen_admin_save(p_token uuid, p_entity text, p_id bigint, p_data jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_user chen_users; v_row jsonb;
begin
  select * into v_user from chen_current_user(p_token);
  if v_user.chen_id is null then return jsonb_build_object('code', 401, 'message', '未登录或登录已过期', 'data', null); end if;
  if v_user.chen_role <> 'admin' then return jsonb_build_object('code', 403, 'message', '无后台管理权限', 'data', null); end if;
  if p_entity = 'jobs' then
    if p_id is null then
      insert into chen_jobs (chen_title, chen_company_id, chen_company_name, chen_city, chen_district, chen_salary_min, chen_salary_max, chen_salary_unit, chen_job_type, chen_category, chen_duration, chen_days_per_week, chen_degree, chen_tags, chen_publish_time, chen_view_count, chen_duty, chen_require)
      values (coalesce(nullif(p_data->>'title', ''), '未命名职位'), nullif(p_data->>'company_id', '')::bigint, coalesce(p_data->>'company_name', ''), coalesce(p_data->>'city', ''), coalesce(p_data->>'district', ''), coalesce(nullif(p_data->>'salary_min', '')::int, 0), coalesce(nullif(p_data->>'salary_max', '')::int, 0), coalesce(nullif(p_data->>'salary_unit', ''), '元/天'), coalesce(nullif(p_data->>'job_type', ''), '实习'), coalesce(p_data->>'category', ''), coalesce(p_data->>'duration', ''), coalesce(nullif(p_data->>'days_per_week', '')::int, 3), coalesce(p_data->>'degree', '本科及以上'), coalesce(p_data->'tags', '[]'::jsonb), coalesce(nullif(p_data->>'publish_time', ''), to_char(now(), 'YYYY-MM-DD')), coalesce(nullif(p_data->>'view_count', '')::int, 0), coalesce(p_data->'duty', '[]'::jsonb), coalesce(p_data->'require', '[]'::jsonb))
      returning to_jsonb(chen_jobs.*) into v_row;
    else
      update chen_jobs set chen_title = coalesce(nullif(p_data->>'title', ''), chen_title), chen_company_id = coalesce(nullif(p_data->>'company_id', '')::bigint, chen_company_id), chen_company_name = coalesce(p_data->>'company_name', chen_company_name), chen_city = coalesce(p_data->>'city', chen_city), chen_district = coalesce(p_data->>'district', chen_district), chen_salary_min = coalesce(nullif(p_data->>'salary_min', '')::int, chen_salary_min), chen_salary_max = coalesce(nullif(p_data->>'salary_max', '')::int, chen_salary_max), chen_salary_unit = coalesce(p_data->>'salary_unit', chen_salary_unit), chen_job_type = coalesce(p_data->>'job_type', chen_job_type), chen_category = coalesce(p_data->>'category', chen_category), chen_duration = coalesce(p_data->>'duration', chen_duration), chen_days_per_week = coalesce(nullif(p_data->>'days_per_week', '')::int, chen_days_per_week), chen_degree = coalesce(p_data->>'degree', chen_degree), chen_tags = coalesce(p_data->'tags', chen_tags), chen_publish_time = coalesce(p_data->>'publish_time', chen_publish_time), chen_duty = coalesce(p_data->'duty', chen_duty), chen_require = coalesce(p_data->'require', chen_require)
      where chen_id = p_id returning to_jsonb(chen_jobs.*) into v_row;
    end if;
  elsif p_entity = 'companies' then
    if p_id is null then
      insert into chen_companies (chen_name, chen_industry, chen_scale, chen_stage, chen_city, chen_logo_color, chen_jobs_count, chen_tags, chen_desc)
      values (coalesce(nullif(p_data->>'name', ''), '未命名企业'), coalesce(p_data->>'industry', ''), coalesce(p_data->>'scale', ''), coalesce(p_data->>'stage', ''), coalesce(p_data->>'city', ''), coalesce(nullif(p_data->>'logo_color', ''), '#00b98d'), coalesce(nullif(p_data->>'jobs_count', '')::int, 0), coalesce(p_data->'tags', '[]'::jsonb), coalesce(p_data->>'desc', ''))
      returning to_jsonb(chen_companies.*) into v_row;
    else
      update chen_companies set chen_name = coalesce(nullif(p_data->>'name', ''), chen_name), chen_industry = coalesce(p_data->>'industry', chen_industry), chen_scale = coalesce(p_data->>'scale', chen_scale), chen_stage = coalesce(p_data->>'stage', chen_stage), chen_city = coalesce(p_data->>'city', chen_city), chen_logo_color = coalesce(p_data->>'logo_color', chen_logo_color), chen_jobs_count = coalesce(nullif(p_data->>'jobs_count', '')::int, chen_jobs_count), chen_tags = coalesce(p_data->'tags', chen_tags), chen_desc = coalesce(p_data->>'desc', chen_desc)
      where chen_id = p_id returning to_jsonb(chen_companies.*) into v_row;
    end if;
  elsif p_entity = 'students' then
    if p_id is null then
      insert into chen_students (chen_name, chen_student_no, chen_school, chen_major, chen_degree, chen_graduation_year, chen_phone, chen_email, chen_expect_city, chen_expect_job, chen_skills)
      values (coalesce(nullif(p_data->>'name', ''), '未命名学生'), nullif(p_data->>'student_no', ''), coalesce(p_data->>'school', ''), coalesce(p_data->>'major', ''), coalesce(p_data->>'degree', '本科'), coalesce(nullif(p_data->>'graduation_year', '')::int, 2027), coalesce(p_data->>'phone', ''), coalesce(p_data->>'email', ''), coalesce(p_data->>'expect_city', ''), coalesce(p_data->>'expect_job', ''), coalesce(p_data->>'skills', ''))
      returning to_jsonb(chen_students.*) into v_row;
    else
      update chen_students set chen_name = coalesce(nullif(p_data->>'name', ''), chen_name), chen_student_no = coalesce(nullif(p_data->>'student_no', ''), chen_student_no), chen_school = coalesce(p_data->>'school', chen_school), chen_major = coalesce(p_data->>'major', chen_major), chen_degree = coalesce(p_data->>'degree', chen_degree), chen_graduation_year = coalesce(nullif(p_data->>'graduation_year', '')::int, chen_graduation_year), chen_phone = coalesce(p_data->>'phone', chen_phone), chen_email = coalesce(p_data->>'email', chen_email), chen_expect_city = coalesce(p_data->>'expect_city', chen_expect_city), chen_expect_job = coalesce(p_data->>'expect_job', chen_expect_job), chen_skills = coalesce(p_data->>'skills', chen_skills)
      where chen_id = p_id returning to_jsonb(chen_students.*) into v_row;
    end if;
  else
    return jsonb_build_object('code', 400, 'message', '不支持的实体类型', 'data', null);
  end if;
  if v_row is null then return jsonb_build_object('code', 404, 'message', '记录不存在', 'data', null); end if;
  return jsonb_build_object('code', 0, 'message', '保存成功', 'data', v_row);
exception when unique_violation then
  return jsonb_build_object('code', 409, 'message', '学号或唯一字段重复，请检查后重试', 'data', null);
end $$;

create or replace function chen_admin_delete(p_token uuid, p_entity text, p_id bigint)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_user chen_users; v_count int;
begin
  select * into v_user from chen_current_user(p_token);
  if v_user.chen_id is null then return jsonb_build_object('code', 401, 'message', '未登录或登录已过期', 'data', null); end if;
  if v_user.chen_role <> 'admin' then return jsonb_build_object('code', 403, 'message', '无后台管理权限', 'data', null); end if;
  if p_entity = 'jobs' then
    delete from chen_applications where chen_job_id = p_id;
    delete from chen_jobs where chen_id = p_id;
  elsif p_entity = 'companies' then
    delete from chen_companies where chen_id = p_id;
  elsif p_entity = 'students' then
    delete from chen_applications where chen_student_id = p_id;
    delete from chen_students where chen_id = p_id;
  else
    return jsonb_build_object('code', 400, 'message', '不支持的实体类型', 'data', null);
  end if;
  get diagnostics v_count = row_count;
  return jsonb_build_object('code', 0, 'message', '删除成功', 'data', jsonb_build_object('deleted', v_count));
end $$;

-- 7. 管理员与学生演示账号（密码使用 bcrypt 加密存储）
insert into chen_users (chen_email, chen_password, chen_name, chen_role, chen_school)
values ('admin@chen.com', extensions.crypt('Admin123456', extensions.gen_salt('bf')), '陈卓然', 'admin', '南京信息工程大学')
on conflict (chen_email) do nothing;

insert into chen_users (chen_email, chen_password, chen_name, chen_role, chen_school)
values ('student@chen.com', extensions.crypt('Student123', extensions.gen_salt('bf')), '陈卓然', 'student', '南京信息工程大学')
on conflict (chen_email) do nothing;

-- 8. 匿名读取授权与后台注册函数（2026-12-03 补充）
--    说明：仅创建 RLS 策略还不够，需显式授予 anon / authenticated 表级查询权限。
grant usage on schema public to anon, authenticated;
grant select on chen_companies, chen_jobs, chen_categories, chen_students, chen_applications to anon, authenticated;
grant execute on all functions in schema public to anon, authenticated;

create or replace function chen_register_admin(p_email text, p_password text, p_name text, p_school text default '')
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_user chen_users; v_token uuid; v_expire timestamptz; v_email text;
begin
  v_email := lower(btrim(coalesce(p_email, '')));
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    return jsonb_build_object('code', 400, 'message', '邮箱格式不正确', 'data', null);
  end if;
  if length(coalesce(p_password, '')) < 6 then
    return jsonb_build_object('code', 400, 'message', '密码至少 6 位', 'data', null);
  end if;
  if exists (select 1 from chen_users where chen_email = v_email) then
    return jsonb_build_object('code', 409, 'message', '该邮箱已注册', 'data', null);
  end if;
  insert into chen_users (chen_email, chen_password, chen_name, chen_role, chen_school)
  values (v_email, extensions.crypt(p_password, extensions.gen_salt('bf')), coalesce(p_name, ''), 'admin', coalesce(p_school, ''))
  returning * into v_user;
  v_expire := now() + interval '7 days';
  insert into chen_sessions (chen_user_id, chen_expire_time) values (v_user.chen_id, v_expire) returning chen_token into v_token;
  return jsonb_build_object('code', 0, 'message', '管理员注册成功', 'data', jsonb_build_object('token', v_token, 'expire_time', v_expire,
    'user', jsonb_build_object('id', v_user.chen_id, 'email', v_user.chen_email, 'name', v_user.chen_name, 'role', v_user.chen_role, 'school', v_user.chen_school)));
end $$;
