/*
姓名：陈卓然 | 学号：24001011012 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：可解释加权匹配算法（零依赖）。从技能 40%、关键词 25%、经历 20%、教育 15%
      四个维度计算简历与岗位的匹配度，输出总分、分档、命中/缺失项，并在控制台打印计算过程。
*/

(function () {
  "use strict";

  var CHEN_WEIGHTS = { skills: 0.4, keywords: 0.25, experience: 0.2, education: 0.15 };
  var CHEN_TIERS = [
    { key: "PERFECT", min: 85, text: "极高匹配" },
    { key: "STRONG", min: 70, text: "较强匹配" },
    { key: "GOOD", min: 50, text: "基本匹配" },
    { key: "WEAK", min: 30, text: "匹配较弱" },
    { key: "NO_MATCH", min: 0, text: "不太匹配" }
  ];

  /* ---------------- 技能词典（含同义词） ---------------- */

  var CHEN_SKILL_DICT = [
    { name: "JavaScript", aliases: ["javascript", "js", "es6", "es2015", "ecmascript"] },
    { name: "TypeScript", aliases: ["typescript", "ts"] },
    { name: "HTML5", aliases: ["html5", "html"] },
    { name: "CSS3", aliases: ["css3", "css", "sass", "scss", "less"] },
    { name: "React", aliases: ["react", "react.js", "reactjs"] },
    { name: "Vue", aliases: ["vue", "vue.js", "vuejs", "vue2", "vue3"] },
    { name: "Angular", aliases: ["angular", "angularjs"] },
    { name: "jQuery", aliases: ["jquery"] },
    { name: "Webpack", aliases: ["webpack"] },
    { name: "Vite", aliases: ["vite"] },
    { name: "Node.js", aliases: ["node.js", "nodejs", "node"] },
    { name: "Python", aliases: ["python", "py"] },
    { name: "Java", aliases: ["java"] },
    { name: "C++", aliases: ["c++", "cpp"] },
    { name: "C#", aliases: ["c#", "csharp", ".net"] },
    { name: "Go", aliases: ["golang", "go语言"] },
    { name: "SQL", aliases: ["sql"] },
    { name: "MySQL", aliases: ["mysql"] },
    { name: "MongoDB", aliases: ["mongodb"] },
    { name: "Redis", aliases: ["redis"] },
    { name: "Spring Boot", aliases: ["spring boot", "springboot", "spring"] },
    { name: "Django", aliases: ["django"] },
    { name: "Flask", aliases: ["flask"] },
    { name: "Docker", aliases: ["docker"] },
    { name: "Kubernetes", aliases: ["kubernetes", "k8s"] },
    { name: "Linux", aliases: ["linux", "shell", "bash"] },
    { name: "Git", aliases: ["git", "github", "gitlab"] },
    { name: "Figma", aliases: ["figma"] },
    { name: "Sketch", aliases: ["sketch"] },
    { name: "Photoshop", aliases: ["photoshop"] },
    { name: "Unity", aliases: ["unity", "unity3d"] },
    { name: "TensorFlow", aliases: ["tensorflow"] },
    { name: "PyTorch", aliases: ["pytorch"] },
    { name: "机器学习", aliases: ["机器学习", "machine learning"] },
    { name: "深度学习", aliases: ["深度学习", "deep learning"] },
    { name: "推荐系统", aliases: ["推荐系统", "推荐算法", "recommendation"] },
    { name: "NLP", aliases: ["nlp", "自然语言处理"] },
    { name: "计算机视觉", aliases: ["计算机视觉", "computer vision"] },
    { name: "算法与数据结构", aliases: ["算法", "数据结构", "leetcode", "acm"] },
    { name: "数据分析", aliases: ["数据分析", "data analysis"] },
    { name: "数据挖掘", aliases: ["数据挖掘", "data mining"] },
    { name: "自动化测试", aliases: ["自动化测试", "接口测试", "测试用例", "selenium", "pytest"] },
    { name: "Excel", aliases: ["excel"] },
    { name: "Tableau", aliases: ["tableau"] },
    { name: "Spark", aliases: ["spark"] },
    { name: "Hadoop", aliases: ["hadoop"] },
    { name: "Hive", aliases: ["hive"] },
    { name: "Kafka", aliases: ["kafka"] },
    { name: "Elasticsearch", aliases: ["elasticsearch", "es搜索"] },
    { name: "Flutter", aliases: ["flutter"] },
    { name: "Android", aliases: ["android"] },
    { name: "iOS", aliases: ["ios"] },
    { name: "Swift", aliases: ["swift"] },
    { name: "Kotlin", aliases: ["kotlin"] }
  ];

  function chen_escapeReg(str) {
    return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  /* 英文/符号词使用边界匹配，避免 java 命中 javascript、sql 命中 mysql */
  function chen_aliasPattern(alias) {
    return new RegExp("(^|[^a-z0-9+#])" + chen_escapeReg(String(alias).toLowerCase()) + "([^a-z0-9+#]|$)", "i");
  }

  function chen_makeSkill(name, aliases) {
    var list = [name.toLowerCase()].concat(aliases || []);
    var unique = [];
    list.forEach(function (a) {
      var v = String(a || "").trim().toLowerCase();
      if (v && unique.indexOf(v) === -1) unique.push(v);
    });
    return {
      name: name,
      aliases: unique,
      patterns: unique.map(chen_aliasPattern)
    };
  }

  CHEN_SKILL_DICT = CHEN_SKILL_DICT.map(function (s) {
    return chen_makeSkill(s.name, s.aliases);
  });

  function chen_toArray(value) {
    if (!value) return [];
    return Array.isArray(value) ? value : [value];
  }

  function chen_detectSkills(text) {
    var source = String(text || "").toLowerCase();
    return CHEN_SKILL_DICT.filter(function (skill) {
      return skill.patterns.some(function (re) { return re.test(source); });
    });
  }

  function chen_skillInText(skill, text) {
    var source = String(text || "").toLowerCase();
    return skill.patterns.some(function (re) { return re.test(source); });
  }

  /* JD 技能 = 岗位 tags 中的技术标签 + require 文本中的常见技术词 */
  function chen_jdSkills(job) {
    var tags = chen_toArray(job.tags).map(function (t) { return String(t || ""); });
    var requireText = chen_toArray(job.require).join("；");
    var found = chen_detectSkills(tags.join(" ") + " " + requireText);
    var extra = [];

    tags.forEach(function (tag) {
      var t = String(tag || "").trim();
      if (!t || /[\u4e00-\u9fa5]/.test(t)) return; /* 中文标签多为福利，不作为技能 */
      if (!/^[A-Za-z][A-Za-z0-9 .+#-]*$/.test(t)) return;
      var duplicated = found.some(function (s) { return s.name.toLowerCase() === t.toLowerCase(); }) ||
        extra.some(function (s) { return s.name.toLowerCase() === t.toLowerCase(); });
      if (!duplicated) extra.push(chen_makeSkill(t, []));
    });

    return found.concat(extra);
  }

  /* ---------------- 关键词：去停用词 + 词频 Top N ---------------- */

  var CHEN_CN_STOP_2 = [
    "相关", "优先", "要求", "负责", "参与", "熟悉", "了解", "掌握", "具备", "良好",
    "经验", "能力", "工作", "进行", "完成", "能够", "每周", "至少", "以上", "以下",
    "以及", "我们", "你们", "他们", "一个", "加分", "团队", "沟通", "协作", "学习",
    "热情", "热爱", "实习", "经历", "岗位", "职责", "本科", "硕士", "博士", "学历",
    "专业", "在读", "长期", "公司", "优先考虑", "任职要求", "岗位职责", "职位描述", "工作职责"
  ];
  var CHEN_EN_STOP = [
    "the", "and", "or", "for", "with", "a", "an", "to", "of", "in", "on", "at", "by",
    "is", "are", "be", "as", "from", "that", "this", "it", "you", "your", "we", "our",
    "will", "can", "has", "have", "use", "using", "good", "strong", "etc", "at", "least",
    "plus", "preferred", "related", "major", "degree", "job", "team", "work", "ability"
  ];
  /* 中文词表：用于最大匹配分词，避免二元切分产生「责抖」这类跨词噪声 */
  var CHEN_CN_WORDS = [
    "前端", "后端", "全栈", "开发", "组件", "页面", "接口", "联调", "性能", "优化",
    "架构", "设计", "测试", "运维", "部署", "产品", "运营", "用户", "增长", "活动",
    "策划", "内容", "视频", "推荐", "搜索", "广告", "金融", "风控", "物流", "供应链",
    "管理", "项目", "团队", "沟通", "文档", "视觉", "交互", "美术", "文案", "剪辑",
    "摄影", "游戏", "客户端", "服务端", "引擎", "嵌入式", "驱动", "通信", "网络", "安全",
    "机器学习", "深度学习", "自然语言", "计算机视觉", "云原生", "微服务", "分布式",
    "数据库", "缓存", "队列", "容器", "监控", "自动化", "测试用例", "需求", "调研",
    "方案", "迭代", "上线", "复盘", "指标", "看板", "报表", "统计", "数学", "建模",
    "特征", "训练", "推理", "调参", "论文", "竞赛", "算法", "模型", "数据", "分析",
    "挖掘", "策略", "交易", "支付", "营销", "品牌", "渠道", "客户", "销售", "招聘",
    "培训", "实习", "校招", "社招", "学历", "专业", "课程", "社团", "奖学金", "创业",
    "开源", "小程序", "移动端", "响应式", "可视化", "工程化", "构建", "打包", "压缩",
    "兼容", "适配", "浏览器", "服务器", "框架", "源码", "原理", "规范", "代码", "逻辑",
    "业务", "平台", "系统", "工具", "技术", "能力", "经验", "学习", "研究", "探索",
    "落地", "支持", "保障", "提升", "降低", "实现", "参与", "负责", "完成", "协助",
    "跟进", "推动", "搭建", "维护", "编写", "整理", "输出", "对接", "评审", "质量",
    "效率", "稳定", "体验", "效果", "目标", "结果", "问题", "风险", "成本", "资源",
    "流程", "标准", "制度", "计划", "报告", "会议", "分享", "指导", "带领", "协作",
    "配合", "表达", "思维", "习惯", "热情", "责任", "细致", "主动", "抗压", "成长",
    "晋升", "转正", "薪资", "福利", "弹性", "远程", "办公", "地点", "时间", "周期",
    "每周", "每天", "至少", "以上", "优先", "加分", "熟悉", "掌握", "了解", "精通",
    "具备", "良好", "优秀", "扎实", "基础", "深入", "相关", "常见", "主流", "前沿",
    "生产", "线上", "线下", "真实", "完整", "独立", "跨部门", "后台", "控制台",
    "服务", "核心", "模式", "认知", "召回", "排序", "行为", "实验", "验证", "走查",
    "审美", "色彩", "感知", "作品集", "生态", "方法", "飞控", "软件", "底层", "模块",
    "调试", "单片机", "机器人", "社群", "活跃度", "文字", "清洗", "体系", "决策",
    "手游", "功能", "特效", "语言", "微调", "评测", "文本", "理解", "生成", "复现",
    "仓配", "库存", "周转", "履约", "时效", "异常", "投放", "协同", "推进", "校园",
    "二手", "闲置", "商品", "订单", "登录", "注册", "发布", "详情", "结算", "图表",
    "计算机", "岗位", "职责", "到岗", "文档", "安卓", "苹果", "视觉"
  ];

  var CHEN_CN_2_SET = Object.create(null);
  CHEN_CN_STOP_2.forEach(function (w) { CHEN_CN_2_SET[w] = true; });
  var CHEN_CN_WORD_SET = Object.create(null);
  CHEN_CN_WORDS.forEach(function (w) { CHEN_CN_WORD_SET[w] = true; });
  var CHEN_EN_SET = Object.create(null);
  CHEN_EN_STOP.forEach(function (w) { CHEN_EN_SET[w] = true; });

  function chen_cutChinese(chunk, tokens) {
    var i = 0;
    while (i < chunk.length) {
      var matched = "";
      var maxLen = Math.min(4, chunk.length - i);
      for (var len = maxLen; len >= 2; len--) {
        var candidate = chunk.slice(i, i + len);
        if (CHEN_CN_WORD_SET[candidate]) {
          matched = candidate;
          break;
        }
      }
      if (matched) {
        if (!CHEN_CN_2_SET[matched]) tokens.push(matched);
        i += matched.length;
      } else {
        i += 1; /* 未登录字直接跳过，避免跨词二元组 */
      }
    }
  }

  function chen_tokenize(text) {
    var source = String(text || "").toLowerCase();
    var tokens = [];
    var re = /[a-z][a-z0-9.+#]*|[\u4e00-\u9fa5]+/g;
    var m;
    while ((m = re.exec(source)) !== null) {
      var chunk = m[0];
      if (/^[a-z]/.test(chunk)) {
        var word = chunk.replace(/^[.+#]+/, "").replace(/[.+#]+$/, "");
        if (word.length >= 2 && !CHEN_EN_SET[word]) tokens.push(word);
      } else {
        chen_cutChinese(chunk, tokens);
      }
    }
    return tokens;
  }

  function chen_topKeywords(text, limit) {
    var tokens = chen_tokenize(text);
    var freq = Object.create(null);
    var order = [];
    tokens.forEach(function (t) {
      if (freq[t] === undefined) {
        freq[t] = 0;
        order.push(t);
      }
      freq[t]++;
    });
    var index = Object.create(null);
    order.forEach(function (t, i) { index[t] = i; });
    var sorted = order.slice().sort(function (a, b) {
      return freq[b] - freq[a] || index[a] - index[b];
    });
    return sorted.slice(0, limit).map(function (word) {
      return { word: word, count: freq[word] };
    });
  }

  function chen_keywordInText(keyword, text) {
    var source = String(text || "").toLowerCase();
    if (/^[a-z0-9.+#-]+$/.test(keyword)) return chen_aliasPattern(keyword).test(source);
    return source.indexOf(keyword) !== -1;
  }

  /* ---------------- 经历：截取相关段落 + 词频余弦相似度 ---------------- */

  function chen_experienceText(resumeText) {
    var text = String(resumeText || "");
    var lines = text.split(/\r?\n/);
    var picked = Object.create(null);
    var hasSection = false;

    lines.forEach(function (line, idx) {
      if (/实习|项目|经历|实践|工作|竞赛|社团/.test(line)) {
        hasSection = true;
        var end = Math.min(lines.length, idx + 9);
        for (var i = idx; i < end; i++) picked[i] = true;
      }
    });

    if (!hasSection) return text;
    var out = [];
    lines.forEach(function (line, idx) {
      if (picked[idx]) out.push(line);
    });
    var result = out.join("\n").trim();
    return result.length >= 20 ? result : text;
  }

  function chen_termFreq(tokens) {
    var map = Object.create(null);
    tokens.forEach(function (t) { map[t] = (map[t] || 0) + 1; });
    return map;
  }

  function chen_cosine(textA, textB) {
    var a = chen_termFreq(chen_tokenize(textA));
    var b = chen_termFreq(chen_tokenize(textB));
    var na = 0;
    var nb = 0;
    var dot = 0;
    Object.keys(a).forEach(function (k) { na += a[k] * a[k]; });
    Object.keys(b).forEach(function (k) { nb += b[k] * b[k]; });
    Object.keys(a).forEach(function (k) {
      if (b[k]) dot += a[k] * b[k];
    });
    if (!na || !nb) return 0;
    return Math.max(0, Math.min(1, dot / (Math.sqrt(na) * Math.sqrt(nb))));
  }

  /* ---------------- 教育：学历门槛 + 毕业年份 ---------------- */

  function chen_degreeLevel(text) {
    var s = String(text || "");
    if (/博士/.test(s)) return 4;
    if (/硕士|研究生/.test(s)) return 3;
    if (/本科|学士/.test(s)) return 2;
    if (/大专|专科/.test(s)) return 1;
    return 0;
  }

  function chen_gradYear(text) {
    var s = String(text || "");
    var m = s.match(/((?:19|20)\d{2})\s*届/);
    if (m) return Number(m[1]);
    m = s.match(/((?:19|20)\d{2})\s*年(?:毕业|应届)/);
    if (m) return Number(m[1]);
    return 0;
  }

  /* ---------------- 主流程 ---------------- */

  function chen_tierOf(score) {
    for (var i = 0; i < CHEN_TIERS.length; i++) {
      if (score >= CHEN_TIERS[i].min) return CHEN_TIERS[i];
    }
    return CHEN_TIERS[CHEN_TIERS.length - 1];
  }

  function chen_clamp(n) {
    return Math.max(0, Math.min(100, Math.round(n)));
  }

  function chen_match(job, resumeText) {
    var j = job || {};
    var resume = String(resumeText || "");
    var jdSkillList = chen_jdSkills(j);

    /* 技能 40% */
    var matchedSkills = [];
    var missingSkills = [];
    jdSkillList.forEach(function (skill) {
      if (chen_skillInText(skill, resume)) matchedSkills.push(skill.name);
      else missingSkills.push(skill.name);
    });
    var skillsScore = jdSkillList.length ? chen_clamp((matchedSkills.length / jdSkillList.length) * 100) : 60;

    /* 关键词 25% */
    var jdText = [
      j.title || "",
      chen_toArray(j.duty).join(" "),
      chen_toArray(j.require).join(" "),
      chen_toArray(j.tags).join(" ")
    ].join(" ");
    var topKeywords = chen_topKeywords(jdText, 12);
    var matchedKeywords = [];
    var missingKeywords = [];
    topKeywords.forEach(function (item) {
      if (chen_keywordInText(item.word, resume)) matchedKeywords.push(item.word);
      else missingKeywords.push(item.word);
    });
    var keywordScore = topKeywords.length
      ? chen_clamp((matchedKeywords.length / topKeywords.length) * 100)
      : 60;

    /* 经历 20% */
    var expText = chen_experienceText(resume);
    var cosine = chen_cosine(expText, jdText);
    var experienceScore = chen_clamp(cosine * 100);

    /* 教育 15% */
    var jdDegreeText = [j.degree || "", chen_toArray(j.require).join(" ")].join(" ");
    var jdLevel = chen_degreeLevel(jdDegreeText);
    var resumeLevel = chen_degreeLevel(resume);
    var educationPass = resumeLevel >= jdLevel;
    var jdYear = chen_gradYear(jdDegreeText);
    var resumeYear = chen_gradYear(resume);
    var educationScore = 100;
    if (!educationPass) {
      educationScore = 40;
    } else if (jdYear && resumeYear && resumeYear < jdYear) {
      educationScore = 80;
    }

    var total = chen_clamp(
      skillsScore * CHEN_WEIGHTS.skills +
      keywordScore * CHEN_WEIGHTS.keywords +
      experienceScore * CHEN_WEIGHTS.experience +
      educationScore * CHEN_WEIGHTS.education
    );
    var tier = chen_tierOf(total);

    var dimensions = {
      skills: { score: skillsScore, weight: CHEN_WEIGHTS.skills },
      keywords: { score: keywordScore, weight: CHEN_WEIGHTS.keywords },
      experience: { score: experienceScore, weight: CHEN_WEIGHTS.experience },
      education: { score: educationScore, weight: CHEN_WEIGHTS.education }
    };

    var summary =
      "技能命中 " + matchedSkills.length + "/" + jdSkillList.length +
      "，关键词命中 " + matchedKeywords.length + "/" + topKeywords.length +
      "，经历相似度 " + experienceScore + "%" +
      "，学历" + (educationPass ? "符合要求" : "未达门槛") +
      "；综合匹配度 " + total + " 分（" + tier.text + "）。";

    /* 控制台输出算法过程 */
    console.group("ChenMatch · 可解释匹配算法");
    console.log("目标岗位：", j.title || "（未选择）", "·", j.company_name || "");
    console.log("JD 技能（" + jdSkillList.length + "）：", jdSkillList.map(function (s) { return s.name; }));
    console.log("命中技能：", matchedSkills);
    console.log("缺失技能：", missingSkills);
    console.log("关键词 Top12：", topKeywords.map(function (k) { return k.word + "×" + k.count; }));
    console.log("命中关键词：", matchedKeywords);
    console.log("缺失关键词：", missingKeywords);
    console.log("经历片段长度：", expText.length, "，余弦相似度：", cosine.toFixed(4));
    console.log("学历要求等级：", jdLevel, "，简历学历等级：", resumeLevel, "，通过：", educationPass);
    console.log("毕业年份要求：", jdYear || "未指定", "，简历毕业年份：", resumeYear || "未识别");
    console.log("维度得分：", dimensions);
    console.log(
      "加权计算：40%×" + skillsScore + " + 25%×" + keywordScore +
      " + 20%×" + experienceScore + " + 15%×" + educationScore +
      " = " + total
    );
    console.log("最终结果：", total, tier.key, tier.text);
    console.groupEnd();

    return {
      score: total,
      tier: tier.key,
      dimensions: dimensions,
      matchedSkills: matchedSkills,
      missingSkills: missingSkills,
      matchedKeywords: matchedKeywords,
      missingKeywords: missingKeywords,
      educationPass: educationPass,
      summary: summary
    };
  }

  window.ChenMatch = {
    match: chen_match,
    tierText: function (key) {
      for (var i = 0; i < CHEN_TIERS.length; i++) {
        if (CHEN_TIERS[i].key === key) return CHEN_TIERS[i].text;
      }
      return "";
    }
  };
})();
