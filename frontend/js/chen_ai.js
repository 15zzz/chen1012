/*
姓名：陈卓然 | 学号：24001011012 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：AI 简历诊断页交互逻辑。负责岗位/简历的本地保存与恢复、调用 ChenMatch 渲染可解释匹配结果，
      以及通过 ChenApi.llm 请求服务端 Edge Function 获取 Markdown 深度诊断与多轮追问。
*/

(function () {
  "use strict";

  var CHEN_RESUME_KEY = "chen_ai_resume";
  var CHEN_JOB_KEY = "chen_ai_job";
  var CHEN_RING_RADIUS = 78;
  var CHEN_RING_LENGTH = 2 * Math.PI * CHEN_RING_RADIUS;

  var CHEN_TIER_TEXT = {
    PERFECT: "极高匹配",
    STRONG: "较强匹配",
    GOOD: "基本匹配",
    WEAK: "匹配较弱",
    NO_MATCH: "不太匹配"
  };
  var CHEN_DIM_LABEL = {
    skills: "技能匹配",
    keywords: "关键词覆盖",
    experience: "经历相关度",
    education: "教育门槛"
  };

  var CHEN_DEFAULT_RESUME = [
    "陈卓然",
    "南京信息工程大学 · 软件工程 · 本科 · 2027 届",
    "求职意向：前端开发实习生 · 南京 / 杭州",
    "",
    "技能",
    "熟悉 HTML5、CSS3 与 JavaScript（ES6+），了解 TypeScript；",
    "掌握 React 与 Vue 框架，能够独立完成组件开发与页面搭建；",
    "熟悉 Git、Webpack 等前端工程化工具，了解 Node.js 与 MySQL；",
    "了解 Python 基础，能够使用 Figma 还原设计稿。",
    "",
    "项目经历",
    "校园二手交易平台（2025.09 - 2026.01）",
    "负责前端页面开发，使用 Vue3 + Vite 搭建项目，封装 12 个通用组件；",
    "接入 Supabase 完成登录与商品发布，使用 ECharts 实现数据看板；",
    "通过路由懒加载与图片压缩，将首屏加载时间从 3.1s 优化到 1.6s。",
    "",
    "实习经历",
    "南京某互联网公司 前端开发实习生（2026.07 - 2026.09）",
    "参与后台管理系统的页面开发与维护，使用 React + Ant Design 完成 8 个业务页面；",
    "配合后端完成接口联调，修复 30+ 个兼容性与交互问题；",
    "参与组件库建设，沉淀表格与表单类通用组件。",
    "",
    "校园经历",
    "校计算机协会技术部成员，组织 3 场前端技术分享；",
    "获校级程序设计竞赛二等奖，CET-6。"
  ].join("\n");

  var chen_state = {
    jobs: [],
    job: null,
    result: null,
    lastResume: "",
    lastJobId: null,
    history: [],
    aiStarted: false,
    aiBusy: false
  };

  function chen_qs(id) {
    return document.getElementById(id);
  }

  function chen_esc(value) {
    return window.ChenApp ? window.ChenApp.esc(value) : String(value == null ? "" : value);
  }

  function chen_readStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch (err) {
      console.error("ChenAi: 读取本地存储失败", err);
      return null;
    }
  }

  function chen_writeStorage(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (err) {
      console.error("ChenAi: 写入本地存储失败", err);
    }
  }

  /* ---------------- 输入区 ---------------- */

  function chen_renderJobOptions() {
    var select = chen_qs("chen_ai_job");
    select.innerHTML = chen_state.jobs.map(function (job) {
      return '<option value="' + chen_esc(job.id) + '">' +
        chen_esc(job.title) + " · " + chen_esc(job.company_name) + "</option>";
    }).join("");
  }

  function chen_renderJd(job) {
    var meta = chen_qs("chen_ai_jd_meta");
    var body = chen_qs("chen_ai_jd_preview");
    if (!job) {
      meta.textContent = "";
      body.innerHTML = '<p class="chen_ai_tag_empty">暂无可选岗位</p>';
      return;
    }
    meta.textContent = [job.city, job.degree].filter(Boolean).join(" · ");

    var tags = (job.tags || []).map(function (tag, i) {
      return '<span class="chen_tag ' + (i % 2 === 0 ? "chen_tag_green" : "chen_tag_orange") + '">' +
        chen_esc(tag) + "</span>";
    }).join("");

    var duties = (job.duty || []).map(function (d) {
      return "<li>" + chen_esc(d) + "</li>";
    }).join("");

    var requires = (job.require || []).map(function (r) {
      return "<li>" + chen_esc(r) + "</li>";
    }).join("");

    body.innerHTML =
      '<div class="chen_ai_jd_title">' + chen_esc(job.title) + "</div>" +
      '<div class="chen_ai_jd_company">' + chen_esc(job.company_name) +
      (job.city ? " · " + chen_esc(job.city) : "") +
      (job.degree ? " · " + chen_esc(job.degree) : "") + "</div>" +
      '<div class="chen_ai_jd_tags">' + tags + "</div>" +
      (duties ? "<h5>岗位职责</h5><ul>" + duties + "</ul>" : "") +
      (requires ? "<h5>任职要求</h5><ul>" + requires + "</ul>" : "");
  }

  function chen_selectedJob() {
    var select = chen_qs("chen_ai_job");
    var id = select.value;
    var job = chen_state.jobs.find(function (item) {
      return String(item.id) === String(id);
    });
    return job || chen_state.jobs[0] || null;
  }

  /* ---------------- 匹配结果 ---------------- */

  function chen_animateScore(target) {
    var el = chen_qs("chen_ai_score");
    var from = Number(el._chenValue) || 0;
    var start = performance.now();
    var duration = 1000;

    if (el._chenRaf) cancelAnimationFrame(el._chenRaf);

    function step(now) {
      var t = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      var value = Math.round(from + (target - from) * eased);
      el.textContent = value;
      if (t < 1) {
        el._chenRaf = requestAnimationFrame(step);
      } else {
        el._chenValue = target;
      }
    }
    el._chenRaf = requestAnimationFrame(step);
  }

  function chen_renderRing(score, tier) {
    var circle = chen_qs("chen_ai_ring_fill");
    var color = "#00b98d";
    if (tier === "GOOD") color = "#f0a020";
    else if (tier === "WEAK") color = "#ff7a45";
    else if (tier === "NO_MATCH") color = "#9599a2";

    circle.style.strokeDasharray = CHEN_RING_LENGTH;
    circle.style.strokeDashoffset = CHEN_RING_LENGTH * (1 - score / 100);
    circle.style.stroke = color;
    chen_animateScore(score);
  }

  function chen_renderDims(dimensions) {
    var keys = ["skills", "keywords", "experience", "education"];
    var wrap = chen_qs("chen_ai_dims");
    wrap.innerHTML = keys.map(function (key) {
      var dim = dimensions[key] || { score: 0, weight: 0 };
      var barClass = dim.score >= 70 ? "" : (dim.score >= 40 ? " is-mid" : " is-low");
      return '<div class="chen_ai_dim">' +
        '<div class="chen_ai_dim_head">' +
        "<span>" + CHEN_DIM_LABEL[key] + "</span>" +
        "<span><em>占比 " + Math.round(dim.weight * 100) + "%</em><strong>" + dim.score + "</strong> 分</span>" +
        "</div>" +
        '<div class="chen_ai_bar"><i class="' + barClass.trim() + '" data-width="' + dim.score + '"></i></div>' +
        "</div>";
    }).join("");

    var bars = wrap.querySelectorAll(".chen_ai_bar i");
    requestAnimationFrame(function () {
      Array.prototype.forEach.call(bars, function (bar) {
        bar.style.width = bar.getAttribute("data-width") + "%";
      });
    });
  }

  function chen_renderTagList(id, list, type) {
    var wrap = chen_qs(id);
    if (!list || !list.length) {
      wrap.innerHTML = '<span class="chen_ai_tag_empty">无</span>';
      return;
    }
    var cls = type === "good" ? "chen_tag chen_tag_green" : "chen_tag chen_tag_orange";
    wrap.innerHTML = list.map(function (item) {
      return '<span class="' + cls + '">' + chen_esc(item) + "</span>";
    }).join("");
  }

  function chen_renderResult(result) {
    var tierEl = chen_qs("chen_ai_tier");
    tierEl.className = "chen_ai_tier chen_ai_tier_" + String(result.tier).toLowerCase();
    tierEl.textContent = CHEN_TIER_TEXT[result.tier] || result.tier;

    chen_renderRing(result.score, result.tier);
    chen_qs("chen_ai_summary").textContent = result.summary;

    var note = chen_qs("chen_ai_edu_note");
    var job = chen_state.job;
    if (result.educationPass) {
      note.className = "chen_ai_edu_note is-pass";
      note.textContent = "教育门槛：符合「" + ((job && job.degree) || "岗位学历") + "」要求。";
    } else {
      note.className = "chen_ai_edu_note is-fail";
      note.textContent = "教育门槛：未达到「" + ((job && job.degree) || "岗位学历") + "」要求，建议核对学历信息或调整目标岗位。";
    }

    chen_renderDims(result.dimensions);
    chen_renderTagList("chen_ai_matched_skills", result.matchedSkills, "good");
    chen_renderTagList("chen_ai_missing_skills", result.missingSkills, "miss");
    chen_renderTagList("chen_ai_matched_keywords", result.matchedKeywords, "good");
    chen_renderTagList("chen_ai_missing_keywords", result.missingKeywords, "miss");

    chen_qs("chen_ai_matched_count").textContent = result.matchedSkills.length;
    chen_qs("chen_ai_missing_count").textContent = result.missingSkills.length;
  }

  function chen_runMatch() {
    if (!window.ChenMatch) {
      console.error("ChenAi: ChenMatch 未加载");
      return;
    }
    var resumeEl = chen_qs("chen_ai_resume");
    var resumeText = resumeEl.value;
    chen_state.job = chen_selectedJob();

    chen_writeStorage(CHEN_RESUME_KEY, resumeText);
    if (chen_state.job) chen_writeStorage(CHEN_JOB_KEY, String(chen_state.job.id));

    var result = window.ChenMatch.match(chen_state.job || {}, resumeText);
    chen_state.result = result;
    chen_state.lastResume = resumeText;
    chen_state.lastJobId = chen_state.job ? chen_state.job.id : null;
    chen_renderResult(result);
    console.log("ChenAi: 算法诊断完成", result);
    return result;
  }

  /* ---------------- AI 深度诊断 ---------------- */

  function chen_markdownToHtml(text) {
    var escaped = chen_esc(text);
    var lines = escaped.split(/\r?\n/);
    var html = [];
    var listType = null;
    var listItems = [];

    function closeList() {
      if (listType) {
        html.push("<" + listType + ">" + listItems.join("") + "</" + listType + ">");
        listType = null;
        listItems = [];
      }
    }

    function inline(line) {
      return line.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    }

    lines.forEach(function (raw) {
      var line = raw.replace(/[ \t]+$/, "");
      var listMatch = line.match(/^\s*([-*]|\d+\.)\s+(.*)$/);
      if (listMatch) {
        var type = /\d/.test(listMatch[1]) ? "ol" : "ul";
        if (listType !== type) {
          closeList();
          listType = type;
        }
        listItems.push("<li>" + inline(listMatch[2]) + "</li>");
        return;
      }
      closeList();
      if (!line.trim()) return;
      var head = line.match(/^(#{1,6})\s+(.*)$/);
      if (head) {
        html.push("<h4>" + inline(head[2]) + "</h4>");
        return;
      }
      html.push("<p>" + inline(line) + "</p>");
    });
    closeList();
    return html.join("");
  }

  function chen_clearPlaceholder() {
    var ph = document.querySelector("#chen_ai_output .chen_ai_placeholder");
    if (ph) ph.parentNode.removeChild(ph);
  }

  function chen_showAiLoading() {
    var output = chen_qs("chen_ai_output");
    chen_clearPlaceholder();
    var old = chen_qs("chen_ai_loading");
    if (old) old.parentNode.removeChild(old);
    output.insertAdjacentHTML("beforeend", '<p class="chen_ai_loading" id="chen_ai_loading">AI 正在分析，请稍候…</p>');
  }

  function chen_hideAiLoading() {
    var loading = chen_qs("chen_ai_loading");
    if (loading) loading.parentNode.removeChild(loading);
  }

  function chen_showAiError(message) {
    chen_hideAiLoading();
    var output = chen_qs("chen_ai_output");
    chen_clearPlaceholder();
    output.insertAdjacentHTML("beforeend",
      '<div class="chen_ai_ai_error"><strong>AI 服务暂不可用</strong><p>' +
      chen_esc(message) + "。算法诊断结果已保留在上方，可稍后重试。</p></div>");
  }

  function chen_buildPayload(history) {
    var job = chen_state.job || {};
    var result = chen_state.result || {};
    return {
      mode: "resume",
      jd: {
        title: job.title || "",
        company: job.company_name || "",
        degree: job.degree || "",
        duty: job.duty || [],
        require: job.require || [],
        tags: job.tags || []
      },
      resumeText: chen_qs("chen_ai_resume").value,
      algorithm: {
        score: result.score,
        tier: result.tier,
        matchedSkills: result.matchedSkills || [],
        missingSkills: result.missingSkills || [],
        matchedKeywords: result.matchedKeywords || [],
        missingKeywords: result.missingKeywords || [],
        dimensions: result.dimensions || {}
      },
      history: history || []
    };
  }

  async function chen_runAi(question, reset) {
    if (chen_state.aiBusy) return;

    var currentJob = chen_selectedJob();
    var currentResume = chen_qs("chen_ai_resume").value;
    var jobChanged = String(currentJob ? currentJob.id : "") !== String(chen_state.lastJobId);
    if (!chen_state.result || jobChanged || currentResume !== chen_state.lastResume) {
      chen_runMatch();
    }
    if (!chen_state.result) return;

    if (!window.ChenApi || typeof window.ChenApi.llm !== "function") {
      chen_showAiError("当前页面未加载 AI 接口");
      if (window.ChenApp) window.ChenApp.toast("AI 服务不可用，已保留算法结果");
      return;
    }

    var isReset = !!reset;
    if (isReset) {
      chen_state.history = [];
      chen_state.aiStarted = false;
    }

    var history = chen_state.history.slice();
    if (question) history.push({ role: "user", content: question });

    var output = chen_qs("chen_ai_output");
    var aiBtn = chen_qs("chen_ai_ai_btn");
    var sendBtn = chen_qs("chen_ai_send");
    var input = chen_qs("chen_ai_question");

    chen_state.aiBusy = true;
    aiBtn.disabled = true;
    sendBtn.disabled = true;
    input.disabled = true;
    chen_showAiLoading();

    var res = null;
    try {
      res = await window.ChenApi.llm(chen_buildPayload(history));
      console.log("ChenAi: LLM 接口返回", res);
    } catch (err) {
      console.error("ChenAi: LLM 调用异常", err);
      res = { code: 500, message: (err && err.message) || "AI 服务调用失败" };
    } finally {
      chen_state.aiBusy = false;
      aiBtn.disabled = false;
      sendBtn.disabled = false;
      input.disabled = false;
      chen_hideAiLoading();
    }

    if (!res || res.code !== 0 || !res.data || !res.data.content) {
      var msg = (res && res.message) || "AI 服务返回为空";
      console.error("ChenAi: AI 诊断失败", msg);
      chen_showAiError(msg);
      if (window.ChenApp) window.ChenApp.toast("AI 诊断失败，已保留算法结果");
      return;
    }

    var content = String(res.data.content);
    chen_state.history = history.concat([{ role: "assistant", content: content }]);

    if (!chen_state.aiStarted) {
      output.innerHTML = chen_markdownToHtml(content);
      chen_state.aiStarted = true;
    } else {
      output.insertAdjacentHTML("beforeend",
        '<div class="chen_ai_qa"><p class="chen_ai_q"><strong>追问：</strong>' +
        chen_esc(question || "") + "</p>" + chen_markdownToHtml(content) + "</div>");
    }
    output.scrollIntoView({ behavior: "smooth", block: "nearest" });
    if (window.ChenApp) window.ChenApp.toast("AI 诊断完成");
  }

  /* ---------------- 事件与初始化 ---------------- */

  function chen_bindEvents() {
    chen_qs("chen_ai_run").addEventListener("click", function () {
      var result = chen_runMatch();
      if (result && window.ChenApp) {
        window.ChenApp.toast("诊断完成，匹配 " + result.score + " 分");
      }
    });

    chen_qs("chen_ai_resume").addEventListener("input", function () {
      chen_writeStorage(CHEN_RESUME_KEY, this.value);
    });

    chen_qs("chen_ai_job").addEventListener("change", function () {
      chen_state.job = chen_selectedJob();
      chen_renderJd(chen_state.job);
      if (chen_state.job) chen_writeStorage(CHEN_JOB_KEY, String(chen_state.job.id));
      chen_runMatch();
    });

    chen_qs("chen_ai_ai_btn").addEventListener("click", function () {
      chen_runAi("", true);
    });

    chen_qs("chen_ai_send").addEventListener("click", function () {
      var input = chen_qs("chen_ai_question");
      var question = input.value.trim();
      if (!question) {
        if (window.ChenApp) window.ChenApp.toast("请输入追问内容");
        return;
      }
      input.value = "";
      chen_runAi(question, false);
    });

    chen_qs("chen_ai_question").addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") {
        ev.preventDefault();
        chen_qs("chen_ai_send").click();
      }
    });
  }

  function chen_init(detail) {
    chen_state.jobs = (detail && detail.jobs) || [];
    if (!chen_state.jobs.length) {
      console.warn("ChenAi: 未读取到岗位数据");
    }

    chen_renderJobOptions();

    var select = chen_qs("chen_ai_job");
    var savedJob = chen_readStorage(CHEN_JOB_KEY);
    var exists = chen_state.jobs.some(function (job) {
      return String(job.id) === String(savedJob);
    });
    if (exists) select.value = String(savedJob);

    var resumeEl = chen_qs("chen_ai_resume");
    var savedResume = chen_readStorage(CHEN_RESUME_KEY);
    resumeEl.value = savedResume && savedResume.trim() ? savedResume : CHEN_DEFAULT_RESUME;

    chen_state.job = chen_selectedJob();
    chen_renderJd(chen_state.job);
    chen_bindEvents();
    chen_runMatch();
    console.log("ChenAi: 页面初始化完成，岗位 " + chen_state.jobs.length + " 个");
  }

  document.addEventListener("chen:ready", function (event) {
    chen_init(event.detail);
  });
})();
