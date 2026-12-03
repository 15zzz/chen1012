/*
姓名：陈卓然 | 学号：24001011012 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：后台学生管理脚本。列表、搜索、分页、新增、编辑与删除学生。
*/

(function () {
  "use strict";

  const chen_studentState = { keyword: "", page: 1, size: 8, total: 0, list: [] };

  function chen_studentFormHtml(row) {
    const r = row || {};
    return '<form class="chen_admin_form" id="chen_student_form" novalidate>' +
      '<div class="chen_admin_form_grid">' +
        ChenAdmin.field({ name: "name", label: "姓名", value: r.name, placeholder: "如：陈卓然", required: true }) +
        ChenAdmin.field({ name: "student_no", label: "学号", value: r.student_no, placeholder: "如：24001011012", required: true }) +
        ChenAdmin.field({ name: "school", label: "学校", value: r.school, placeholder: "如：南京信息工程大学", required: true }) +
        ChenAdmin.field({ name: "major", label: "专业", value: r.major, placeholder: "如：软件工程", required: true }) +
        ChenAdmin.field({ name: "degree", label: "学历", type: "select", value: r.degree || "本科", options: ["专科", "本科", "硕士", "博士"] }) +
        ChenAdmin.field({ name: "graduation_year", label: "毕业年份", type: "number", value: r.graduation_year == null ? 2027 : r.graduation_year, min: 2020, max: 2035, step: 1 }) +
        ChenAdmin.field({ name: "phone", label: "手机号", value: r.phone, placeholder: "如：138****0012" }) +
        ChenAdmin.field({ name: "email", label: "邮箱", type: "email", value: r.email, placeholder: "如：chenzhuoran@example.com" }) +
        ChenAdmin.field({ name: "expect_city", label: "期望城市", value: r.expect_city, placeholder: "如：南京" }) +
        ChenAdmin.field({ name: "expect_job", label: "期望岗位", value: r.expect_job, placeholder: "如：前端开发" }) +
        ChenAdmin.field({ name: "skills", label: "技能特长", type: "textarea", rows: 3, value: r.skills, placeholder: "如：HTML/CSS/JavaScript、React、Git", full: true }) +
      "</div>" +
    "</form>";
  }

  function chen_studentOpenForm(row) {
    const isEdit = Boolean(row);
    ChenAdmin.openModal({
      title: isEdit ? "编辑学生" : "新增学生",
      width: 720,
      submitText: isEdit ? "保存修改" : "新增学生",
      body: chen_studentFormHtml(row),
      onSubmit: async function (close, submitBtn) {
        const form = document.getElementById("chen_student_form");
        const valid = ChenAdmin.validate(form, [
          { name: "name", label: "姓名", required: true },
          { name: "student_no", label: "学号", required: true },
          { name: "school", label: "学校", required: true },
          { name: "major", label: "专业", required: true },
          { name: "email", label: "邮箱", type: "email" },
          { name: "graduation_year", label: "毕业年份", min: 2020, max: 2035 }
        ]);
        if (!valid) return;
        const values = ChenAdmin.formValues(form);
        const payload = {
          name: values.name.trim(),
          student_no: values.student_no.trim(),
          school: values.school.trim(),
          major: values.major.trim(),
          degree: values.degree,
          graduation_year: Number(values.graduation_year) || 2027,
          phone: values.phone.trim(),
          email: values.email.trim(),
          expect_city: values.expect_city.trim(),
          expect_job: values.expect_job.trim(),
          skills: values.skills.trim()
        };
        ChenAdmin.setLoading(submitBtn, true, "保存中…");
        const res = await ChenApi.adminSave(ChenAuth.getToken(), "students", isEdit ? row.id : null, payload);
        ChenAdmin.setLoading(submitBtn, false);
        if (!ChenAdmin.handleResult(res, { success: isEdit ? "学生信息已更新" : "学生已新增" })) return;
        close();
        if (!isEdit) chen_studentState.page = 1;
        chen_studentLoad();
      }
    });
  }

  async function chen_studentDelete(row) {
    if (!window.confirm("确定删除学生「" + row.name + "」吗？关联的投递记录也会一并删除。")) return;
    const res = await ChenApi.adminDelete(ChenAuth.getToken(), "students", row.id);
    if (!ChenAdmin.handleResult(res, { success: "学生已删除" })) return;
    if (chen_studentState.list.length === 1 && chen_studentState.page > 1) chen_studentState.page -= 1;
    chen_studentLoad();
  }

  function chen_studentRenderTable() {
    const container = document.getElementById("chen_student_table");
    const pagination = document.getElementById("chen_student_pagination");
    ChenAdmin.renderTable(container, {
      rows: chen_studentState.list,
      columns: [
        {
          title: "ID",
          width: "60px",
          render: function (row) { return '<span class="chen_admin_id">#' + ChenAdmin.esc(row.id) + "</span>"; }
        },
        {
          title: "学生信息",
          width: "130px",
          render: function (row) {
            return '<div class="chen_admin_cell_main">' + ChenAdmin.formatText(row.name, "未命名学生") + "</div>" +
              '<div class="chen_admin_cell_sub">学号 ' + ChenAdmin.formatText(row.student_no) + "</div>";
          }
        },
        {
          title: "学校 / 专业",
          render: function (row) {
            return '<div class="chen_admin_cell_main" style="font-size:13px;">' + ChenAdmin.formatText(row.school) + "</div>" +
              '<div class="chen_admin_cell_sub">' + ChenAdmin.formatText(row.major) + "</div>";
          }
        },
        {
          title: "学历 / 毕业",
          width: "120px",
          render: function (row) {
            return '<span class="chen_admin_badge">' + ChenAdmin.formatText(row.degree) + "</span>" +
              '<div class="chen_admin_cell_sub">' + ChenAdmin.formatText(row.graduation_year) + " 届</div>";
          }
        },
        {
          title: "联系方式",
          width: "190px",
          render: function (row) {
            return '<div class="chen_admin_cell_main" style="font-size:13px;">' + ChenAdmin.formatText(row.phone) + "</div>" +
              '<div class="chen_admin_cell_sub">' + ChenAdmin.formatText(row.email) + "</div>";
          }
        },
        {
          title: "求职意向",
          width: "150px",
          render: function (row) {
            return '<div class="chen_admin_cell_main" style="font-size:13px;">' + ChenAdmin.formatText(row.expect_job) + "</div>" +
              '<div class="chen_admin_cell_sub">' + ChenAdmin.formatText(row.expect_city) + "</div>";
          }
        },
        {
          title: "技能特长",
          width: "220px",
          render: function (row) { return '<span class="chen_admin_cell_muted">' + ChenAdmin.formatText(row.skills) + "</span>"; }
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
      emptyTitle: "没有找到学生",
      emptySub: "换个关键词试试，或点击右上角新增学生"
    });

    if (container) {
      container.querySelectorAll("[data-chen-edit]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const id = Number(btn.getAttribute("data-chen-edit"));
          const row = chen_studentState.list.find(function (item) { return Number(item.id) === id; });
          if (row) chen_studentOpenForm(row);
        });
      });
      container.querySelectorAll("[data-chen-delete]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const id = Number(btn.getAttribute("data-chen-delete"));
          const row = chen_studentState.list.find(function (item) { return Number(item.id) === id; });
          if (row) chen_studentDelete(row);
        });
      });
    }

    ChenAdmin.renderPagination(pagination, {
      total: chen_studentState.total,
      page: chen_studentState.page,
      size: chen_studentState.size,
      onChange: function (page) {
        chen_studentState.page = page;
        chen_studentLoad();
      }
    });
  }

  async function chen_studentLoad() {
    const container = document.getElementById("chen_student_table");
    const pagination = document.getElementById("chen_student_pagination");
    if (container) container.innerHTML = '<div class="chen_admin_table_loading"><span class="chen_admin_spinner"></span>加载中…</div>';
    if (pagination) pagination.innerHTML = "";

    let res;
    try {
      res = await ChenApi.adminList(ChenAuth.getToken(), "students", chen_studentState.keyword, chen_studentState.page, chen_studentState.size);
    } catch (err) {
      console.error("学生列表加载异常", err);
      if (container) container.innerHTML = ChenAdmin.emptyHtml("加载失败", "请稍后重试");
      ChenAdmin.toast("学生列表加载失败", "error");
      return;
    }
    if (!ChenAdmin.handleResult(res)) {
      if (container) container.innerHTML = ChenAdmin.emptyHtml("加载失败", "请检查登录状态后重试");
      return;
    }

    const data = res.data || { total: 0, list: [], page: chen_studentState.page, size: chen_studentState.size };
    chen_studentState.total = Number(data.total) || 0;
    chen_studentState.list = Array.isArray(data.list) ? data.list : [];
    chen_studentState.page = Number(data.page) || chen_studentState.page;
    chen_studentState.size = Number(data.size) || chen_studentState.size;

    if (!chen_studentState.list.length && chen_studentState.total > 0 && chen_studentState.page > 1) {
      chen_studentState.page -= 1;
      chen_studentLoad();
      return;
    }
    chen_studentRenderTable();
  }

  function chen_studentSearch() {
    const input = document.getElementById("chen_student_keyword");
    chen_studentState.keyword = input ? input.value.trim() : "";
    chen_studentState.page = 1;
    chen_studentLoad();
  }

  async function chen_studentInit() {
    const page = await ChenAdmin.initPage({ active: "students", title: "学生管理" });
    if (!page) return;

    const addBtn = document.getElementById("chen_student_add");
    if (addBtn) addBtn.addEventListener("click", function () { chen_studentOpenForm(null); });

    const searchBtn = document.getElementById("chen_student_search");
    if (searchBtn) searchBtn.addEventListener("click", chen_studentSearch);

    const resetBtn = document.getElementById("chen_student_reset");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        const input = document.getElementById("chen_student_keyword");
        if (input) input.value = "";
        chen_studentState.keyword = "";
        chen_studentState.page = 1;
        chen_studentLoad();
      });
    }

    const keywordInput = document.getElementById("chen_student_keyword");
    if (keywordInput) {
      keywordInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
          event.preventDefault();
          chen_studentSearch();
        }
      });
    }

    chen_studentLoad();
  }

  chen_studentInit();
})();
