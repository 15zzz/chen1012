/*
姓名：陈卓然 | 学号：24001011012 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：登录态管理。token 与用户信息保存在 localStorage，刷新后自动恢复并校验有效期。
*/

(function () {
  "use strict";

  const CHEN_TOKEN_KEY = "chen_token";
  const CHEN_USER_KEY = "chen_user";
  const CHEN_EXPIRE_KEY = "chen_expire_time";

  function chen_getToken() {
    return localStorage.getItem(CHEN_TOKEN_KEY) || "";
  }

  function chen_getUser() {
    try {
      const raw = localStorage.getItem(CHEN_USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      console.error("ChenAuth: 本地用户信息解析失败", err);
      return null;
    }
  }

  function chen_getExpire() {
    return localStorage.getItem(CHEN_EXPIRE_KEY) || "";
  }

  function chen_saveSession(data) {
    if (!data || !data.token) return;
    localStorage.setItem(CHEN_TOKEN_KEY, data.token);
    localStorage.setItem(CHEN_USER_KEY, JSON.stringify(data.user || {}));
    localStorage.setItem(CHEN_EXPIRE_KEY, data.expire_time || "");
    console.log("ChenAuth: 登录态已保存", data.user);
  }

  function chen_clear() {
    localStorage.removeItem(CHEN_TOKEN_KEY);
    localStorage.removeItem(CHEN_USER_KEY);
    localStorage.removeItem(CHEN_EXPIRE_KEY);
    console.log("ChenAuth: 登录态已清除");
  }

  function chen_isExpired() {
    const expire = chen_getExpire();
    if (!expire) return false;
    return new Date(expire).getTime() < Date.now();
  }

  async function chen_login(email, password) {
    const res = await window.ChenApi.login(email, password);
    if (res.code === 0) chen_saveSession(res.data);
    return res;
  }

  async function chen_register(payload) {
    const res = await window.ChenApi.register(payload);
    if (res.code === 0) chen_saveSession(res.data);
    return res;
  }

  async function chen_registerAdmin(payload) {
    const res = await window.ChenApi.registerAdmin(payload);
    if (res.code === 0) chen_saveSession(res.data);
    return res;
  }

  async function chen_restore() {
    const token = chen_getToken();
    if (!token) return null;
    if (chen_isExpired()) {
      chen_clear();
      return null;
    }
    const res = await window.ChenApi.session(token);
    if (res.code !== 0) {
      chen_clear();
      return null;
    }
    localStorage.setItem(CHEN_USER_KEY, JSON.stringify(res.data.user || {}));
    return res.data.user;
  }

  async function chen_requireAdmin() {
    const user = chen_getUser();
    if (!chen_getToken() || !user || user.role !== "admin") {
      console.warn("ChenAuth: 未登录后台或无权限，跳转登录页");
      location.replace("login.html");
      return null;
    }
    return user;
  }

  async function chen_logout() {
    const token = chen_getToken();
    if (token) await window.ChenApi.logout(token);
    chen_clear();
  }

  window.ChenAuth = {
    getToken: chen_getToken,
    getUser: chen_getUser,
    saveSession: chen_saveSession,
    clear: chen_clear,
    isExpired: chen_isExpired,
    login: chen_login,
    register: chen_register,
    registerAdmin: chen_registerAdmin,
    restore: chen_restore,
    requireAdmin: chen_requireAdmin,
    logout: chen_logout
  };
})();
