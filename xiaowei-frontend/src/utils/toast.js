/**
 * 轻量全局提示：任意组件调用 showToast('文案') 即可在页面顶部显示短暂提示。
 * 用响应式对象驱动 App.vue 中的提示条，避免引入额外 UI 库。
 */
import { reactive } from 'vue'

export const toastState = reactive({ visible: false, message: '' })
let timer = null

export function showToast(message, duration = 2200) {
  toastState.message = message
  toastState.visible = true
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => { toastState.visible = false }, duration)
}
