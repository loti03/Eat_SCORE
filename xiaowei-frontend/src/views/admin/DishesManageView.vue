<template>
  <AdminLayout>
    <div class="admin-view">
      <!-- 统一页面标题区 -->
      <div class="admin-page-head">
        <div>
          <h2>菜品维护</h2>
          <p class="admin-subtitle">按档口与上架状态筛选，支持新增、编辑与上下架菜品</p>
        </div>
        <div class="admin-head-actions">
          <button class="admin-btn admin-btn-primary" @click="openCreate">
            <svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>
            新增菜品
          </button>
        </div>
      </div>

      <!-- 筛选：按档口、按上架状态 -->
      <div class="filters">
        <select v-model="filterStall" class="admin-select sel">
          <option value="">全部档口</option>
          <option v-for="s in visibleStalls" :key="s.id" :value="s.id">{{ s.name }}</option>
        </select>
        <select v-model="filterStatus" class="admin-select sel">
          <option value="">全部状态</option>
          <option value="1">已上架</option>
          <option value="0">已下架</option>
        </select>
        <span class="filter-count">共 {{ filteredDishes.length }} 道菜品</span>
      </div>

      <div v-if="loading" class="admin-panel">
        <div class="admin-state"><span class="state-icon">◌</span><span>正在加载菜品数据…</span></div>
      </div>
      <div v-else-if="error" class="admin-panel">
        <div class="admin-state error"><span class="state-icon">!</span><span>菜品数据加载失败</span><span class="state-sub">{{ error }}</span></div>
      </div>
      <div v-else class="admin-panel admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr><th>图片</th><th>菜品名称</th><th>所属档口</th><th>价格</th><th>平均分</th><th>状态</th><th>操作</th></tr>
          </thead>
          <tbody>
            <tr v-if="!filteredDishes.length">
              <td colspan="7"><div class="admin-state"><span class="state-icon">◇</span><span>没有符合条件的菜品</span><span class="state-sub">可调整筛选条件或新增菜品</span></div></td>
            </tr>
            <tr v-for="d in filteredDishes" :key="d.id">
              <td><div class="admin-thumb"><img :src="assetUrl(d.image)" :alt="d.name"></div></td>
              <td><strong>{{ d.name }}</strong></td>
              <td>{{ stallName(d.stallId) }}</td>
              <td>¥ {{ Number(d.price).toFixed(2) }}</td>
              <td>{{ ratingText(d.avgRating) }}</td>
              <td><span class="admin-pill" :class="d.status ? 'on' : 'off'"><i class="dot"></i>{{ d.status ? '在售' : '已下架' }}</span></td>
              <td>
                <button class="admin-op" @click="openEdit(d)">编辑</button>
                <button class="admin-op" :class="{ danger: d.status }" @click="toggleStatus(d)">{{ d.status ? '下架' : '上架' }}</button>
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
              <h3>{{ editing ? '编辑菜品' : '新增菜品' }}</h3>
              <button class="admin-modal-close" @click="showModal = false" aria-label="关闭">✕</button>
            </div>
            <div class="admin-field"><label>菜品名称</label><input v-model="form.name" class="admin-input" placeholder="如：麻辣香锅"></div>
            <div v-if="!editing" class="admin-field"><label>所属档口</label>
              <select v-model="form.stallId" class="admin-select">
                <option v-for="s in visibleStalls" :key="s.id" :value="s.id">{{ s.name }}</option>
              </select>
            </div>
            <div class="admin-field"><label>价格（元）</label><input v-model.number="form.price" type="number" min="0" step="0.5" class="admin-input"></div>
            <div class="admin-field"><label>菜品图片</label>
              <div class="img-row">
                <div class="preview"><img :src="assetUrl(form.image)" :alt="form.name"></div>
                <select v-model="form.image" class="admin-select">
                  <option v-for="opt in imageOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                </select>
              </div>
            </div>
            <div class="admin-field"><label>描述</label><textarea v-model="form.description" class="admin-input" placeholder="简单介绍口味、分量、特色"></textarea></div>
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
 * A3 菜品维护（UI 精修版）：
 * - 按档口与上架状态筛选；支持新增、编辑、上架/下架（业务逻辑未改动）
 * - 后端校验管理员只能操作自家档口菜品，前端仅按可见档口过滤
 * - 统一引用 admin-* 基础组件类与 --admin-* Token
 */
