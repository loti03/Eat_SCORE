import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../store/user'

const routes = [

  { path: '/', name: 'home', component: () => import('../views/student/HomeView.vue'), meta: { title: '首页' } },
  { path: '/stall/:id', name: 'stall-detail', component: () => import('../views/student/StallDetailView.vue'), meta: { title: '档口详情' } },
  { path: '/dish/:id', name: 'dish-detail', component: () => import('../views/student/DishDetailView.vue'), meta: { title: '菜品详情' } },
  { path: '/my/reviews', name: 'my-reviews', component: () => import('../views/student/MyReviewsView.vue'), meta: { title: '我的点评', requiresAuth: true } },
  { path: '/ranking', name: 'ranking', component: () => import('../views/student/RankingView.vue'), meta: { title: '人气榜' } },
  { path: '/peak', name: 'peak', component: () => import('../views/student/PeakHoursView.vue'), meta: { title: '避高峰预报' } },
  { path: '/login', name: 'login', component: () => import('../views/student/LoginView.vue'), meta: { title: '登录' } },
  { path: '/register', name: 'register', component: () => import('../views/student/LoginView.vue'), meta: { title: '注册' } },

  { path: '/admin/overview', name: 'admin-overview', component: () => import('../views/admin/OverviewView.vue'), meta: { title: '数据概览', requiresAuth: true, roles: ['STALL_ADMIN', 'SUPER_ADMIN'], admin: true } },
  { path: '/admin/stalls', name: 'admin-stalls', component: () => import('../views/admin/StallsManageView.vue'), meta: { title: '档口维护', requiresAuth: true, roles: ['STALL_ADMIN', 'SUPER_ADMIN'], admin: true } },
  { path: '/admin/dishes', name: 'admin-dishes', component: () => import('../views/admin/DishesManageView.vue'), meta: { title: '菜品维护', requiresAuth: true, roles: ['STALL_ADMIN', 'SUPER_ADMIN'], admin: true } },
  { path: '/admin/admins', name: 'admin-admins', component: () => import('../views/admin/AdminsManageView.vue'), meta: { title: '指定管理员', requiresAuth: true, roles: ['SUPER_ADMIN'], admin: true } },

  { path: '/:pathMatch(.*)*', redirect: '/' }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 })
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  if (!userStore.token && userStore.user === null) userStore.restore()

  document.title = to.meta.title ? `${to.meta.title} · 校味` : '校味 · 校园食堂助手'

  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    return next({ path: '/login', query: { redirect: to.fullPath } })
  }
  // 角色不符时回到各自有权限的首页，避免死循环
  if (to.meta.roles && !to.meta.roles.includes(userStore.role)) {
    return next(userStore.isAdmin ? '/admin/overview' : '/')
  }
  if ((to.path === '/login' || to.path === '/register') && userStore.isLoggedIn) {
    return next('/')
  }
  next()
})

export default router
