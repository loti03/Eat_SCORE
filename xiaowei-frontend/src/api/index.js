import axios from 'axios'
import { handleMock } from './mock'

// 后端就绪后设 VITE_USE_MOCK=false 即切换真实接口
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

const BASE_URL = import.meta.env.VITE_API_BASE || '/api'

export const TOKEN_KEY = 'xiaowei_token'

const http = axios.create({
  baseURL: BASE_URL,
  timeout: 10000
})

http.interceptors.request.use(config => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = token
  return config
})

async function request(method, path, opt = {}) {
  const token = localStorage.getItem(TOKEN_KEY)
  if (USE_MOCK) {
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

export const apiRegister = data => request('POST', '/auth/register', { data })
export const apiLogin = data => request('POST', '/auth/login', { data })
export const apiLogout = () => request('POST', '/auth/logout')
export const apiGetUsers = () => request('GET', '/users')

export const apiGetStalls = keyword => request('GET', '/stalls', { params: { keyword } })
export const apiGetStall = id => request('GET', `/stalls/${id}`)
export const apiCreateStall = data => request('POST', '/stalls', { data })
export const apiUpdateStall = (id, data) => request('PUT', `/stalls/${id}`, { data })
export const apiAssignStallAdmin = (id, adminId) => request('PUT', `/stalls/${id}/admin`, { data: { adminId } })
export const apiGetHotStalls = () => request('GET', '/stalls/hot')

export const apiGetStallDishes = (id, keyword) => request('GET', `/stalls/${id}/dishes`, { params: { keyword } })
export const apiGetDishes = keyword => request('GET', '/dishes', { params: { keyword } })
export const apiGetDish = id => request('GET', `/dishes/${id}`)
export const apiCreateDish = data => request('POST', '/dishes', { data })
export const apiUpdateDish = (id, data) => request('PUT', `/dishes/${id}`, { data })
export const apiUpdateDishStatus = (id, status) => request('PUT', `/dishes/${id}/status`, { data: { status } })

export const apiAddReview = (dishId, data) => request('POST', `/dishes/${dishId}/reviews`, { data })
export const apiDeleteReview = id => request('DELETE', `/reviews/${id}`)
export const apiReplyReview = (id, reply) => request('POST', `/reviews/${id}/reply`, { data: { reply } })
export const apiGetMyReviews = () => request('GET', '/my/reviews')

export const apiGetOverview = () => request('GET', '/admin/overview')
export const apiGetPeakHours = () => request('GET', '/analytics/peak-hours')
export const apiGetDashboard = () => request('GET', '/analytics/dashboard')
