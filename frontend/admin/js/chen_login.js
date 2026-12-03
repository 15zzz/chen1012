/*
姓名：陈卓然 | 学号：24001011012 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：后台登录 / 注册页脚本。登录成功且角色为 admin 时进入仪表盘；
      注册接口创建的账号默认为学生角色，无后台权限时会给出明确提示。
*/

(function () {
  "use strict";

  function chen_showError(id, message) {
    const box = document.getElementById(id);
    if (!box) return;
    box.textContent = message || "";
    box.classList.toggle("is-visible", Boolean(message));
  }

  function chen_switchTab(name) {
    document.querySelectorAll("[data-chen-tab]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-chen-tab") === name);
    });
    const loginForm = document.getElementById("chen_admin_login_form");
    const registerForm = document.getElementById("chen_admin_register_form");
    if (loginForm) loginForm.classList.toggle("is-hidden", name !== "login");
    if (registerForm) registerForm.classList.toggle("is-hidden", name !== "register");
    chen_showError("chen_admin_login_error", "");
    chen_showError("chen_admin_register_error", "");
  }

  async function chen_doLogin(event) {
    event.preventDefault();
    const emailEl = document.getElementById("chen_admin_login_email");
    const passwordEl = document.getElementById("chen_admin_login_password");
    const submitBtn = document.getElementById("chen_admin_login_submit");
    const email = emailEl ? emailEl.value.trim() : "";
    const password = passwordEl ? passwordEl.value : "";

    chen_showError("chen_admin_login_error", "");
    if (!email) {
      chen_showError("chen_admin_login_error", "请输入管理员邮箱");
      emailEl.focus();
      return;
    }
    if (!password) {
      chen_showError("chen_admin_login_error", "请输入密码");
      passwordEl.focus();
      return;
    }

    ChenAdmin.setLoading(submitBtn, true, "登录中…");
    let res;
    try {
      res = await ChenAuth.login(email, password);
    } catch (err) {
      console.error("后台登录异常", err);
      ChenAdmin.setLoading(submitBtn, false);
      chen_showError("chen_admin_login_error", "登录异常，请稍后重试");
      ChenAdmin.toast("登录异常，请稍后重试", "error");
      return;
    }
    ChenAdmin.setLoading(submitBtn, false);

    if (!res || res.code !== 0) {
      console.error("后台登录失败", res);
      chen_showError("chen_admin_login_error", (res && res.message) || "登录失败，请检查邮箱和密码");
      ChenAdmin.toast((res && res.message) || "登录失败", "error");
      return;
    }

    const user = res.data && res.data.user;
    if (!user || user.role !== "admin") {
      console.warn("该账号无后台权限", user);
      ChenAuth.clear();
      chen_showError("chen_admin_login_error", "该账号没有后台管理权限，请使用演示管理员账号登录");
      ChenAdmin.toast("该账号无后台管理权限", "error");
      return;
    }

    ChenAdmin.toast("登录成功，正在进入后台…", "success");
    setTimeout(function () {
      location.href = "index.html";
    }, 260);
  }

  async function chen_doRegister(event) {
    event.preventDefault();
    const submitBtn = document.getElementById("chen_admin_register_submit");
    const name = document.getElementById("chen_admin_reg_name").value.trim();
    const studentNo = document.getElementById("chen_admin_reg_student_no").value.trim();
    const email = document.getElementById("chen_admin_reg_email").value.trim();
    const password = document.getElementById("chen_admin_reg_password").value;
    const school = document.getElementById("chen_admin_reg_school").value.trim();
    const major = document.getElementById("chen_admin_reg_major").value.trim();
    const degree = document.getElementById("chen_admin_reg_degree").value;
    const graduationYear = Number(document.getElementById("chen_admin_reg_year").value) || 2027;

    chen_showError("chen_admin_register_error", "");
    if (!name) {
      chen_showError("chen_admin_register_error", "请输入姓名");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      chen_showError("chen_admin_register_error", "请输入正确的邮箱地址");
      return;
    }
    if (password.length < 6) {
      chen_showError("chen_admin_register_error", "密码至少 6 位");
      return;
    }

    ChenAdmin.setLoading(submitBtn, true, "注册中…");
    let res;
    try {
      res = await ChenAuth.registerAdmin({
        name: name,
        email: email,
        password: password,
        school: school
      });
    } catch (err) {
      console.error("后台注册异常", err);
      ChenAdmin.setLoading(submitBtn, false);
      chen_showError("chen_admin_register_error", "注册异常，请稍后重试");
      ChenAdmin.toast("注册异常，请稍后重试", "error");
      return;
    }
    ChenAdmin.setLoading(submitBtn, false);

    if (!res || res.code !== 0) {
      console.error("后台注册失败", res);
      chen_showError("chen_admin_register_error", (res && res.message) || "注册失败，请稍后重试");
      ChenAdmin.toast((res && res.message) || "注册失败", "error");
      return;
    }

    const role = res.data && res.data.user && res.data.user.role;
    ChenAdmin.toast("注册成功", "success");
    if (role === "admin") {
      setTimeout(function () {
        location.href = "index.html";
      }, 260);
      return;
    }

    /* 注册接口默认创建学生账号，无后台权限，引导回登录页 */
    ChenAuth.clear();
    chen_switchTab("login");
    document.getElementById("chen_admin_login_email").value = email;
    chen_showError("chen_admin_login_error", "注册成功，但学生账号无后台权限，请使用演示管理员账号登录");
  }

  function chen_initLogin() {
    const user = ChenAuth.getUser();
    if (ChenAuth.getToken() && user && user.role === "admin") {
      location.replace("index.html");
      return;
    }

    document.querySelectorAll("[data-chen-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        chen_switchTab(btn.getAttribute("data-chen-tab"));
      });
    });
    document.querySelectorAll("[data-chen-goto]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        chen_switchTab(btn.getAttribute("data-chen-goto"));
      });
    });

    const demoBtn = document.getElementById("chen_admin_fill_demo");
    if (demoBtn) {
      demoBtn.addEventListener("click", function () {
        chen_switchTab("login");
        document.getElementById("chen_admin_login_email").value = "admin@chen.com";
        document.getElementById("chen_admin_login_password").value = "Admin123456";
        document.getElementById("chen_admin_login_email").focus();
      });
    }

    const loginForm = document.getElementById("chen_admin_login_form");
    if (loginForm) loginForm.addEventListener("submit", chen_doLogin);
    const registerForm = document.getElementById("chen_admin_register_form");
    if (registerForm) registerForm.addEventListener("submit", chen_doRegister);
  }

  chen_initLogin();
})();
