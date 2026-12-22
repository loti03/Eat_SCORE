<template>
  <div class="student-shell">
    <!-- 顶部导航：宽屏显示完整菜单，移动端显示精简品牌栏 -->
    <header class="site-nav">
      <router-link to="/" class="logo">校<span class="dot">·</span>味</router-link>

      <nav class="menu">
        <router-link to="/" :class="{ active: route.path === '/' }">首页</router-link>
        <router-link to="/ranking" :class="{ active: route.path === '/ranking' }">人气榜</router-link>
        <router-link to="/peak" :class="{ active: route.path === '/peak' }">避高峰</router-link>
        <router-link to="/my/reviews" :class="{ active: route.path === '/my/reviews' }">我的点评</router-link>
      </nav>

      <div class="nav-search" @click="goSearch">
        <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M16 16l4 4"/></svg>
        <span>搜索档口或菜品</span>
      </div>

      <template v-if="userStore.isLoggedIn">
        <router-link v-if="userStore.isAdmin" to="/admin/overview" class="btn-ghost admin-entry">管理后台</router-link>
        <router-link to="/my/reviews" class="user-chip">{{ userStore.user.nickname }}</router-link>
        <button class="btn-ghost" @click="onLogout">退出</button>
      </template>
      <template v-else>
        <router-link to="/login" class="btn-ghost">登录</router-link>
        <router-link to="/register" class="btn-soft nav-register">注册</router-link>
      </template>
    </header>

    <!-- 页面内容 -->
    <main class="page-body">
      <slot />
    </main>

    <!-- 移动端底部固定 TabBar（首页 / 榜单 / 点评 / 我的） -->
    <nav class="tabbar">
      <router-link to="/" class="tab" :class="{ active: route.path === '/' }">
        <svg viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>
        <span>首页</span>
      </router-link>
      <router-link to="/ranking" class="tab" :class="{ active: route.path === '/ranking' }">
        <svg viewBox="0 0 24 24"><path d="M4 20V10m5 10V4m5 16v-7m5 7V8"/></svg>
        <span>榜单</span>
      </router-link>
      <router-link to="/peak" class="tab" :class="{ active: route.path === '/peak' }">
        <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
        <span>避高峰</span>
      </router-link>
      <router-link to="/my/reviews" class="tab" :class="{ active: route.path === '/my/reviews' }">
        <svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>
        <span>我的</span>
      </router-link>
    </nav>
  </div>
</template>

<script setup>
/**
 * 学生端全局框架：
 * - 宽屏：复刻效果图顶部导航（Logo + 菜单 + 搜索 + 登录注册）
 * - 移动端（<768px）：顶部精简品牌栏 + 底部固定 TabBar，满足 375px 手机竖屏适配硬要求
 * - 按登录角色显示「管理后台」入口（普通学生看不到）
 */
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../store/user'
import { showToast } from '../utils/toast'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

function goSearch() {
  router.push({ path: '/', query: { focus: 'search' } })
}
async function onLogout() {
  await userStore.logout()
  showToast('已退出登录')
  router.push('/')
}
</script>

<style scoped>
.student-shell { min-height: 100vh; background: var(--color-canvas); }
.site-nav {
  height: 72px;
  background: var(--color-card);
  border-bottom: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  padding: 0 48px;
  gap: 28px;
  position: sticky;
  top: 0;
  z-index: 100;
}
.logo { font-size: 22px; font-weight: 500; white-space: nowrap; }
.logo .dot { color: var(--color-blush); }
.menu { display: flex; gap: 30px; flex: 1; }
.menu a { font-size: 14px; color: var(--color-ink-70); white-space: nowrap; transition: color 200ms; }
.menu a:hover, .menu a.active { color: var(--color-ink); font-weight: 500; }
.nav-search {
  width: 210px; height: 36px; background: var(--color-canvas);
  border: 1px solid var(--color-border); border-radius: 16px;
  display: flex; align-items: center; gap: 8px; padding: 0 14px; cursor: pointer;
}
.nav-search svg { width: 15px; height: 15px; stroke: var(--color-ink-35); fill: none; stroke-width: 1.8; }
.nav-search span { font-size: 13px; color: var(--color-ink-35); }
/* 顶部导航右侧按钮统一高度与字号，保证「登录」「注册」文字水平对齐 */
.site-nav .btn-ghost { height: 36px; font-size: 14px; }
.nav-register { height: 36px; padding: 0 20px; font-size: 14px; }
.user-chip { font-size: 13px; color: var(--color-ink); padding: 6px 12px; background: rgba(168,197,184,0.18); border-radius: 999px; white-space: nowrap; }
.admin-entry { font-size: 13px; }

.page-body { min-height: calc(100vh - 72px); }
.tabbar { display: none; }

/* === 移动端适配（主目标 375px）=== */
@media (max-width: 767px) {
  .site-nav {
    height: 56px;
    padding: 0 20px;
    justify-content: space-between;
    gap: 12px;
  }
  .menu, .nav-search, .admin-entry { display: none; }
  .logo { font-size: 20px; }
  .site-nav .btn-ghost { height: 32px; padding: 0 8px; font-size: 13px; }
  .nav-register { height: 32px; padding: 0 14px; font-size: 13px; }
  .user-chip { font-size: 12px; padding: 5px 10px; }
  .page-body { min-height: calc(100vh - 56px - 64px); }
  .tabbar {
    display: flex;
    position: fixed;
    left: 0; right: 0; bottom: 0;
    height: 64px;
    background: var(--color-card);
    border-top: 1px solid var(--color-border);
    z-index: 100;
    padding-bottom: env(safe-area-inset-bottom);
  }
  .tab {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    font-size: 11px;
    color: var(--color-ink-35);
  }
  .tab svg { width: 20px; height: 20px; stroke: currentColor; fill: none; stroke-width: 1.7; }
  .tab.active { color: var(--color-ink); font-weight: 500; }
}
</style>
