/*
姓名：陈卓然 | 学号：24001011012 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：后台职位管理脚本。列表、搜索、分页、增删改与 AI 岗位描述生成。
*/

(function () {
  "use strict";

  const chen_jobState = { keyword: "", page: 1, size: 8, total: 0, list: [] };

  function chen_jobToday() {
    const date = new Date();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return date.getFullYear() + "-" + month + "-" + day;
  }

  function chen_jobAiList(value) {
    if (Array.isArray(value)) {
      return value.map(function (item) { return String(item).trim(); }).filter(Boolean);
    }
    if (typeof value === "string") {
      return value.split(/\r?\n|[,，、]/).map(function (item) { return item.trim(); }).filter(Boolean);
    }
    return [];
  }

  function chen_jobParseAi(content) {
    if (!content) return null;
    let source = content;
    if (typeof source === "string") {
      let text = source.trim();
      text = text.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "").trim();
      const start = text.indexOf("{");
      const end = text.lastIndexOf("}");
      if (start >= 0 && end > start) text = text.slice(start, end + 1);
      try {
        source = JSON.parse(text);
      } catch (err) {
        console.error("AI 返回内容 JSON 解析失败", err, text);
        return null;
      }
    }
    if (typeof source !== "object" || source === null) return null;
    return {
      desc: String(source.desc || source.description || ""),
      duty: chen_jobAiList(source.duty || source.duties),
      require: chen_jobAiList(source.require || source.requires || source.requirement),
      tags: chen_jobAiList(source.tags)
    };
  }

  function chen_jobFormHtml(row) {
    const r = row || {};
    const tags = ChenAdmin.toArray(r.tags).join(", ");
    const duty = ChenAdmin.toArray(r.duty).join("\n");
    const require = ChenAdmin.toArray(r.require).join("\n");
    return '<form class="chen_admin_form" id="chen_job_form" novalidate>' +
      '<div class="chen_admin_form_grid">' +
        ChenAdmin.field({ name: "title", label: "职位名称", value: r.title, placeholder: "如：前端开发实习生", required: true }) +
        ChenAdmin.field({ name: "company_name", label: "公司名称", value: r.company_name, placeholder: "如：字节跳动", required: true }) +
        ChenAdmin.field({ name: "category", label: "职位分类", value: r.category, placeholder: "如：前端开发", required: true }) +
        ChenAdmin.field({ name: "job_type", label: "招聘类型", type: "select", value: r.job_type || "实习", options: ["实习", "校招", "全职"] }) +
        ChenAdmin.field({ name: "city", label: "城市", value: r.city, placeholder: "如：北京", required: true }) +
        ChenAdmin.field({ name: "district", label: "区域", value: r.district, placeholder: "如：海淀区" }) +
        ChenAdmin.field({ name: "salary_min", label: "薪资下限", type: "number", value: r.salary_min, min: 0, step: 1, required: true, hint: "只填数字，不含单位" }) +
        ChenAdmin.field({ name: "salary_max", label: "薪资上限", type: "number", value: r.salary_max, min: 0, step: 1, required: true }) +
        ChenAdmin.field({ name: "salary_unit", label: "薪资单位", type: "select", value: r.salary_unit || "元/天", options: ["元/天", "元/月", "元/时"] }) +
        ChenAdmin.field({ name: "degree", label: "学历要求", type: "select", value: r.degree || "本科及以上", options: ["不限", "大专及以上", "本科及以上", "硕士及以上", "博士及以上"] }) +
        ChenAdmin.field({ name: "duration", label: "实习周期", value: r.duration, placeholder: "如：3个月以上" }) +
        ChenAdmin.field({ name: "days_per_week", label: "每周到岗天数", type: "number", value: r.days_per_week, min: 1, max: 7, step: 1 }) +
        ChenAdmin.field({ name: "publish_time", label: "发布时间", type: "date", value: r.publish_time || chen_jobToday() }) +
        ChenAdmin.field({ name: "view_count", label: "浏览量", type: "number", value: r.view_count == null ? 0 : r.view_count, min: 0, step: 1 }) +
        ChenAdmin.field({ name: "tags", label: "技能标签", value: tags, placeholder: "用英文逗号分隔，如：React, 可转正", full: true, hint: "英文逗号分隔，保存为数组" }) +
        ChenAdmin.field({ name: "duty", label: "工作职责", type: "textarea", rows: 4, value: duty, placeholder: "每行一条职责", full: true, hint: "按行拆分，每行一条" }) +
        ChenAdmin.field({ name: "require", label: "任职要求", type: "textarea", rows: 4, value: require, placeholder: "每行一条要求", full: true, hint: "按行拆分，每行一条" }) +
      "</div>" +
      '<div class="chen_admin_ai_box">' +
        '<div class="chen_admin_ai_head">' +
          '<div class="chen_admin_ai_tip">' + ChenAdmin.icon("spark") + "<span>根据职位名称与已有内容，AI 可补全岗位描述与技能标签</span></div>" +
          '<button type="button" class="chen_admin_btn chen_admin_btn_ghost chen_admin_btn_sm" id="chen_job_ai">AI 生成岗位描述与技能标签</button>' +
        "</div>" +
        '<div class="chen_admin_ai_preview" id="chen_job_ai_preview">' +
          '<div class="chen_admin_ai_preview_label">岗位亮点（不写库，仅预览）</div>' +
          '<div class="chen_admin_ai_preview_text" id="chen_job_ai_desc"></div>' +
        "</div>" +
      "</div>" +
    "</form>";
  }

  function chen_jobBindAi(modal) {
    const aiBtn = modal.el.querySelector("#chen_job_ai");
    if (!aiBtn) return;
    aiBtn.addEventListener("click", async function () {
      const form = document.getElementById("chen_job_form");
      if (!form) return;
      const title = form.elements.title.value.trim();
      if (!title) {
        ChenAdmin.toast("请先填写职位名称", "error");
        form.elements.title.focus();
        return;
      }
      const payload = {
        mode: "jd",
        title: title,
        duty: ChenAdmin.splitLines(form.elements.duty.value),
        require: ChenAdmin.splitLines(form.elements.require.value),
        category: form.elements.category.value.trim()
      };
      ChenAdmin.setLoading(aiBtn, true, "AI 生成中…");
      let res;
      try {
        res = await ChenApi.llm(payload);
      } catch (err) {
        console.error("AI 生成异常", err);
        ChenAdmin.setLoading(aiBtn, false);
        ChenAdmin.toast("AI 生成异常，请稍后重试", "error");
        return;
      }
      ChenAdmin.setLoading(aiBtn, false);
      if (!res || res.code !== 0) {
        console.error("AI 生成失败", res);
        ChenAdmin.toast((res && res.message) || "AI 生成失败", "error");
        return;
      }
      const parsed = chen_jobParseAi(res.data && res.data.content);
      if (!parsed) {
        ChenAdmin.toast("AI 返回内容解析失败", "error");
        return;
      }
      if (parsed.duty.length) form.elements.duty.value = parsed.duty.join("\n");
      if (parsed.require.length) form.elements.require.value = parsed.require.join("\n");
      if (parsed.tags.length) form.elements.tags.value = parsed.tags.join(", ");
      if (parsed.desc) {
        const preview = modal.el.querySelector("#chen_job_ai_preview");
        const descEl = modal.el.querySelector("#chen_job_ai_desc");
        if (preview) preview.classList.add("is-visible");
        if (descEl) descEl.textContent = parsed.desc;
      }
      ChenAdmin.toast("AI 内容已填入表单", "success");
    });
  }

  function chen_jobOpenForm(row) {
    const isEdit = Boolean(row);
    const modal = ChenAdmin.openModal({
      title: isEdit ? "编辑职位" : "新增职位",
      width: 780,
      submitText: isEdit ? "保存修改" : "新增职位",
      body: chen_jobFormHtml(row),
      onSubmit: async function (close, submitBtn) {
        const form = document.getElementById("chen_job_form");
        const valid = ChenAdmin.validate(form, [
          { name: "title", label: "职位名称", required: true },
          { name: "company_name", label: "公司名称", required: true },
          { name: "category", label: "职位分类", required: true },
          { name: "city", label: "城市", required: true },
          { name: "salary_min", label: "薪资下限", required: true, min: 0 },
          { name: "salary_max", label: "薪资上限", required: true, min: 0 }
        ]);
        if (!valid) return;
        const values = ChenAdmin.formValues(form);
        if (Number(values.salary_max) < Number(values.salary_min)) {
          ChenAdmin.toast("薪资上限不能小于薪资下限", "error");
          return;
        }
        const payload = {
          title: values.title.trim(),
          company_name: values.company_name.trim(),
          city: values.city.trim(),
          district: values.district.trim(),
          salary_min: Number(values.salary_min) || 0,
          salary_max: Number(values.salary_max) || 0,
          salary_unit: values.salary_unit,
          job_type: values.job_type,
          category: values.category.trim(),
          duration: values.duration.trim(),
          days_per_week: Number(values.days_per_week) || 0,
          degree: values.degree,
          tags: ChenAdmin.splitTags(values.tags),
          publish_time: values.publish_time || chen_jobToday(),
          view_count: Number(values.view_count) || 0,
          duty: ChenAdmin.splitLines(values.duty),
          require: ChenAdmin.splitLines(values.require)
        };
        if (row && row.company_id != null) payload.company_id = row.company_id;
        ChenAdmin.setLoading(submitBtn, true, "保存中…");
        const res = await ChenApi.adminSave(ChenAuth.getToken(), "jobs", isEdit ? row.id : null, payload);
        ChenAdmin.setLoading(submitBtn, false);
        if (!ChenAdmin.handleResult(res, { success: isEdit ? "职位已更新" : "职位已新增" })) return;
        close();
        if (!isEdit) chen_jobState.page = 1;
        chen_jobLoad();
      }
    });
    chen_jobBindAi(modal);
  }

  async function chen_jobDelete(row) {
    if (!window.confirm("确定删除职位「" + row.title + "」吗？关联的投递记录也会一并删除。")) return;
    const res = await ChenApi.adminDelete(ChenAuth.getToken(), "jobs", row.id);
    if (!ChenAdmin.handleResult(res, { success: "职位已删除" })) return;
    if (chen_jobState.list.length === 1 && chen_jobState.page > 1) chen_jobState.page -= 1;
    chen_jobLoad();
  }

  function chen_jobRenderTable() {
    const container = document.getElementById("chen_job_table");
    const pagination = document.getElementById("chen_job_pagination");
    ChenAdmin.renderTable(container, {
      rows: chen_jobState.list,
      columns: [
        {
          title: "ID",
          width: "60px",
          render: function (row) { return '<span class="chen_admin_id">#' + ChenAdmin.esc(row.id) + "</span>"; }
        },
        {
          title: "职位信息",
          render: function (row) {
            return '<div class="chen_admin_cell_main">' + ChenAdmin.formatText(row.title, "未命名职位") + "</div>" +
              '<div class="chen_admin_cell_sub">' + ChenAdmin.formatText(row.company_name) + " · " + ChenAdmin.formatText(row.category) + "</div>";
          }
        },
        {
          title: "城市",
          width: "120px",
          render: function (row) {
            return ChenAdmin.formatText(row.city) + (row.district ? '<div class="chen_admin_cell_sub">' + ChenAdmin.esc(row.district) + "</div>" : "");
          }
        },
        {
          title: "薪资",
          width: "128px",
          render: function (row) { return '<span class="chen_admin_salary">' + ChenAdmin.esc(ChenAdmin.formatSalary(row)) + "</span>"; }
        },
        {
          title: "类型 / 学历",
          width: "132px",
          render: function (row) {
            return '<span class="chen_admin_badge">' + ChenAdmin.formatText(row.job_type, "实习") + "</span>" +
              '<div class="chen_admin_cell_sub">' + ChenAdmin.formatText(row.degree) + "</div>";
          }
        },
        {
          title: "技能标签",
          width: "200px",
          render: function (row) { return ChenAdmin.tagsHtml(row.tags, 2); }
        },
        {
          title: "发布时间",
          width: "108px",
          render: function (row) { return ChenAdmin.formatText(row.publish_time); }
        },
        {
          title: "操作",
          width: "120px",
          render: function (row) {
            return '<div class="chen_admin_table_actions">' +
              '<button type="button" class="chen_admin_link_btn" data-chen-edit="' + ChenAdmin.esc(row.id) + '">编辑</button>' +
              '<button type="button" class="chen_admin_link_btn is-danger" data-chen-delete="' + ChenAdmin.esc(row.id) + '">删除</button>' +
            "</div>";
          }
        }
      ],
      emptyTitle: "没有找到职位",
      emptySub: "换个关键词试试，或点击右上角新增职位"
    });

    if (container) {
      container.querySelectorAll("[data-chen-edit]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const id = Number(btn.getAttribute("data-chen-edit"));
          const row = chen_jobState.list.find(function (item) { return Number(item.id) === id; });
          if (row) chen_jobOpenForm(row);
        });
      });
      container.querySelectorAll("[data-chen-delete]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const id = Number(btn.getAttribute("data-chen-delete"));
          const row = chen_jobState.list.find(function (item) { return Number(item.id) === id; });
          if (row) chen_jobDelete(row);
        });
      });
    }

    ChenAdmin.renderPagination(pagination, {
      total: chen_jobState.total,
      page: chen_jobState.page,
      size: chen_jobState.size,
      onChange: function (page) {
        chen_jobState.page = page;
        chen_jobLoad();
      }
    });
  }

  async function chen_jobLoad() {
    const container = document.getElementById("chen_job_table");
    const pagination = document.getElementById("chen_job_pagination");
    if (container) container.innerHTML = '<div class="chen_admin_table_loading"><span class="chen_admin_spinner"></span>加载中…</div>';
    if (pagination) pagination.innerHTML = "";

    let res;
    try {
      res = await ChenApi.adminList(ChenAuth.getToken(), "jobs", chen_jobState.keyword, chen_jobState.page, chen_jobState.size);
    } catch (err) {
      console.error("职位列表加载异常", err);
      if (container) container.innerHTML = ChenAdmin.emptyHtml("加载失败", "请稍后重试");
      ChenAdmin.toast("职位列表加载失败", "error");
      return;
    }
    if (!ChenAdmin.handleResult(res)) {
      if (container) container.innerHTML = ChenAdmin.emptyHtml("加载失败", "请检查登录状态后重试");
      return;
    }

    const data = res.data || { total: 0, list: [], page: chen_jobState.page, size: chen_jobState.size };
    chen_jobState.total = Number(data.total) || 0;
    chen_jobState.list = Array.isArray(data.list) ? data.list : [];
    chen_jobState.page = Number(data.page) || chen_jobState.page;
    chen_jobState.size = Number(data.size) || chen_jobState.size;

    if (!chen_jobState.list.length && chen_jobState.total > 0 && chen_jobState.page > 1) {
      chen_jobState.page -= 1;
      chen_jobLoad();
      return;
    }
    chen_jobRenderTable();
  }

  function chen_jobSearch() {
    const input = document.getElementById("chen_job_keyword");
    chen_jobState.keyword = input ? input.value.trim() : "";
    chen_jobState.page = 1;
    chen_jobLoad();
  }

  async function chen_jobInit() {
    const page = await ChenAdmin.initPage({ active: "jobs", title: "职位管理" });
    if (!page) return;

    const addBtn = document.getElementById("chen_job_add");
    if (addBtn) addBtn.addEventListener("click", function () { chen_jobOpenForm(null); });

    const searchBtn = document.getElementById("chen_job_search");
    if (searchBtn) searchBtn.addEventListener("click", chen_jobSearch);

    const resetBtn = document.getElementById("chen_job_reset");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        const input = document.getElementById("chen_job_keyword");
        if (input) input.value = "";
        chen_jobState.keyword = "";
        chen_jobState.page = 1;
        chen_jobLoad();
      });
    }

    const keywordInput = document.getElementById("chen_job_keyword");
    if (keywordInput) {
      keywordInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
          event.preventDefault();
          chen_jobSearch();
        }
      });
    }

    chen_jobLoad();
  }

  chen_jobInit();
})();
