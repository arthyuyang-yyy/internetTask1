<script setup>
import { ref } from "vue";
import { useRoute, useRouter, RouterLink } from "vue-router";
import { login, register } from "../api/auth.js";

const route = useRoute();
const router = useRouter();
const mode = ref("login");
const studentId = ref("");
const password = ref("");
const confirmingPassword = ref("");
const busy = ref(false);
const error = ref("");

async function submit() {
  error.value = "";
  if (mode.value === "register" && password.value !== confirmingPassword.value) {
    error.value = "两次输入的密码不一致。";
    return;
  }
  busy.value = true;
  try {
    if (mode.value === "register") await register(studentId.value.trim(), password.value);
    else await login(studentId.value.trim(), password.value);
    const destination = typeof route.query.redirect === "string" ? route.query.redirect : "/";
    await router.replace(destination);
  } catch (cause) {
    error.value = cause.message || "操作未完成，请稍后重试。";
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <main class="auth-page">
    <RouterLink class="auth-brand" :to="{ name: 'home' }"><span>书</span>班级共享书架</RouterLink>
    <section class="auth-card">
      <p class="auth-eyebrow">CLASS LIBRARY</p>
      <h1>{{ mode === "login" ? "欢迎回来" : "创建学生账号" }}</h1>
      <p class="auth-intro">{{ mode === "login" ? "使用学号登录，继续你的阅读。" : "注册后即可借阅图书并查看个人记录。" }}</p>

      <div class="auth-tabs" role="tablist" aria-label="账号操作">
        <button :class="{ active: mode === 'login' }" type="button" @click="mode = 'login'; error = ''">登录</button>
        <button :class="{ active: mode === 'register' }" type="button" @click="mode = 'register'; error = ''">注册</button>
      </div>

      <form class="auth-form" @submit.prevent="submit">
        <label>学号<input v-model.trim="studentId" autocomplete="username" inputmode="text" required minlength="3" maxlength="32" placeholder="请输入学号"></label>
        <label>密码<input v-model="password" :autocomplete="mode === 'login' ? 'current-password' : 'new-password'" type="password" required minlength="8" maxlength="72" placeholder="至少 8 个字符"></label>
        <label v-if="mode === 'register'">确认密码<input v-model="confirmingPassword" autocomplete="new-password" type="password" required minlength="8" maxlength="72" placeholder="再输入一次密码"></label>
        <p v-if="error" class="auth-error" role="alert">{{ error }}</p>
        <button class="auth-submit" type="submit" :disabled="busy">{{ busy ? "请稍候…" : mode === "login" ? "登录" : "注册并登录" }}</button>
      </form>

      <p class="auth-note">忘记密码请联系管理员处理。注册学号仅用于本系统账号识别。</p>
      <RouterLink class="auth-back" :to="{ name: 'home' }">← 返回图书目录</RouterLink>
    </section>
  </main>
</template>

<style scoped>
.auth-page { min-height: 100vh; display: grid; place-items: center; padding: 30px 18px; background: #f4f2eb; color: #343a33; }
.auth-brand { position: absolute; top: 28px; left: max(24px, calc((100vw - 1120px) / 2)); display: flex; align-items: center; gap: 10px; font-size: 17px; font-weight: 700; }
.auth-brand span { display: grid; width: 32px; height: 32px; place-items: center; border-radius: 10px; color: #fffdf8; background: #536b57; font-family: serif; font-size: 20px; }
.auth-card { width: min(430px, 100%); padding: 38px; border: 1px solid #e8e5de; border-radius: 8px; background: #fffefa; box-shadow: 0 20px 60px rgb(48 59 50 / 8%); }
.auth-eyebrow { margin: 0 0 9px; color: #70836b; font-size: 12px; font-weight: 700; letter-spacing: .16em; }
h1 { margin: 0; color: #303b32; font-family: Georgia, "Noto Serif SC", "Songti SC", serif; font-size: 32px; font-weight: 500; }
.auth-intro { margin: 10px 0 25px; color: #77766f; font-size: 14px; line-height: 1.7; }
.auth-tabs { display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1px solid #e8e5de; }
.auth-tabs button { padding: 11px; border: 0; border-bottom: 2px solid transparent; color: #85847c; background: transparent; cursor: pointer; font: inherit; }
.auth-tabs button.active { border-color: #536b57; color: #303d32; font-weight: 650; }
.auth-form { display: grid; gap: 16px; margin-top: 21px; }
.auth-form label { display: grid; gap: 7px; color: #4d554b; font-size: 14px; }
.auth-form input { width: 100%; box-sizing: border-box; padding: 12px 13px; border: 1px solid #dcded5; border-radius: 4px; outline: none; color: #343a33; background: white; font: inherit; }
.auth-form input:focus { border-color: #71856c; box-shadow: 0 0 0 3px rgb(113 133 108 / 12%); }
.auth-submit { padding: 12px; border: 0; border-radius: 4px; color: white; background: #536b57; cursor: pointer; font: inherit; font-weight: 650; }
.auth-submit:disabled { opacity: .65; cursor: wait; }
.auth-error { margin: 0; color: #9c493e; font-size: 14px; }
.auth-note { margin: 20px 0 0; color: #8b897f; font-size: 12px; line-height: 1.7; }
.auth-back { display: inline-block; margin-top: 21px; color: #536b57; font-size: 14px; }
@media (max-width: 500px) { .auth-card { padding: 30px 23px; } .auth-brand { top: 18px; left: 18px; } }
</style>
