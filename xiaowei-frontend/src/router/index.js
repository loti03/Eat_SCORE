/**
 * 路由表与权限守卫：
 * - 学生端与管理端在同一工程内，以 /admin 前缀区分（见《乙-前端与交互.md》3.3）
 * - 守卫是权限第一层：前端隐藏入口只是体验，真正的权限底线由后端校验（甲负责）
 * - 角色：STUDENT / STALL_ADMIN / SUPER_ADMIN
 */
import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../store/user'

const routes = [
  // === 学生端 ===
  { path: '/', name: 'home', component: () => import('../views/student/HomeView.vue'), meta: { title: '首页' } },
  { path: '/stall/:id', name: 'stall-detail', component: () => import('../views/student/StallDetailView.vue'), meta: { title: '档口详情' } },
  { path: '/dish/:id', name: 'dish-detail', component: () => import('../views/student/DishDetailView.vue'), meta: { title: '菜品详情' } },
  { path: '/my/reviews', name: 'my-reviews', component: () => import('../views/student/MyReviewsView.vue'), meta: { title: '我的点评', requiresAuth: true } },
  { path: '/ranking', name: 'ranking', component: () => import('../views/student/RankingView.vue'), meta: { title: '人气榜' } },
  { path: '/peak', name: 'peak', component: () => import('../views/student/PeakHoursView.vue'), meta: { title: '避高峰预报' } },
  { path: '/login', name: 'login', component: () => import('../views/student/LoginView.vue'), meta: { title: '登录' } },
  { path: '/register', name: 'register', component: () => import('../views/student/LoginView.vue'), meta: { title: '注册' } },

  // === 管理端（/admin 前缀）===
  { path: '/admin/overview', name: 'admin-overview', component: () => import('../views/admin/OverviewView.vue'), meta: { title: '数据概览', requiresAuth: true, roles: ['STALL_ADMIN', 'SUPER_ADMIN'], admin: true } },
  { path: '/admin/stalls', name: 'admin-stalls', component: () => import('../views/admin/StallsManageView.vue'), meta: { title: '档口维护', requiresAuth: true, roles: ['STALL_ADMIN', 'SUPER_ADMIN'], admin: true } },
  { path: '/admin/dishes', name: 'admin-dishes', component: () => import('../views/admin/DishesManageView.vue'), meta: { title: '菜品维护', requiresAuth: true, roles: ['STALL_ADMIN', 'SUPER_ADMIN'], admin: true } },
  { path: '/admin/admins', name: 'admin-admins', component: () => import('../views/admin/AdminsManageView.vue'), meta: { title: '指定管理员', requiresAuth: true, roles: ['SUPER_ADMIN'], admin: true } },

  // 兜底重定向
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 })
})

/**
 * 全局前置守卫：
 * 1. 未登录访问需登录页 → 跳 /login 并携带 redirect
 * 2. 普通学生访问 /admin/* → 拦截回首页（防止从地址栏越权进入管理端）
 * 3. 档口管理员访问仅超管可见的 /admin/admins → 拦截回概览页
 * 4. 已登录用户访问登录/注册页 → 直接进入首页
 */
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  if (!userStore.token && userStore.user === null) userStore.restore()

  document.title = to.meta.title ? `${to.meta.title} · 校味` : '校味 · 校园食堂助手'

  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    return next({ path: '/login', query: { redirect: to.fullPath } })
  }
  if (to.meta.roles && !to.meta.roles.includes(userStore.role)) {
    // 已在管理端但越权访问更高权限页（如档口管理员进「指定管理员」）→ 回概览页
    // 普通学生试图进管理端 → 直接回首页，避免重定向到同样无权限的概览页造成死循环
    return next(userStore.isAdmin ? '/admin/overview' : '/')
  }
  if ((to.path === '/login' || to.path === '/register') && userStore.isLoggedIn) {
    return next('/')
  }
  next()
})

export default router
