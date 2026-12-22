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

    isAdmin: state => state.user?.role === 'STALL_ADMIN' || state.user?.role === 'SUPER_ADMIN',

    isSuperAdmin: state => state.user?.role === 'SUPER_ADMIN',
    roleLabel: state => ({
      STUDENT: '普通学生',
      STALL_ADMIN: '档口管理员',
      SUPER_ADMIN: '超级管理员'
    }[state.user?.role] || '')
  },
  actions: {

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

    setSession(token, user) {
      this.token = token
      this.user = user
      localStorage.setItem(TOKEN_KEY, token)
      localStorage.setItem(USER_KEY, JSON.stringify(user))
    },

    clear() {
      this.token = ''
      this.user = null
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
    },

    async login(payload) {
      const res = await apiLogin(payload)
      this.setSession(res.token, res.user)
      return res.user
    },

    // 注册恒为学生，不开放管理员自助注册
    async register(payload) {
      const res = await apiRegister(payload)
      this.setSession(res.token, res.user)
      return res.user
    },

    async logout() {
      try { await apiLogout() } catch (e) {}
      this.clear()
    }
  }
})
