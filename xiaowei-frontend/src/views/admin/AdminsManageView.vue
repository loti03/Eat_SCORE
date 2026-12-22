<template>
  <AdminLayout>
    <div class="admin-view">
      <!-- 统一页面标题区 -->
      <div class="admin-page-head">
        <div>
          <h2>指定档口管理员</h2>
          <p class="admin-subtitle">仅超级管理员可操作：为任意档口指定或更换管理员，超管账号不参与档口指派</p>
        </div>
      </div>

      <div v-if="loading" class="admin-panel">
        <div class="admin-state"><span class="state-icon">◌</span><span>正在加载档口与用户数据…</span></div>
      </div>
      <div v-else-if="error" class="admin-panel">
        <div class="admin-state error"><span class="state-icon">!</span><span>数据加载失败</span><span class="state-sub">{{ error }}</span></div>
      </div>
      <div v-else class="admin-panel admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr><th>档口</th><th>位置</th><th>当前管理员</th><th>更换为</th><th>操作</th></tr>
          </thead>
          <tbody>
            <tr v-if="!stalls.length">
              <td colspan="5"><div class="admin-state"><span class="state-icon">◇</span><span>暂无档口</span></div></td>
            </tr>
            <tr v-for="s in stalls" :key="s.id">
              <td><div class="cell-stall"><div class="admin-thumb"><img :src="assetUrl(s.coverImage)" :alt="s.name"></div><strong>{{ s.name }}</strong></div></td>
              <td><span class="floor-tag">{{ s.location }}</span></td>
              <td>{{ adminName(s.adminId) }}</td>
              <td>
                <select v-model="selected[s.id]" class="admin-select sel">
                  <option v-for="u in candidates" :key="u.id" :value="u.id">{{ u.nickname }}（{{ u.username }}）</option>
                </select>
              </td>
              <td><button class="admin-btn admin-btn-primary save-btn" :disabled="selected[s.id] === s.adminId" @click="assign(s)">保存</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup>
/**
 * A4 指定档口管理员（F07 · UI 精修版）：
 * - 仅超级管理员可见（路由守卫 + 后端双重校验，逻辑未改动）
 * - 从 STUDENT / STALL_ADMIN 账号中选择，调用 PUT /api/stalls/{id}/admin 更换
 * - 统一引用 admin-* 基础组件类与 --admin-* Token
 */
import { ref, computed, onMounted } from 'vue'
import AdminLayout from '../../components/AdminLayout.vue'
import { apiGetStalls, apiGetUsers, apiAssignStallAdmin } from '../../api'
import { showToast } from '../../utils/toast'
import { assetUrl } from '../../utils/format'

const stalls = ref([])
const users = ref([])
const selected = ref({})
const loading = ref(true)
const error = ref('')

const candidates = computed(() => users.value.filter(u => u.role === 'STUDENT' || u.role === 'STALL_ADMIN'))
const adminName = id => users.value.find(u => u.id === id)?.nickname || '—'

async function load() {
  loading.value = true
  error.value = ''
  try {
    const [st, us] = await Promise.all([apiGetStalls(''), apiGetUsers()])
    stalls.value = st
    users.value = us
    const map = {}
    st.forEach(s => { map[s.id] = s.adminId })
    selected.value = map
  } catch (e) { error.value = e.message || '请稍后重试' }
  finally { loading.value = false }
}
async function assign(s) {
  try {
    await apiAssignStallAdmin(s.id, selected.value[s.id])
    showToast(`已将「${s.name}」管理员更换为 ${adminName(selected.value[s.id])}`)
    await load()
  } catch (e) { showToast(e.message) }
}
onMounted(load)
</script>

<style scoped>
.cell-stall { display: flex; align-items: center; gap: 12px; }
.floor-tag {
  font-size: var(--admin-fs-caption);
  color: var(--admin-accent-deep);
  background: var(--admin-accent-soft);
  padding: 3px 10px;
  border-radius: var(--admin-radius-pill);
  white-space: nowrap;
}
.sel { width: 210px; }
.save-btn { padding: 0 16px; }
</style>
