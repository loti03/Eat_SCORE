<template>
  <div class="admin-shell">
    <!-- 左侧固定侧边栏：白底 + 1px 右边框，不做深色 -->
    <aside class="sidebar">
      <router-link to="/admin/overview" class="logo">校味<span class="dot">·</span>管理后台<small>XiaoWei Admin</small></router-link>
      <nav class="nav-list">
        <router-link to="/admin/overview" class="nav-item" :class="{ active: route.path === '/admin/overview' }">
          <svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
          数据概览
        </router-link>
        <router-link to="/admin/stalls" class="nav-item" :class="{ active: route.path === '/admin/stalls' }">
          <svg viewBox="0 0 24 24"><path d="M3 9l9-6 9 6v11H3z"/><path d="M9 20v-6h6v6"/></svg>
          档口维护
        </router-link>
        <router-link to="/admin/dishes" class="nav-item" :class="{ active: route.path === '/admin/dishes' }">
          <svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10"/></svg>
          菜品维护
        </router-link>
        <router-link v-if="userStore.isSuperAdmin" to="/admin/admins" class="nav-item" :class="{ active: route.path === '/admin/admins' }">
          <svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0M17 11l4 4m0-4l-4 4"/></svg>
          指定管理员
        </router-link>
      </nav>
      <div class="sidebar-foot">
        <router-link to="/" class="back-link">← 返回学生端</router-link>
      </div>
    </aside>

    <!-- 右侧内容区 -->
    <div class="admin-main">
      <div class="admin-top">
        <span class="crumb">首页 / {{ route.meta.title }}</span>
        <div class="top-right">
          <span class="role">● {{ userStore.roleLabel }}</span>
          <span class="nick">{{ userStore.user?.nickname }}</span>
          <button class="btn-ghost logout" @click="onLogout">退出</button>
        </div>
      </div>
      <slot />
    </div>
  </div>
</template>

<script setup>
/**
 * 管理端全局框架：
 * - 桌面左侧栏 228px，四项导航；「指定管理员」仅超级管理员可见（普通档口管理员看不到）
 * - 顶部面包屑 + 角色标识 + 退出登录
 * - 移动端侧边栏转为顶部横向导航，保证 375px 下可用
 */
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../store/user'
import { showToast } from '../utils/toast'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

async function onLogout() {
  await userStore.logout()
  showToast('已退出登录')
  router.push('/')
}
</script>

<style scoped>
.admin-shell { display: flex; min-height: 100vh; background: var(--color-card); }
.sidebar { width: 228px; flex: 0 0 228px; border-right: 1px solid var(--color-border); padding: 28px 0; background: var(--color-card); display: flex; flex-direction: column; }
.sidebar .logo { padding: 0 26px 32px; font-size: 17px; font-weight: 500; }
.sidebar .logo .dot { color: var(--color-blush); }
.sidebar .logo small { display: block; font-size: 11px; font-weight: 400; color: var(--color-ink-35); margin-top: 3px; }
.nav-list { display: flex; flex-direction: column; gap: 2px; flex: 1; }
.nav-item { padding: 13px 26px; font-size: 14px; color: var(--color-ink-70); display: flex; align-items: center; gap: 12px; }
.nav-item:hover { color: var(--color-ink); }
.nav-item.active { color: var(--color-ink); background: rgba(212,165,165,0.10); font-weight: 500; border-left: 3px solid var(--color-blush); padding-left: 23px; }
.nav-item svg { width: 18px; height: 18px; stroke: currentColor; fill: none; stroke-width: 1.7; }
.sidebar-foot { padding: 16px 26px 0; border-top: 1px solid var(--color-border); margin-top: 24px; }
.back-link { font-size: 12px; color: var(--color-ink-35); }
.back-link:hover { color: var(--color-ink); }

.admin-main { flex: 1; padding: 28px 34px 64px; background: var(--color-canvas); min-width: 0; }
.admin-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 22px; gap: 12px; }
.top-right { display: flex; align-items: center; gap: 12px; }
.role { font-size: 11px; color: var(--color-ink); background: rgba(168,197,184,0.22); padding: 5px 13px; border-radius: 999px; }
.nick { font-size: 13px; color: var(--color-ink-70); }
.logout { height: 32px; padding: 0 10px; font-size: 13px; }

@media (max-width: 767px) {
  .admin-shell { flex-direction: column; }
  .sidebar { width: 100%; flex: none; padding: 16px 0 0; border-right: none; border-bottom: 1px solid var(--color-border); }
  .sidebar .logo { padding: 0 20px 12px; font-size: 16px; }
  .sidebar .logo small { display: none; }
  .nav-list { flex-direction: row; overflow-x: auto; padding: 0 12px; }
  .nav-item { white-space: nowrap; padding: 10px 14px; font-size: 13px; }
  .nav-item.active { border-left: none; border-bottom: 2px solid var(--color-blush); padding-left: 14px; }
  .nav-item svg { width: 15px; height: 15px; }
  .sidebar-foot { display: none; }
  .admin-main { padding: 20px 16px 48px; }
  .nick { display: none; }
}
</style>
