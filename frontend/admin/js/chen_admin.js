/*
姓名：陈卓然 | 学号：24001011012 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：后台公共逻辑。提供会话守卫、后台壳渲染、表格与分页组件、弹窗、Toast、
      表单构建与校验、格式化工具以及统一接口错误处理。
*/

(function () {
  "use strict";

  const CHEN_PAGE_META = {
    dashboard: { label: "仪表盘", file: "index.html" },
    jobs: { label: "职位管理", file: "jobs.html" },
    companies: { label: "企业管理", file: "companies.html" },
    students: { label: "学生管理", file: "students.html" }
  };

  /* ---------- 基础工具 ---------- */

  function chen_esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function chen_toArray(value) {
    if (Array.isArray(value)) return value.filter(function (item) { return String(item).trim() !== ""; });
    if (typeof value === "string" && value.trim()) {
      const text = value.trim();
      if (text.charAt(0) === "[") {
        try {
          const parsed = JSON.parse(text);
          if (Array.isArray(parsed)) return parsed.filter(function (item) { return String(item).trim() !== ""; });
        } catch (err) {
          console.error("ChenAdmin: 数组解析失败", err);
        }
      }
      return text.split(/[,，、]/).map(function (item) { return item.trim(); }).filter(Boolean);
    }
    return [];
  }

  function chen_splitTags(text) {
    return String(text == null ? "" : text)
      .split(/[,，]/)
      .map(function (item) { return item.trim(); })
      .filter(Boolean);
  }

  function chen_splitLines(text) {
    return String(text == null ? "" : text)
      .split(/\r?\n/)
      .map(function (item) { return item.trim(); })
      .filter(Boolean);
  }

  function chen_formatNumber(value) {
    const num = Number(value);
    if (!isFinite(num)) return "0";
    return num.toLocaleString("zh-CN");
  }

  function chen_formatSalary(row) {
    const r = row || {};
    const hasMin = r.salary_min !== null && r.salary_min !== undefined && r.salary_min !== "";
    const hasMax = r.salary_max !== null && r.salary_max !== undefined && r.salary_max !== "";
    if (!hasMin && !hasMax) return "面议";
    const min = hasMin ? Number(r.salary_min) : 0;
    const max = hasMax ? Number(r.salary_max) : min;
    return min + "-" + max + " " + (r.salary_unit || "元/天");
  }

  function chen_formatText(value, fallback) {
    const text = value === null || value === undefined || String(value).trim() === "" ? "" : String(value);
    return text ? chen_esc(text) : chen_esc(fallback || "—");
  }

  function chen_tagsHtml(tags, max) {
    const list = chen_toArray(tags);
    const limit = max || 3;
    if (!list.length) return '<span class="chen_admin_cell_muted">—</span>';
    let html = '<div class="chen_admin_tags">';
    list.slice(0, limit).forEach(function (tag) {
      html += '<span class="chen_admin_tag">' + chen_esc(tag) + "</span>";
    });
    if (list.length > limit) {
      html += '<span class="chen_admin_tag chen_admin_tag_more">+' + (list.length - limit) + "</span>";
    }
    html += "</div>";
    return html;
  }

  function chen_icon(name) {
    const paths = {
      dashboard: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
      jobs: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 12h18"/><path d="M10 12v2h4v-2"/>',
      companies: '<path d="M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16"/><path d="M14 9h5a1 1 0 0 1 1 1v11"/><path d="M8 8h2M8 12h2M8 16h2M17 13h0M17 17h0"/><path d="M2 21h20"/>',
      students: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13A4 4 0 0 1 16 11"/>',
      applications: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M9 13h6M9 17h4"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
      empty: '<path d="M4 7h16v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Z"/><path d="M4 7l2-4h12l2 4"/><path d="M9 11h6"/>',
      link: '<path d="M14 3h7v7"/><path d="M10 14 21 3"/><path d="M21 14v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h6"/>',
      spark: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"/>',
      logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>'
    };
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (paths[name] || paths.empty) + "</svg>";
  }

  /* ---------- Toast ---------- */

  function chen_toast(message, type) {
    const kind = type || "success";
    let container = document.getElementById("chen_admin_toast_container");
    if (!container) {
      container = document.createElement("div");
      container.id = "chen_admin_toast_container";
      container.className = "chen_admin_toast_container";
      document.body.appendChild(container);
    }
    const toast = document.createElement("div");
    toast.className = "chen_admin_toast is-" + kind;
    toast.innerHTML = '<span class="chen_admin_toast_dot"></span><span class="chen_admin_toast_text"></span>';
    toast.querySelector(".chen_admin_toast_text").textContent = message || "";
    container.appendChild(toast);
    setTimeout(function () {
      toast.classList.add("is-leaving");
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 240);
    }, 2800);
  }

  /* ---------- 后台壳 ---------- */

  function chen_mountShell(options) {
    const o = options || {};
    const meta = CHEN_PAGE_META[o.active] || {};
    const title = o.title || meta.label || "后台管理";
    const user = (window.ChenAuth && ChenAuth.getUser()) || {};
    const userName = user.name || "管理员";
    const avatarText = userName.charAt(0) || "管";
    let root = document.getElementById("chen_admin_root");
    if (!root) {
      root = document.createElement("div");
      root.id = "chen_admin_root";
      document.body.appendChild(root);
    }

    let navHtml = '<div class="chen_admin_nav"><div class="chen_admin_nav_title">管理导航</div>';
    Object.keys(CHEN_PAGE_META).forEach(function (key) {
      const item = CHEN_PAGE_META[key];
      navHtml += '<a class="chen_admin_nav_link' + (key === o.active ? " is-active" : "") + '" href="' + item.file + '">' +
        chen_icon(key === "dashboard" ? "dashboard" : key) +
        "<span>" + chen_esc(item.label) + "</span></a>";
    });
    navHtml += "</div>";

    const today = new Date();
    const dateText = today.getFullYear() + " 年 " + (today.getMonth() + 1) + " 月 " + today.getDate() + " 日";

    root.innerHTML =
      '<div class="chen_admin_layout">' +
        '<aside class="chen_admin_sidebar">' +
          '<div class="chen_admin_brand">' +
            '<div class="chen_admin_brand_mark">僧</div>' +
            '<div class="chen_admin_brand_text">' +
              '<span class="chen_admin_brand_title">实习僧校园版</span>' +
              '<span class="chen_admin_brand_sub">ADMIN CONSOLE</span>' +
            "</div>" +
          "</div>" +
          navHtml +
          '<div class="chen_admin_sidebar_user">' +
            '<div class="chen_admin_sidebar_user_inner">' +
              '<div class="chen_admin_avatar">' + chen_esc(avatarText) + "</div>" +
              '<div class="chen_admin_sidebar_user_info">' +
                '<div class="chen_admin_sidebar_user_name">' + chen_esc(userName) + "</div>" +
                '<div class="chen_admin_sidebar_user_role">超级管理员</div>' +
              "</div>" +
              '<button type="button" class="chen_admin_logout_btn" id="chen_admin_logout" title="退出登录">退出</button>' +
            "</div>" +
          "</div>" +
        "</aside>" +
        '<div class="chen_admin_main">' +
          '<header class="chen_admin_topbar">' +
            '<div class="chen_admin_crumb">后台管理 / <b>' + chen_esc(title) + "</b></div>" +
            '<div class="chen_admin_topbar_right">' +
              '<span>' + chen_esc(dateText) + "</span>" +
              '<a class="chen_admin_topbar_link" href="../index.html" target="_blank">' + chen_icon("link") + "查看前台</a>" +
              '<span class="chen_admin_topbar_user">当前账号：<b>' + chen_esc(user.email || userName) + "</b></span>" +
            "</div>" +
          "</header>" +
          '<div class="chen_admin_content" id="chen_admin_content"></div>' +
        "</div>" +
      "</div>";

    document.title = title + " - 实习僧校园版后台";

    const logoutBtn = document.getElementById("chen_admin_logout");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", async function () {
        logoutBtn.disabled = true;
        await ChenAuth.logout();
        location.replace("login.html");
      });
    }

    const content = document.getElementById("chen_admin_content");
    const template = document.getElementById(o.templateId || "chen_admin_page_template");
    if (template && template.content && content) {
      content.appendChild(template.content.cloneNode(true));
    }
    return content;
  }

  async function chen_initPage(options) {
    if (!window.ChenAuth) {
      console.error("ChenAdmin: ChenAuth 未加载");
      return null;
    }
    const user = await ChenAuth.requireAdmin();
    if (!user) return null;
    return { user: user, content: chen_mountShell(options) };
  }

  /* ---------- 接口结果处理 ---------- */

  function chen_handleResult(res, options) {
    const o = options || {};
    if (!res || typeof res.code === "undefined") {
      console.error("ChenAdmin: 接口返回为空或格式异常", res);
      chen_toast("请求异常，请稍后重试", "error");
      return false;
    }
    if (res.code === 0) {
      if (o.success) chen_toast(o.success, "success");
      return true;
    }
    console.error("ChenAdmin: 接口失败 [" + res.code + "] " + res.message, res);
    if (res.code === 401 || res.code === 403) {
      if (window.ChenAuth) ChenAuth.clear();
      chen_toast(res.code === 401 ? "登录已失效，请重新登录" : "无后台权限，请重新登录", "error");
      setTimeout(function () {
        location.replace("login.html");
      }, 700);
      return false;
    }
    if (!o.silent) chen_toast(res.message || "操作失败，请稍后重试", "error");
    return false;
  }

  /* ---------- 表格 ---------- */

  function chen_emptyHtml(title, sub) {
    return '<div class="chen_admin_empty">' +
      '<div class="chen_admin_empty_icon">' + chen_icon("empty") + "</div>" +
      '<div class="chen_admin_empty_title">' + chen_esc(title || "暂无数据") + "</div>" +
      '<div class="chen_admin_empty_sub">' + chen_esc(sub || "换个关键词试试，或点击右上角新增") + "</div>" +
      "</div>";
  }

  function chen_renderTable(container, config) {
    if (!container) return;
    const c = config || {};
    const columns = c.columns || [];
    const rows = c.rows || [];
    let html = '<div class="chen_admin_table_wrap"><table class="chen_admin_table"><thead><tr>';
    columns.forEach(function (col) {
      html += "<th" + (col.width ? ' style="width:' + col.width + '"' : "") + ">" + chen_esc(col.title) + "</th>";
    });
    html += "</tr></thead><tbody>";
    if (!rows.length) {
      html += '<tr><td class="chen_admin_table_empty" colspan="' + Math.max(columns.length, 1) + '">' +
        chen_emptyHtml(c.emptyTitle, c.emptySub) + "</td></tr>";
    } else {
      rows.forEach(function (row, index) {
        html += "<tr>";
        columns.forEach(function (col) {
          const cell = typeof col.render === "function"
            ? col.render(row, index)
            : chen_esc(row[col.field]);
          html += "<td" + (col.align ? ' style="text-align:' + col.align + '"' : "") + ">" + (cell == null ? "" : cell) + "</td>";
        });
        html += "</tr>";
      });
    }
    html += "</tbody></table></div>";
    container.innerHTML = html;
  }

  function chen_pageItems(page, pages) {
    if (pages <= 7) {
      const list = [];
      for (let i = 1; i <= pages; i += 1) list.push(i);
      return list;
    }
    const set = [1, pages, page - 1, page, page + 1].filter(function (n) {
      return n >= 1 && n <= pages;
    });
    const unique = set.filter(function (n, i) { return set.indexOf(n) === i; }).sort(function (a, b) { return a - b; });
    const out = [];
    unique.forEach(function (n, i) {
      if (i > 0 && n - unique[i - 1] > 1) out.push("...");
      out.push(n);
    });
    return out;
  }

  function chen_renderPagination(container, options) {
    if (!container) return;
    const o = options || {};
    const total = Math.max(0, Number(o.total) || 0);
    const size = Math.max(1, Number(o.size) || 8);
    const pages = Math.max(1, Math.ceil(total / size));
    const page = Math.min(Math.max(1, Number(o.page) || 1), pages);

    let html = '<div class="chen_admin_pagination">' +
      '<span class="chen_admin_page_info">共 ' + total + " 条 · 第 " + page + "/" + pages + " 页</span>" +
      '<div class="chen_admin_page_btns">' +
        '<button type="button" class="chen_admin_page_btn" data-chen-page="' + (page - 1) + '"' + (page <= 1 ? " disabled" : "") + ' aria-label="上一页">‹</button>';

    chen_pageItems(page, pages).forEach(function (item) {
      if (item === "...") {
        html += '<span class="chen_admin_page_ellipsis">…</span>';
      } else {
        html += '<button type="button" class="chen_admin_page_btn' + (item === page ? " is-active" : "") +
          '" data-chen-page="' + item + '">' + item + "</button>";
      }
    });

    html += '<button type="button" class="chen_admin_page_btn" data-chen-page="' + (page + 1) + '"' +
      (page >= pages ? " disabled" : "") + ' aria-label="下一页">›</button></div></div>';

    container.innerHTML = html;
    if (typeof o.onChange === "function") {
      container.querySelectorAll("[data-chen-page]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const target = Number(btn.getAttribute("data-chen-page"));
          if (!target || target === page || target < 1 || target > pages) return;
          o.onChange(target);
        });
      });
    }
  }

  /* ---------- 弹窗 ---------- */

  function chen_openModal(options) {
    const o = options || {};
    const mask = document.createElement("div");
    mask.className = "chen_admin_modal_mask" + (o.static ? " is-static" : "");
    mask.innerHTML =
      '<div class="chen_admin_modal" style="width:' + (Number(o.width) || 640) + 'px">' +
        '<div class="chen_admin_modal_head">' +
          '<h3 class="chen_admin_modal_title">' + chen_esc(o.title || "提示") + "</h3>" +
          '<button type="button" class="chen_admin_modal_close" data-chen-close aria-label="关闭">×</button>' +
        "</div>" +
        '<div class="chen_admin_modal_body"></div>' +
        (o.hideFooter ? "" :
          '<div class="chen_admin_modal_footer">' +
            '<button type="button" class="chen_admin_btn chen_admin_btn_ghost" data-chen-close>' + chen_esc(o.cancelText || "取消") + "</button>" +
            '<button type="button" class="chen_admin_btn chen_admin_btn_primary" data-chen-submit>' + chen_esc(o.submitText || "保存") + "</button>" +
          "</div>") +
      "</div>";

    const body = mask.querySelector(".chen_admin_modal_body");
    if (o.bodyNode) body.appendChild(o.bodyNode);
    else body.innerHTML = o.body || "";

    document.body.appendChild(mask);
    requestAnimationFrame(function () { mask.classList.add("is-open"); });

    let closed = false;
    function chen_close() {
      if (closed) return;
      closed = true;
      mask.classList.remove("is-open");
      document.removeEventListener("keydown", chen_keydown);
      setTimeout(function () {
        if (mask.parentNode) mask.parentNode.removeChild(mask);
      }, 200);
    }

    function chen_keydown(e) {
      if (e.key === "Escape" && !o.static) chen_close();
    }

    mask.querySelectorAll("[data-chen-close]").forEach(function (btn) {
      btn.addEventListener("click", chen_close);
    });

    mask.addEventListener("mousedown", function (e) {
      if (e.target === mask && !o.static) chen_close();
    });

    document.addEventListener("keydown", chen_keydown);

    const submitBtn = mask.querySelector("[data-chen-submit]");
    if (submitBtn && typeof o.onSubmit === "function") {
      submitBtn.addEventListener("click", function () {
        try {
          const result = o.onSubmit(chen_close, submitBtn, mask);
          if (result && typeof result.catch === "function") {
            result.catch(function (err) {
              console.error("ChenAdmin: 弹窗提交异常", err);
              chen_toast("操作异常，请稍后重试", "error");
            });
          }
        } catch (err) {
          console.error("ChenAdmin: 弹窗提交异常", err);
          chen_toast("操作异常，请稍后重试", "error");
        }
      });
    }

    if (typeof o.onMount === "function") o.onMount(mask, chen_close);
    return { el: mask, body: body, close: chen_close };
  }

  function chen_setLoading(btn, loading, label) {
    if (!btn) return;
    if (loading) {
      if (!btn.dataset.chenLabel) btn.dataset.chenLabel = btn.textContent;
      btn.textContent = label || "处理中…";
      btn.disabled = true;
    } else {
      btn.textContent = btn.dataset.chenLabel || btn.textContent;
      btn.disabled = false;
      delete btn.dataset.chenLabel;
    }
  }

  /* ---------- 表单 ---------- */

  function chen_field(config) {
    const c = config || {};
    const fullClass = c.full ? " chen_admin_field_full" : "";
    const name = chen_esc(c.name);
    let control = "";
    if (c.type === "textarea") {
      control = '<textarea name="' + name + '" rows="' + (c.rows || 3) + '" placeholder="' +
        chen_esc(c.placeholder || "") + '">' + chen_esc(c.value == null ? "" : c.value) + "</textarea>";
    } else if (c.type === "select") {
      const options = c.options || [];
      let optionHtml = "";
      options.forEach(function (item) {
        const value = typeof item === "object" ? item.value : item;
        const label = typeof item === "object" ? item.label : item;
        optionHtml += '<option value="' + chen_esc(value) + '"' +
          (String(c.value == null ? "" : c.value) === String(value) ? " selected" : "") + ">" +
          chen_esc(label) + "</option>";
      });
      control = '<select name="' + name + '">' + optionHtml + "</select>";
    } else {
      const type = c.type || "text";
      control = '<input name="' + name + '" type="' + type + '" value="' +
        chen_esc(c.value == null ? "" : c.value) + '" placeholder="' + chen_esc(c.placeholder || "") + '"' +
        (c.min != null ? ' min="' + c.min + '"' : "") +
        (c.max != null ? ' max="' + c.max + '"' : "") +
        (c.step != null ? ' step="' + c.step + '"' : "") + ">";
    }
    return '<label class="chen_admin_field' + fullClass + '">' +
      '<span class="chen_admin_label">' + chen_esc(c.label || "") +
      (c.required ? '<i class="chen_admin_req">*</i>' : "") + "</span>" +
      control +
      (c.hint ? '<em class="chen_admin_hint">' + chen_esc(c.hint) + "</em>" : "") +
      "</label>";
  }

  function chen_formValues(form) {
    const out = {};
    if (!form) return out;
    const data = new FormData(form);
    data.forEach(function (value, key) {
      out[key] = typeof value === "string" ? value : value;
    });
    return out;
  }

  function chen_validate(form, rules) {
    if (!form) return false;
    form.querySelectorAll(".chen_admin_field.is-error").forEach(function (field) {
      field.classList.remove("is-error");
    });
    for (let i = 0; i < (rules || []).length; i += 1) {
      const rule = rules[i];
      const input = form.querySelector('[name="' + rule.name + '"]');
      if (!input) continue;
      const value = String(input.value == null ? "" : input.value).trim();
      let message = "";
      if (rule.required && !value) {
        message = "请填写「" + rule.label + "」";
      } else if (rule.type === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        message = "「" + rule.label + "」格式不正确";
      } else if (rule.min != null && value !== "" && Number(value) < rule.min) {
        message = "「" + rule.label + "」不能小于 " + rule.min;
      } else if (rule.max != null && value !== "" && Number(value) > rule.max) {
        message = "「" + rule.label + "」不能大于 " + rule.max;
      }
      if (message) {
        const field = input.closest(".chen_admin_field");
        if (field) field.classList.add("is-error");
        input.focus();
        chen_toast(message, "error");
        return false;
      }
    }
    return true;
  }

  window.ChenAdmin = {
    icon: chen_icon,
    esc: chen_esc,
    toast: chen_toast,
    toArray: chen_toArray,
    splitTags: chen_splitTags,
    splitLines: chen_splitLines,
    formatNumber: chen_formatNumber,
    formatSalary: chen_formatSalary,
    formatText: chen_formatText,
    tagsHtml: chen_tagsHtml,
    mountShell: chen_mountShell,
    initPage: chen_initPage,
    handleResult: chen_handleResult,
    emptyHtml: chen_emptyHtml,
    renderTable: chen_renderTable,
    renderPagination: chen_renderPagination,
    openModal: chen_openModal,
    setLoading: chen_setLoading,
    field: chen_field,
    formValues: chen_formValues,
    validate: chen_validate
  };
})();
