<template>
  <div class="admin-shell">
    <!-- 左侧固定侧边栏：白底 + 1px 右边框，不做深色 -->
    <aside class="sidebar">
      <router-link to="/admin/overview" class="logo">
        <span class="logo-mark">校味</span><span class="dot">·</span><span class="logo-sub">管理后台</span>
        <small>XiaoWei Admin</small>
      </router-link>
      <nav class="nav-list">
        <router-link to="/admin/overview" class="nav-item" :class="{ active: route.path === '/admin/overview' }">
          <svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
          <span>数据概览</span>
        </router-link>
        <router-link to="/admin/stalls" class="nav-item" :class="{ active: route.path === '/admin/stalls' }">
          <svg viewBox="0 0 24 24"><path d="M3 9l9-6 9 6v11H3z"/><path d="M9 20v-6h6v6"/></svg>
          <span>档口维护</span>
        </router-link>
        <router-link to="/admin/dishes" class="nav-item" :class="{ active: route.path === '/admin/dishes' }">
          <svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10"/></svg>
          <span>菜品维护</span>
        </router-link>
        <router-link v-if="userStore.isSuperAdmin" to="/admin/admins" class="nav-item" :class="{ active: route.path === '/admin/admins' }">
          <svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0M17 11l4 4m0-4l-4 4"/></svg>
          <span>指定管理员</span>
        </router-link>
      </nav>
      <div class="sidebar-foot">
        <router-link to="/" class="back-link">
          <svg viewBox="0 0 24 24"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
          <span>返回学生端</span>
        </router-link>
      </div>
    </aside>

    <!-- 右侧内容区 -->
    <div class="admin-main">
      <div class="admin-top">
        <span class="crumb">首页 <span class="sep">/</span> <b>{{ route.meta.title }}</b></span>
        <div class="top-right">
          <span class="role"><i class="role-dot"></i>{{ userStore.roleLabel }}</span>
          <span class="nick">{{ userStore.user?.nickname }}</span>
          <button class="logout" @click="onLogout">退出</button>
        </div>
      </div>
      <slot />
    </div>
  </div>
</template>

<script setup>
/**
 * 管理端全局框架（UI 精修版）：
 * - 桌面左侧栏 228px，四项导航；「指定管理员」仅超级管理员可见（权限逻辑未改动）
 * - 统一图标尺寸与线性风格、低饱和主题绿选中态、清晰的三层用户信息区
 * - 主内容区左右边距由 --admin-page-pad-x 统一控制
 * - 移动端侧边栏转为顶部横向导航，保证 375px 下可用
 */
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../store/user'
import { showToast } from '../utils/toast'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

/** 退出登录并回到学生端首页 */
async function onLogout() {
  await userStore.logout()
  showToast('已退出登录')
  router.push('/')
}
</script>

<style scoped>
.admin-shell { display: flex; min-height: 100vh; background: var(--admin-bg); }

/* === 侧边栏 === */
.sidebar {
  width: var(--admin-sidebar-w);
  flex: 0 0 var(--admin-sidebar-w);
  border-right: 1px solid var(--admin-border);
  padding: 26px 0 20px;
  background: var(--admin-surface);
  display: flex;
  flex-direction: column;
}
.sidebar .logo {
  padding: 0 24px 28px;
  font-size: 16px;
  font-weight: var(--admin-fw-medium);
  color: var(--admin-ink);
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
}
.sidebar .logo .dot { color: var(--admin-accent); margin: 0 3px; }
.sidebar .logo .logo-sub { font-weight: var(--admin-fw-regular); }
.sidebar .logo small {
  flex: 0 0 100%;
  font-size: 10px;
  font-weight: var(--admin-fw-regular);
  color: var(--admin-ink-3);
  margin-top: 5px;
  letter-spacing: 0;
}
.nav-list { display: flex; flex-direction: column; gap: 3px; flex: 1; padding: 0 12px; }
.nav-item {
  position: relative;
  padding: 11px 14px;
  font-size: var(--admin-fs-body);
  color: var(--admin-ink-2);
  display: flex;
  align-items: center;
  gap: 12px;
  border-radius: var(--admin-radius-control);
  transition: background 200ms ease, color 200ms ease;
}
.nav-item svg {
  width: var(--admin-icon);
  height: var(--admin-icon);
  stroke: currentColor;
  fill: none;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
  flex-shrink: 0;
}
.nav-item:hover { background: var(--admin-surface-subtle); color: var(--admin-ink); }
.nav-item.active { background: var(--admin-accent-soft); color: var(--admin-accent-deep); font-weight: var(--admin-fw-medium); }
.nav-item.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 9px;
  bottom: 9px;
  width: 2px;
  border-radius: var(--admin-radius-indicator);
  background: var(--admin-accent);
}
.sidebar-foot { padding: 14px 24px 0; border-top: 1px solid var(--admin-divider); margin: 20px 12px 0; }
.back-link { font-size: var(--admin-fs-caption); color: var(--admin-ink-3); display: flex; align-items: center; gap: 8px; transition: color 200ms ease; }
.back-link svg { width: 15px; height: 15px; stroke: currentColor; fill: none; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
.back-link:hover { color: var(--admin-ink); }

/* === 顶部用户信息区 === */
.admin-main {
  flex: 1;
  padding: var(--admin-page-pad-top) var(--admin-page-pad-x) 64px;
  background: var(--admin-bg);
  min-width: 0;
}
.admin-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: var(--admin-topbar-h);
  margin-bottom: 8px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--admin-divider);
  gap: 12px;
}
.crumb { font-size: var(--admin-fs-caption); color: var(--admin-ink-3); }
.crumb .sep { margin: 0 6px; opacity: 0.6; }
.crumb b { font-weight: var(--admin-fw-regular); color: var(--admin-ink-2); }
.top-right { display: flex; align-items: center; gap: 14px; }
.role {
  font-size: var(--admin-fs-caption);
  color: var(--admin-accent-deep);
  background: var(--admin-accent-soft);
  padding: 4px 12px;
  border-radius: var(--admin-radius-pill);
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.role-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--admin-accent); }
.nick { font-size: var(--admin-fs-body); color: var(--admin-ink-2); }
.logout {
  height: var(--admin-control-h);
  padding: 0 14px;
  font-size: var(--admin-fs-body);
  color: var(--admin-ink-3);
  background: none;
  border: 1px solid transparent;
  border-radius: var(--admin-radius-control);
  transition: color 200ms ease, background 200ms ease, border-color 200ms ease;
}
.logout:hover { color: var(--admin-ink); background: var(--admin-surface); border-color: var(--admin-border); }

@media (max-width: 1100px) {
  .admin-main { padding: 24px 28px 64px; }
}
@media (max-width: 767px) {
  .admin-shell { flex-direction: column; }
  .sidebar { width: 100%; flex: none; padding: 14px 0 0; border-right: none; border-bottom: 1px solid var(--admin-border); }
  .sidebar .logo { padding: 0 20px 10px; font-size: 15px; }
  .sidebar .logo small { display: none; }
  .nav-list { flex-direction: row; overflow-x: auto; padding: 0 12px; gap: 4px; }
  .nav-item { white-space: nowrap; padding: 9px 12px; font-size: var(--admin-fs-body); }
  .nav-item.active::before { display: none; }
  .nav-item svg { width: 16px; height: 16px; }
  .sidebar-foot { display: none; }
  .admin-main { padding: 16px 16px 48px; }
  .admin-top { height: auto; margin-bottom: 12px; }
  .nick { display: none; }
}
</style>
