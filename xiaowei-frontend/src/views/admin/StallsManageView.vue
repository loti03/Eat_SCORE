<template>
  <AdminLayout>
    <div class="head-row">
      <h2 class="page-title">档口维护</h2>
      <button class="btn-soft" @click="openCreate">+ 发布新档口</button>
    </div>
    <p class="tip">档口管理员仅可维护自家档口；发布新档口者自动成为该档口管理员。超级管理员可管理全部并指定管理员。</p>

    <div v-if="loading" class="loading-state">正在加载…</div>
    <div v-else class="table-card card">
      <table>
        <thead>
          <tr><th>封面</th><th>档口名称</th><th>位置</th><th>平均分</th><th>人气</th><th>管理员</th><th>操作</th></tr>
        </thead>
        <tbody>
          <tr v-for="s in visibleStalls" :key="s.id">
            <td><div class="thumb"><img :src="assetUrl(s.coverImage)" :alt="s.name"></div></td>
            <td><b>{{ s.name }}</b></td>
            <td><span class="floor-tag">{{ s.location }}</span></td>
            <td>{{ ratingText(s.avgRating) }}</td>
            <td>{{ hotText(s.hotValue) }}</td>
            <td>{{ adminName(s.adminId) }}</td>
            <td>
              <button class="op" @click="openEdit(s)">编辑</button>
              <router-link v-if="userStore.isSuperAdmin" to="/admin/admins" class="op">指定管理员</router-link>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 新增 / 编辑弹窗 -->
    <div v-if="showModal" class="modal-mask" @click.self="showModal = false">
      <div class="modal card">
        <div class="modal-head"><h3>{{ editing ? '编辑档口' : '发布新档口' }}</h3><button class="btn-ghost" @click="showModal = false">✕</button></div>
        <div class="field"><label>档口名称</label><input v-model="form.name" class="gentle-input" placeholder="如：川湘热菜档"></div>
        <div class="field"><label>楼层 / 位置</label>
          <select v-model="form.location" class="gentle-input"><option>一楼</option><option>二楼</option><option>三楼</option></select>
        </div>
        <div class="field"><label>简介</label><textarea v-model="form.description" class="gentle-input" placeholder="一句话介绍档口特色与主打菜"></textarea></div>
        <div class="field"><label>封面图</label>
          <div class="cover-picker">
            <button v-for="c in covers" :key="c" type="button" class="cover-opt" :class="{ active: form.coverImage === c }" @click="form.coverImage = c">
              <img :src="assetUrl(c)" :alt="c">
            </button>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn-ghost" @click="showModal = false">取消</button>
          <button class="btn-soft" :disabled="saving" @click="save">{{ saving ? '保存中…' : '保存' }}</button>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup>
/**
 * A2 档口维护：
 * - 超管可见全部档口，档口管理员只看自家（前端过滤 + 后端真校验）
 * - 支持发布新档口（自动成为其管理员）与编辑自家档口信息
 */
import { ref, computed, onMounted } from 'vue'
import AdminLayout from '../../components/AdminLayout.vue'
import { apiGetStalls, apiGetUsers, apiCreateStall, apiUpdateStall } from '../../api'
import { useUserStore } from '../../store/user'
import { showToast } from '../../utils/toast'
import { assetUrl, ratingText, hotText } from '../../utils/format'

const userStore = useUserStore()
const stalls = ref([])
const users = ref([])
const loading = ref(true)
const showModal = ref(false)
const editing = ref(null)
const saving = ref(false)
const form = ref({ name: '', location: '一楼', description: '', coverImage: '' })
const covers = ['images/川湘热菜.png', 'images/米饭主食.png', 'images/面食.png', 'images/风味小吃.png', 'images/汤品粥点.png', 'images/甜品饮品.png']

const visibleStalls = computed(() =>
  userStore.isSuperAdmin ? stalls.value : stalls.value.filter(s => s.adminId === userStore.user?.id)
)
const adminName = id => users.value.find(u => u.id === id)?.nickname || '—'

async function load() {
  loading.value = true
  try {
    stalls.value = await apiGetStalls('')
    if (userStore.isSuperAdmin) users.value = await apiGetUsers()
  } finally { loading.value = false }
}
function openCreate() {
  editing.value = null
  form.value = { name: '', location: '一楼', description: '', coverImage: covers[0] }
  showModal.value = true
}
function openEdit(s) {
  editing.value = s
  form.value = { name: s.name, location: s.location, description: s.description, coverImage: s.coverImage }
  showModal.value = true
}
async function save() {
  if (!form.value.name.trim()) return showToast('请填写档口名称')
  saving.value = true
  try {
    if (editing.value) await apiUpdateStall(editing.value.id, form.value)
    else await apiCreateStall(form.value)
    showToast(editing.value ? '已保存修改' : '发布成功，你已成为该档口管理员')
    showModal.value = false
    await load()
  } catch (e) { showToast(e.message) } finally { saving.value = false }
}
onMounted(load)
</script>

<style scoped>
.head-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.head-row .btn-soft { height: 40px; font-size: 14px; }
.page-title { margin-bottom: 0; }
.tip { font-size: 12px; color: var(--color-ink-35); margin-bottom: 20px; }
.table-card { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 13px; }
th { text-align: left; padding: 14px 18px; color: var(--color-ink-35); font-weight: 400; border-bottom: 1px solid var(--color-border); white-space: nowrap; }
td { padding: 12px 18px; border-bottom: 1px solid var(--color-border); vertical-align: middle; }
tr:last-child td { border-bottom: none; }
.thumb { width: 52px; height: 52px; border-radius: 10px; background: var(--color-sand); overflow: hidden; }
.op { background: none; border: none; color: var(--color-ink-70); font-size: 13px; margin-right: 12px; padding: 4px 0; }
.op:hover { color: var(--color-ink); }

.modal-mask { position: fixed; inset: 0; background: rgba(61,74,92,0.28); display: flex; align-items: center; justify-content: center; z-index: 500; padding: 20px; }
.modal { width: 100%; max-width: 500px; padding: 28px; max-height: 90vh; overflow-y: auto; }
.modal-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 22px; }
.modal-head h3 { font-size: 20px; font-weight: 500; }
.field { margin-bottom: 16px; }
.field label { display: block; font-size: 13px; color: var(--color-ink-70); margin-bottom: 8px; }
.modal-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 8px; }
.cover-picker { display: flex; gap: 10px; flex-wrap: wrap; }
.cover-opt { width: 64px; height: 48px; padding: 0; border: 2px solid transparent; border-radius: 10px; overflow: hidden; background: var(--color-sand); }
.cover-opt.active { border-color: var(--color-blush); }
</style>
