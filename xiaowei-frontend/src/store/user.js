/**
 * 用户状态管理（Pinia）：
 * - 保存 token、用户信息与三角色身份
 * - 刷新后从 localStorage 恢复登录态，保证路由守卫与菜单入口正确
 * - 角色：STUDENT 普通学生 / STALL_ADMIN 档口管理员 / SUPER_ADMIN 超级管理员
 */
import { defineStore } from 'pinia'
import { apiLogin, apiRegister, apiLogout, TOKEN_KEY } from '../api'

const USER_KEY = 'xiaowei_user'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: '',
    user: null
  }),
  getters: {
    isLoggedIn: state => Boolean(state.token && state.user),
    role: state => state.user?.role || '',
    /** 管理端入口：档口管理员与超级管理员均可进入 */
    isAdmin: state => state.user?.role === 'STALL_ADMIN' || state.user?.role === 'SUPER_ADMIN',
    /** 指定管理员入口：仅超级管理员 */
    isSuperAdmin: state => state.user?.role === 'SUPER_ADMIN',
    roleLabel: state => ({
      STUDENT: '普通学生',
      STALL_ADMIN: '档口管理员',
      SUPER_ADMIN: '超级管理员'
    }[state.user?.role] || '')
  },
  actions: {
    /** 从本地存储恢复登录态（应用启动时调用一次） */
    restore() {
      try {
        const token = localStorage.getItem(TOKEN_KEY)
        const raw = localStorage.getItem(USER_KEY)
        if (token && raw) {
          this.token = token
          this.user = JSON.parse(raw)
        }
      } catch (e) {
        this.clear()
      }
    },
    /** 保存登录态 */
    setSession(token, user) {
      this.token = token
      this.user = user
      localStorage.setItem(TOKEN_KEY, token)
      localStorage.setItem(USER_KEY, JSON.stringify(user))
    },
    /** 清空登录态 */
    clear() {
      this.token = ''
      this.user = null
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
    },
    /** 登录 */
    async login(payload) {
      const res = await apiLogin(payload)
      this.setSession(res.token, res.user)
      return res.user
    },
    /** 注册（无论填写什么，角色恒为 STUDENT） */
    async register(payload) {
      const res = await apiRegister(payload)
      this.setSession(res.token, res.user)
      return res.user
    },
    /** 退出登录 */
    async logout() {
      try { await apiLogout() } catch (e) { /* 退出时即使接口失败也要清理本地态 */ }
      this.clear()
    }
  }
})
