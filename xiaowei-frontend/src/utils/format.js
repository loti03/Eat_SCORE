export function assetUrl(path) {
  if (!path) return ''

  if (/^https?:\/\//.test(path) || path.startsWith('data:')) return path
  const base = import.meta.env.BASE_URL || '/'
  return base + path.replace(/^\//, '')
}

export function ratingText(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n.toFixed(1) : '0.0'
}

export function hotText(value) {
  const n = Number(value) || 0
  return Math.round(n).toLocaleString('zh-CN')
}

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
