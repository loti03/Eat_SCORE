<template>
  <AdminLayout>
    <h2 class="page-title">指定档口管理员</h2>
    <p class="tip">仅超级管理员可操作：为任意档口指定或更换档口管理员。可选范围为学生与现有档口管理员账号；超级管理员不参与档口指派。</p>

    <div v-if="loading" class="loading-state">正在加载…</div>
    <div v-else class="table-card card">
      <table>
        <thead>
          <tr><th>档口</th><th>位置</th><th>当前管理员</th><th>更换为</th><th>操作</th></tr>
        </thead>
        <tbody>
          <tr v-for="s in stalls" :key="s.id">
            <td><div class="cell-stall"><div class="thumb"><img :src="assetUrl(s.coverImage)" :alt="s.name"></div><b>{{ s.name }}</b></div></td>
            <td><span class="floor-tag">{{ s.location }}</span></td>
            <td>{{ adminName(s.adminId) }}</td>
            <td>
              <select v-model="selected[s.id]" class="gentle-input sel">
                <option v-for="u in candidates" :key="u.id" :value="u.id">{{ u.nickname }}（{{ u.username }}）</option>
              </select>
            </td>
            <td><button class="btn-soft save-btn" :disabled="selected[s.id] === s.adminId" @click="assign(s)">保存</button></td>
          </tr>
        </tbody>
      </table>
    </div>
  </AdminLayout>
</template>

<script setup>
/**
 * A4 指定档口管理员（F07）：
 * - 仅超级管理员可见（路由守卫 + 后端双重校验）
 * - 从 STUDENT / STALL_ADMIN 账号中选择，调用 PUT /api/stalls/{id}/admin 更换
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

const candidates = computed(() => users.value.filter(u => u.role === 'STUDENT' || u.role === 'STALL_ADMIN'))
const adminName = id => users.value.find(u => u.id === id)?.nickname || '—'

async function load() {
  loading.value = true
  try {
    const [st, us] = await Promise.all([apiGetStalls(''), apiGetUsers()])
    stalls.value = st
    users.value = us
    const map = {}
    st.forEach(s => { map[s.id] = s.adminId })
    selected.value = map
  } finally { loading.value = false }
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
.page-title { margin-bottom: 8px; }
.tip { font-size: 12px; color: var(--color-ink-35); margin-bottom: 20px; }
.table-card { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 13px; }
th { text-align: left; padding: 14px 18px; color: var(--color-ink-35); font-weight: 400; border-bottom: 1px solid var(--color-border); white-space: nowrap; }
td { padding: 12px 18px; border-bottom: 1px solid var(--color-border); vertical-align: middle; }
tr:last-child td { border-bottom: none; }
.cell-stall { display: flex; align-items: center; gap: 12px; }
.thumb { width: 48px; height: 48px; flex: 0 0 48px; border-radius: 10px; background: var(--color-sand); overflow: hidden; }
.sel { width: 200px; height: 38px; font-size: 13px; }
.save-btn { height: 36px; padding: 0 18px; font-size: 13px; }
</style>
