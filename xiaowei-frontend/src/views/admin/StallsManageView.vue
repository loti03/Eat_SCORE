<template>
  <AdminLayout>
    <div class="admin-view">
      <!-- 统一页面标题区 -->
      <div class="admin-page-head">
        <div>
          <h2>档口维护</h2>
          <p class="admin-subtitle">档口管理员仅可维护自家档口；发布新档口者自动成为该档口管理员</p>
        </div>
        <div class="admin-head-actions">
          <button class="admin-btn admin-btn-primary" @click="openCreate">
            <svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>
            发布新档口
          </button>
        </div>
      </div>

      <div v-if="loading" class="admin-panel">
        <div class="admin-state"><span class="state-icon">◌</span><span>正在加载档口数据…</span></div>
      </div>
      <div v-else-if="error" class="admin-panel">
        <div class="admin-state error"><span class="state-icon">!</span><span>档口数据加载失败</span><span class="state-sub">{{ error }}</span></div>
      </div>
      <div v-else class="admin-panel admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr><th>封面</th><th>档口名称</th><th>位置</th><th>平均分</th><th>人气</th><th>管理员</th><th>操作</th></tr>
          </thead>
          <tbody>
            <tr v-if="!visibleStalls.length">
              <td colspan="7"><div class="admin-state"><span class="state-icon">◇</span><span>暂无可维护的档口</span></div></td>
            </tr>
            <tr v-for="s in visibleStalls" :key="s.id">
              <td><div class="admin-thumb"><img :src="assetUrl(s.coverImage)" :alt="s.name"></div></td>
              <td><strong>{{ s.name }}</strong></td>
              <td><span class="floor-tag">{{ s.location }}</span></td>
              <td>{{ ratingText(s.avgRating) }}</td>
              <td>{{ hotText(s.hotValue) }}</td>
              <td>{{ adminName(s.adminId) }}</td>
              <td>
                <button class="admin-op" @click="openEdit(s)">编辑</button>
                <router-link v-if="userStore.isSuperAdmin" to="/admin/admins" class="admin-op">指定管理员</router-link>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 新增 / 编辑弹窗：Teleport 到 body，保证遮罩全屏、弹窗屏幕正中 -->
      <Teleport to="body">
      <transition name="modal-pop">
        <div v-if="showModal" class="admin-modal-mask" @click.self="showModal = false">
          <div class="admin-modal">
            <div class="admin-modal-head">
              <h3>{{ editing ? '编辑档口' : '发布新档口' }}</h3>
              <button class="admin-modal-close" @click="showModal = false" aria-label="关闭">✕</button>
            </div>
            <div class="admin-field"><label>档口名称</label><input v-model="form.name" class="admin-input" placeholder="如：川湘热菜档"></div>
            <div class="admin-field"><label>楼层 / 位置</label>
              <select v-model="form.location" class="admin-select"><option>一楼</option><option>二楼</option><option>三楼</option></select>
            </div>
            <div class="admin-field"><label>简介</label><textarea v-model="form.description" class="admin-input" placeholder="一句话介绍档口特色与主打菜"></textarea></div>
            <div class="admin-field"><label>封面图</label>
              <div class="cover-picker">
                <button v-for="c in covers" :key="c" type="button" class="cover-opt" :class="{ active: form.coverImage === c }" @click="form.coverImage = c">
                  <img :src="assetUrl(c)" :alt="c">
                </button>
              </div>
            </div>
            <div class="admin-modal-actions">
              <button class="admin-btn admin-btn-secondary" @click="showModal = false">取消</button>
              <button class="admin-btn admin-btn-primary" :disabled="saving" @click="save">{{ saving ? '保存中…' : '保存' }}</button>
            </div>
          </div>
        </div>
      </transition>
      </Teleport>
    </div>
  </AdminLayout>
</template>

<script setup>
/**
 * A2 档口维护（UI 精修版）：
 * - 超管可见全部档口，档口管理员只看自家（前端过滤 + 后端真校验，逻辑未改动）
 * - 支持发布新档口（自动成为其管理员）与编辑自家档口信息
 * - 统一引用 admin-* 基础组件类与 --admin-* Token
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
const error = ref('')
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
  error.value = ''
  try {
    stalls.value = await apiGetStalls('')
    if (userStore.isSuperAdmin) users.value = await apiGetUsers()
  } catch (e) { error.value = e.message || '请稍后重试' }
  finally { loading.value = false }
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
.admin-btn svg { width: 15px; height: 15px; stroke: currentColor; fill: none; stroke-width: 1.8; stroke-linecap: round; }
.floor-tag {
  font-size: var(--admin-fs-caption);
  color: var(--admin-accent-deep);
  background: var(--admin-accent-soft);
  padding: 3px 10px;
  border-radius: var(--admin-radius-pill);
  white-space: nowrap;
}
.cover-picker { display: flex; gap: 10px; flex-wrap: wrap; }
.cover-opt {
  width: 64px; height: 48px; padding: 0;
  border: 1px solid var(--admin-border);
  border-radius: var(--admin-radius-control);
  overflow: hidden; background: var(--color-sand);
  transition: border-color 200ms ease, box-shadow 200ms ease;
}
.cover-opt:hover { border-color: var(--admin-accent); }
.cover-opt.active { border-color: var(--admin-accent); box-shadow: 0 0 0 2px var(--admin-accent-soft); }
</style>
