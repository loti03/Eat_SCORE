/**
 * 校味 · Axios 统一封装 + Mock 开关
 * 契约来源：《接口契约对齐表.md》，返回结构统一为 Result<T> = { code, message, data }。
 *
 * 开发与联调：
 * - 默认 USE_MOCK = true，前端用本地 mock 独立运行与演示；
 * - 后端就绪后，在 .env.local 设置 VITE_USE_MOCK=false 即可切换到真实接口，
 *   所有业务页面代码无需改动（接口路径与字段已与甲锁定）。
 */
import axios from 'axios'
import { handleMock } from './mock'

/** 是否走本地 mock（可通过环境变量覆盖，默认 true 便于乙方独立开发） */
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

/** 后端接口基础路径（dev 环境由 vite.config.js 代理到 localhost:8080） */
const BASE_URL = import.meta.env.VITE_API_BASE || '/api'

/** token 在 localStorage 中的键名，与 userStore 保持一致 */
export const TOKEN_KEY = 'xiaowei_token'

const http = axios.create({
  baseURL: BASE_URL,
  timeout: 10000
})

// 请求拦截器：统一注入 Authorization 头（纯 token，不带 Bearer 前缀）
http.interceptors.request.use(config => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = token
  return config
})

/**
 * 统一请求入口：
 * - mock 模式：调用 handleMock，模拟网络延迟，并按 Result 约定解包
 * - 真实模式：走 axios，响应拦截器统一解包 Result 与错误处理
 * @param {string} method HTTP 方法
 * @param {string} path   接口路径（以 / 开头，不含 /api）
 * @param {object} opt    { params, data }
 * @returns {Promise<any>} 直接返回 Result.data
 */
async function request(method, path, opt = {}) {
  const token = localStorage.getItem(TOKEN_KEY)
  if (USE_MOCK) {
    // 模拟轻微网络延迟，让加载态可感知
    await new Promise(resolve => setTimeout(resolve, 120))
    const res = handleMock(method, path, { ...opt, token })
    if (res.code !== 200) throw new Error(res.message || '请求失败')
    return res.data
  }
  const resp = await http.request({ method, url: path, ...opt })
  const res = resp.data
  if (res.code !== 200) throw new Error(res.message || '请求失败')
  return res.data
}

// === 认证（F01）===
export const apiRegister = data => request('POST', '/auth/register', { data })
export const apiLogin = data => request('POST', '/auth/login', { data })
export const apiLogout = () => request('POST', '/auth/logout')
export const apiGetUsers = () => request('GET', '/users')

// === 档口（F02 / F07）===
export const apiGetStalls = keyword => request('GET', '/stalls', { params: { keyword } })
export const apiGetStall = id => request('GET', `/stalls/${id}`)
export const apiCreateStall = data => request('POST', '/stalls', { data })
export const apiUpdateStall = (id, data) => request('PUT', `/stalls/${id}`, { data })
export const apiAssignStallAdmin = (id, adminId) => request('PUT', `/stalls/${id}/admin`, { data: { adminId } })
export const apiGetHotStalls = () => request('GET', '/stalls/hot')

// === 菜品（F03 / F04 / F07）===
export const apiGetStallDishes = (id, keyword) => request('GET', `/stalls/${id}/dishes`, { params: { keyword } })
export const apiGetDishes = keyword => request('GET', '/dishes', { params: { keyword } })
export const apiGetDish = id => request('GET', `/dishes/${id}`)
export const apiCreateDish = data => request('POST', '/dishes', { data })
export const apiUpdateDish = (id, data) => request('PUT', `/dishes/${id}`, { data })
export const apiUpdateDishStatus = (id, status) => request('PUT', `/dishes/${id}/status`, { data: { status } })

// === 点评（F05）===
export const apiAddReview = (dishId, data) => request('POST', `/dishes/${dishId}/reviews`, { data })
export const apiDeleteReview = id => request('DELETE', `/reviews/${id}`)
export const apiReplyReview = (id, reply) => request('POST', `/reviews/${id}/reply`, { data: { reply } })
export const apiGetMyReviews = () => request('GET', '/my/reviews')

// === 统计与创新 ===
export const apiGetOverview = () => request('GET', '/admin/overview')
export const apiGetPeakHours = () => request('GET', '/analytics/peak-hours')
export const apiGetDashboard = () => request('GET', '/analytics/dashboard')
