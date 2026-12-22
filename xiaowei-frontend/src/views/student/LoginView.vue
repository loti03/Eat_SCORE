<template>
  <StudentLayout>
    <div class="auth-wrap">
      <div class="auth-card card">
        <div class="brand">
          <div class="logo">校<span class="dot">·</span>味</div>
          <p>哪个窗口好吃、几点去不用排队，一目了然</p>
        </div>

        <div class="tabs">
          <button :class="{ active: mode === 'login' }" @click="mode = 'login'">登录</button>
          <button :class="{ active: mode === 'register' }" @click="mode = 'register'">注册</button>
        </div>

        <form @submit.prevent="onSubmit">
          <div class="field">
            <label>账号</label>
            <input v-model="form.username" class="gentle-input" placeholder="请输入账号" autocomplete="username">
          </div>
          <div class="field">
            <label>密码</label>
            <input v-model="form.password" type="password" class="gentle-input" placeholder="请输入密码" autocomplete="current-password">
          </div>
          <template v-if="mode === 'register'">
            <div class="field">
              <label>昵称</label>
              <input v-model="form.nickname" class="gentle-input" placeholder="同学们怎么称呼你">
            </div>
            <div class="field">
              <label>联系方式（选填）</label>
              <input v-model="form.phone" class="gentle-input" placeholder="手机号">
            </div>
            <p class="hint">注册后默认为普通学生，管理员账号由平台统一分配。</p>
          </template>
          <button type="submit" class="btn-soft block" :disabled="submitting">{{ submitting ? '请稍候…' : (mode === 'login' ? '登录' : '注册并登录') }}</button>
        </form>

        <!-- 演示账号快捷填入：方便答辩演示三角色权限差异 -->
        <div class="demo-accounts">
          <div class="demo-title">演示账号（密码均为 123456）</div>
          <div class="demo-list">
            <button @click="fill('stu001')">学生 · stu001</button>
            <button @click="fill('stall01')">档口管理员 · stall01</button>
            <button @click="fill('admin001')">超级管理员 · admin001</button>
          </div>
        </div>
      </div>
    </div>
  </StudentLayout>
</template>

<script setup>
/**
 * P5 登录 / 注册：
 * - 注册角色固定普通学生，界面不出现管理员选项（任务书底线）
 * - 登录后按 redirect 回到原页面；管理角色可在顶部进入管理后台
 * - 提供演示账号快捷填入，便于答辩演示三角色权限
 */
import { ref, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import StudentLayout from '../../components/StudentLayout.vue'
import { useUserStore } from '../../store/user'
import { showToast } from '../../utils/toast'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const mode = ref(route.path === '/register' ? 'register' : 'login')
const submitting = ref(false)
const form = reactive({ username: '', password: '', nickname: '', phone: '' })

watch(() => route.path, p => { mode.value = p === '/register' ? 'register' : 'login' })

function fill(username) {
  mode.value = 'login'
  form.username = username
  form.password = '123456'
}

async function onSubmit() {
  if (!form.username.trim() || !form.password) return showToast('请填写账号和密码')
  submitting.value = true
  try {
    if (mode.value === 'login') {
      await userStore.login({ username: form.username.trim(), password: form.password })
      showToast('登录成功')
    } else {
      await userStore.register({
        username: form.username.trim(),
        password: form.password,
        nickname: form.nickname.trim() || form.username.trim(),
        phone: form.phone.trim()
      })
      showToast('注册成功，欢迎加入校味')
    }
    const redirect = route.query.redirect
    router.push(typeof redirect === 'string' && redirect.startsWith('/') ? redirect : '/')
  } catch (e) { showToast(e.message) } finally { submitting.value = false }
}
</script>

<style scoped>
.auth-wrap { min-height: calc(100vh - 72px); display: flex; align-items: center; justify-content: center; padding: 48px 20px 72px; }
.auth-card { width: 100%; max-width: 440px; padding: 40px; }
.brand { text-align: center; margin-bottom: 32px; }
.brand .logo { font-size: 30px; font-weight: 500; }
.brand .dot { color: var(--color-blush); }
.brand p { font-size: 13px; color: var(--color-ink-70); margin-top: 8px; }
.tabs { display: flex; gap: 8px; background: var(--color-canvas); padding: 5px; border-radius: 16px; margin-bottom: 28px; }
.tabs button { flex: 1; height: 38px; border: none; background: transparent; border-radius: 12px; font-size: 14px; color: var(--color-ink-70); }
.tabs button.active { background: var(--color-card); color: var(--color-ink); font-weight: 500; box-shadow: var(--shadow-card); }
.field { margin-bottom: 18px; }
.field label { display: block; font-size: 13px; color: var(--color-ink-70); margin-bottom: 8px; }
.hint { font-size: 12px; color: var(--color-ink-35); margin: -4px 0 20px; }
.auth-card form .btn-soft { margin-top: 8px; }
.demo-accounts { margin-top: 28px; padding-top: 20px; border-top: 1px solid var(--color-border); }
.demo-title { font-size: 12px; color: var(--color-ink-35); margin-bottom: 10px; }
.demo-list { display: flex; flex-wrap: wrap; gap: 8px; }
.demo-list button { font-size: 12px; padding: 6px 12px; border-radius: 999px; border: none; background: rgba(232,212,184,0.18); color: var(--color-ink); }
.demo-list button:hover { background: rgba(212,165,165,0.22); }
@media (max-width: 767px) {
  .auth-wrap { min-height: calc(100vh - 56px - 64px); padding: 28px 16px 40px; align-items: flex-start; }
  .auth-card { padding: 28px 22px; }
}
</style>
