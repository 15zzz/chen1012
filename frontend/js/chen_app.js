/*
姓名：陈卓然 | 学号：24001011012 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：全站公共逻辑——通过 ChenApi 统一读取数据、渲染导航与页脚、登录态展示、卡片渲染等。
*/

(function () {
  "use strict";

  const ChenApp = {};
  window.ChenApp = ChenApp;

  /* ================= 基础工具 ================= */
  ChenApp.esc = function (str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  };

  ChenApp.qs = function (key) {
    return new URLSearchParams(location.search).get(key);
  };

  ChenApp.formatSalary = function (job) {
    return job.salary_min + "-" + job.salary_max + job.salary_unit;
  };

  ChenApp.toast = function (msg) {
    let el = document.querySelector(".chen_toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "chen_toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("is-show");
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove("is-show"), 2000);
  };

  ChenApp.getSource = function () {
    return window.ChenApi ? window.ChenApi.getSource() : "local";
  };

  ChenApp.loadAll = function () {
    return window.ChenApi.loadAll();
  };

  /* ================= 导航栏 ================= */
  const CHEN_NAV = [
    { page: "home", href: "index.html", text: "首页" },
    { page: "jobs", href: "jobs.html", text: "实习职位" },
    { page: "companies", href: "companies.html", text: "名企招聘" },
    { page: "ai", href: "ai-review.html", text: "AI 诊断" },
    { page: "resume", href: "resume.html", text: "我的" },
    { page: "about", href: "about.html", text: "关于本站" }
  ];

  function renderHeader() {
    const page = document.body.dataset.page || "";
    const links = CHEN_NAV.map(
      (n) =>
        '<a href="' + n.href + '"' + (n.page === page ? ' class="is-active"' : "") + ">" + n.text + "</a>"
    ).join("");

    const user = window.ChenAuth ? window.ChenAuth.getUser() : null;
    const loginEntry = page === "home" ? "" : '<a class="chen_btn chen_btn_text" href="login.html">登录 / 注册</a>';
    const right = user
      ? '<span class="chen_header_user"><i class="iconfont icon-iconfonticon5"></i>' +
        ChenApp.esc(user.name || user.email) + "</span>" +
        '<a class="chen_btn chen_btn_text" href="javascript:;" id="chen_logout_btn">退出</a>' +
        '<a class="chen_btn chen_btn_ghost" href="admin/login.html">企业入口</a>'
      : loginEntry + '<a class="chen_btn chen_btn_ghost" href="admin/login.html">企业入口</a>';

    const html =
      '<header class="chen_header"><div class="chen_header_inner">' +
      '<a class="chen_logo" href="index.html"><span class="chen_logo_mark">实</span><span>实习就业<em style="font-style:normal;font-size:13px;color:#9599a2;font-weight:400;margin-left:4px;">校园版</em></span></a>' +
      '<span class="chen_header_city">全国 <i class="iconfont icon-test3"></i></span>' +
      '<nav class="chen_nav_links">' + links + "</nav>" +
      '<div class="chen_header_right">' + right + "</div></div></header>";

    document.body.insertAdjacentHTML("afterbegin", html);

    const logoutBtn = document.getElementById("chen_logout_btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", async function () {
        await window.ChenAuth.logout();
        ChenApp.toast("已退出登录");
        setTimeout(function () { location.reload(); }, 400);
      });
    }
  }

  /* ================= 页脚 ================= */
  function renderFooter() {
    const html =
      '<footer class="chen_footer"><div class="chen_container">' +
      '<div class="chen_footer_top">' +
      '<div class="chen_footer_brand">' +
      '<a class="chen_logo" href="index.html"><span class="chen_logo_mark">实</span><span>大学生实习就业网页</span></a>' +
      "<p>面向大学生的一站式实习与就业服务平台，聚合名企实习岗位，帮助同学找到合适的第一份工作。</p>" +
      "</div>" +
      '<div class="chen_footer_cols">' +
      '<div class="chen_footer_col"><h4>产品服务</h4>' +
      '<a href="jobs.html">找实习</a><a href="jobs.html?job_type=%E6%A0%A1%E6%8B%9B">找校招</a><a href="companies.html">名企招聘</a><a href="ai-review.html">AI 简历诊断</a></div>' +
      '<div class="chen_footer_col"><h4>旗下产品</h4>' +
      '<a href="jobs.html">实习职位</a><a href="companies.html">企业列表</a><a href="resume.html">个人中心</a><a href="about.html">关于本站</a></div>' +
      '<div class="chen_footer_col"><h4>关于我们</h4>' +
      '<a href="about.html">关于本站</a><a href="about.html">项目说明</a><a href="about.html">技术栈</a><a href="about.html">使用指南</a></div>' +
      '<div class="chen_footer_col"><h4>联系我们</h4>' +
      '<a href="mailto:chenzhuoran@example.com">客服邮箱</a><a href="about.html">意见反馈</a><a href="about.html">合作洽谈</a><a href="https://github.com/15zzz/chen1012" target="_blank" rel="noopener">GitHub 仓库</a></div>' +
      "</div></div>" +
      '<div class="chen_footer_bottom">' +
      "<span>© 2026 大学生实习就业网页 · 陈卓然 24001011012</span>" +
      '<span class="chen_data_status"><i class="chen_dot"></i>数据来源：<span id="chen_data_source">本地模拟数据</span></span>' +
      "</div></div></footer>";

    document.body.insertAdjacentHTML("beforeend", html);
  }

  /* ================= 卡片渲染 ================= */
  ChenApp.jobCard = function (job, company) {
    const c = company || {};
    const color = c.logo_color || "#00b98d";
    const tags = (job.tags || [])
      .map(function (t, i) {
        return '<span class="chen_tag ' + (i === 1 ? "chen_tag_green" : "chen_tag_orange") + '">' + ChenApp.esc(t) + "</span>";
      })
      .join("");

    return (
      '<a class="chen_job_card" href="jobs-detail.html?id=' + job.id + '">' +
      '<div class="chen_job_main">' +
      '<div class="chen_job_top">' +
      '<span class="chen_job_title">' + ChenApp.esc(job.title) + "</span>" +
      '<span class="chen_job_salary">' + ChenApp.esc(ChenApp.formatSalary(job)) + "</span>" +
      "</div>" +
      '<div class="chen_job_meta">' +
      '<span><i class="iconfont icon-test12"></i>' + ChenApp.esc(job.city) + "·" + ChenApp.esc(job.district) + "</span>" +
      '<span><i class="iconfont icon-test1"></i>' + ChenApp.esc(job.duration) + "</span>" +
      '<span><i class="iconfont icon-test2"></i>每周' + job.days_per_week + "天</span>" +
      '<span><i class="iconfont icon-test"></i>' + ChenApp.esc(job.degree) + "</span>" +
      "</div>" +
      '<div class="chen_job_company">' +
      '<span class="chen_company_logo" style="background:' + color + '1a;color:' + color + '">' +
      ChenApp.esc((job.company_name || "?").charAt(0)) + "</span>" +
      "<span>" + ChenApp.esc(job.company_name) +
      (c.industry ? " · " + ChenApp.esc(c.industry) : "") +
      (c.scale ? " · " + ChenApp.esc(c.scale) : "") +
      "</span></div>" +
      '<div class="chen_job_badges">' + tags + "</div>" +
      "</div>" +
      '<div class="chen_job_side"><div>' + ChenApp.esc(job.publish_time) + "</div><div>" + job.view_count + " 人看过</div></div>" +
      "</a>"
    );
  };

  ChenApp.companyCard = function (company) {
    const color = company.logo_color || "#00b98d";
    const tags = (company.tags || [])
      .map((t) => '<span class="chen_tag">' + ChenApp.esc(t) + "</span>")
      .join("");
    return (
      '<a class="chen_company_card" href="companies-detail.html?id=' + company.id + '">' +
      '<div class="chen_company_card_head">' +
      '<div class="chen_company_card_logo" style="background:' + color + '">' +
      ChenApp.esc((company.name || "?").charAt(0)) + "</div>" +
      "<div><div class=\"chen_company_card_name\">" + ChenApp.esc(company.name) + "</div>" +
      '<div class="chen_company_card_sub">' + ChenApp.esc(company.industry) + " · " + ChenApp.esc(company.scale) + "</div></div>" +
      "</div>" +
      '<div class="chen_company_card_tags">' + tags + "</div>" +
      '<div class="chen_company_card_jobs"><span>在招职位</span><strong>' + company.jobs_count + "</strong></div>" +
      "</a>"
    );
  };

  ChenApp.findCompany = function (id) {
    const list = (ChenApp.data && ChenApp.data.companies) || [];
    return list.find((c) => Number(c.id) === Number(id)) || null;
  };

  /* ================= 滚动监听与返回顶部 ================= */
  function initScrollEffects() {
    const tools = document.createElement("div");
    tools.className = "chen_sxs_tools";
    tools.innerHTML =
      '<a href="ai-review.html" title="AI 简历诊断"><i class="iconfont icon-baocun"></i></a>' +
      '<a href="resume.html" title="个人中心"><i class="iconfont icon-iconfonticon5"></i></a>' +
      '<a href="about.html" title="意见反馈"><i class="iconfont icon-test2"></i></a>' +
      '<button type="button" class="chen_sxs_tools_top" title="返回顶部"><i class="iconfont icon-test3"></i></button>';
    document.body.appendChild(tools);

    tools.querySelector(".chen_sxs_tools_top").addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        const header = document.querySelector(".chen_header");
        if (header) header.classList.toggle("is-scrolled", window.scrollY > 10);
        ticking = false;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ================= 初始化 ================= */
  async function init() {
    if (window.ChenAuth) {
      try {
        await window.ChenAuth.restore();
      } catch (err) {
        console.error("chen: 登录态恢复失败", err);
      }
    }
    renderHeader();
    renderFooter();
    initScrollEffects();
    console.log("chen: 页面 " + (document.body.dataset.page || "-") + " 初始化");

    const data = await ChenApp.loadAll();
    ChenApp.data = data;

    const srcEl = document.getElementById("chen_data_source");
    if (srcEl) {
      const online = ChenApp.getSource() === "supabase";
      srcEl.textContent = online ? "Supabase 云端数据库" : "本地模拟数据";
      srcEl.parentElement.classList.toggle("is-online", online);
    }

    document.dispatchEvent(new CustomEvent("chen:ready", { detail: data }));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