import { ref, computed, onMounted } from 'vue'
import AdminLayout from '../../components/AdminLayout.vue'
import { apiGetStalls, apiGetDishes, apiCreateDish, apiUpdateDish, apiUpdateDishStatus } from '../../api'
import { useUserStore } from '../../store/user'
import { showToast } from '../../utils/toast'
import { assetUrl, ratingText } from '../../utils/format'

const userStore = useUserStore()
const stalls = ref([])
const dishes = ref([])
const loading = ref(true)
const error = ref('')
const filterStall = ref('')
const filterStatus = ref('')
const showModal = ref(false)
const editing = ref(null)
const saving = ref(false)
const form = ref({ name: '', stallId: '', price: 0, image: '', description: '' })

// 30 张本地菜品图选项
const dishNames = ['麻辣香锅','水煮肉片','辣子鸡','干煸四季豆','剁椒鱼头','红烧肉盖饭','扬州炒饭','石锅拌饭','煲仔饭','咖喱牛肉饭','兰州牛肉面','炸酱面','刀削面','干炒牛河','螺蛳粉','小笼包','煎饼果子','肉夹馍','章鱼小丸子','炸鸡排','番茄蛋汤','冬瓜排骨汤','皮蛋瘦肉粥','韭菜水饺','银耳莲子羹','珍珠奶茶','杨枝甘露','红豆双皮奶','草莓圣代','抹茶蛋糕']
const imageOptions = dishNames.map((n, i) => ({
  label: `${String(i + 1).padStart(2, '0')}${n}`,
  value: `images/dishes/${String(i + 1).padStart(2, '0')}${n}.png`
}))

const visibleStalls = computed(() =>
  userStore.isSuperAdmin ? stalls.value : stalls.value.filter(s => s.adminId === userStore.user?.id)
)
const visibleStallIds = computed(() => visibleStalls.value.map(s => s.id))
const filteredDishes = computed(() => dishes.value.filter(d => {
  if (!visibleStallIds.value.includes(d.stallId)) return false
  if (filterStall.value && d.stallId !== Number(filterStall.value)) return false
  if (filterStatus.value !== '' && d.status !== Number(filterStatus.value)) return false
  return true
}))
const stallName = id => stalls.value.find(s => s.id === id)?.name || '—'

async function load() {
  loading.value = true
  error.value = ''
  try {
    const [st, ds] = await Promise.all([apiGetStalls(''), apiGetDishes('')])
    stalls.value = st
    dishes.value = ds.map(d => ({ ...d, reviews: [] }))
  } catch (e) { error.value = e.message || '请稍后重试' }
  finally { loading.value = false }
}
function openCreate() {
  editing.value = null
  form.value = { name: '', stallId: visibleStalls.value[0]?.id || '', price: 15, image: imageOptions[0].value, description: '' }
  showModal.value = true
}
function openEdit(d) {
  editing.value = d
  form.value = { name: d.name, stallId: d.stallId, price: d.price, image: d.image, description: d.description }
  showModal.value = true
}
async function save() {
  if (!form.value.name.trim()) return showToast('请填写菜品名称')
  saving.value = true
  try {
    if (editing.value) await apiUpdateDish(editing.value.id, form.value)
    else await apiCreateDish(form.value)
    showToast(editing.value ? '已保存修改' : '新增菜品成功')
    showModal.value = false
    await load()
  } catch (e) { showToast(e.message) } finally { saving.value = false }
}
async function toggleStatus(d) {
  try {
    await apiUpdateDishStatus(d.id, d.status ? 0 : 1)
    showToast(d.status ? '已下架' : '已上架')
    await load()
  } catch (e) { showToast(e.message) }
}
onMounted(load)
</script>

<style scoped>
.admin-btn svg { width: 15px; height: 15px; stroke: currentColor; fill: none; stroke-width: 1.8; stroke-linecap: round; }
.filters { display: flex; gap: 12px; margin-bottom: 18px; flex-wrap: wrap; align-items: center; }
.sel { width: 180px; }
.filter-count { font-size: var(--admin-fs-caption); color: var(--admin-ink-3); margin-left: auto; }
.img-row { display: flex; gap: 12px; align-items: center; }
.preview { width: 58px; height: 58px; flex: 0 0 58px; border-radius: var(--admin-radius-control); background: var(--color-sand); overflow: hidden; }
.img-row select { flex: 1; }
</style>
