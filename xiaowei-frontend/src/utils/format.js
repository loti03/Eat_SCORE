/**
 * 通用格式化工具：
 * - assetUrl：把后端返回的相对图片路径转成可访问地址（兼顾 base 为相对路径的部署）
 * - ratingText：评分统一显示到小数点后一位，避免 4.0 显示成 4
 * - relativeTime：把 yyyy-MM-dd HH:mm:ss 转成「2 小时前 / 昨天」等相对时间
 * - hotText：人气值千分位显示
 */

/** 图片相对路径转完整地址，例如 images/dishes/01麻辣香锅.png */
export function assetUrl(path) {
  if (!path) return ''
  // 已经是完整 url 时原样返回
  if (/^https?:\/\//.test(path) || path.startsWith('data:')) return path
  const base = import.meta.env.BASE_URL || '/'
  return base + path.replace(/^\//, '')
}

/** 评分显示到小数点后一位 */
export function ratingText(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n.toFixed(1) : '0.0'
}

/** 人气值千分位 */
export function hotText(value) {
  const n = Number(value) || 0
  return Math.round(n).toLocaleString('zh-CN')
}

/** 相对时间：小于 1 小时显示「x 分钟前」，当天显示「x 小时前」，昨天显示「昨天」，否则显示日期 */
export function relativeTime(str) {
  if (!str) return ''
  const t = new Date(str.replace(/-/g, '/')).getTime()
  if (Number.isNaN(t)) return str
  const diff = Date.now() - t
  const min = Math.floor(diff / 60000)
  if (min < 1) return '刚刚'
  if (min < 60) return `${min} 分钟前`
  const hour = Math.floor(min / 60)
  if (hour < 24 && new Date().toDateString() === new Date(t).toDateString()) return `${hour} 小时前`
  const day = Math.floor(hour / 24)
  if (day === 1 || (hour < 48 && new Date().toDateString() !== new Date(t).toDateString() && day < 2)) return '昨天'
  if (day < 30) return `${day} 天前`
  return str.slice(0, 10)
}
