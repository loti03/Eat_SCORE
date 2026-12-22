<template>
  <AdminLayout>
    <div class="head-row">
      <h2 class="page-title">菜品维护</h2>
      <button class="btn-soft" @click="openCreate">+ 新增菜品</button>
    </div>

    <!-- 筛选：按档口、按上架状态 -->
    <div class="filters">
      <select v-model="filterStall" class="gentle-input sel">
        <option value="">全部档口</option>
        <option v-for="s in visibleStalls" :key="s.id" :value="s.id">{{ s.name }}</option>
      </select>
      <select v-model="filterStatus" class="gentle-input sel">
        <option value="">全部状态</option>
        <option value="1">已上架</option>
        <option value="0">已下架</option>
      </select>
    </div>

    <div v-if="loading" class="loading-state">正在加载…</div>
    <div v-else class="table-card card">
      <table>
        <thead>
          <tr><th>图片</th><th>菜品名称</th><th>所属档口</th><th>价格</th><th>平均分</th><th>状态</th><th>操作</th></tr>
        </thead>
        <tbody>
          <tr v-for="d in filteredDishes" :key="d.id">
            <td><div class="thumb"><img :src="assetUrl(d.image)" :alt="d.name"></div></td>
            <td><b>{{ d.name }}</b></td>
            <td>{{ stallName(d.stallId) }}</td>
            <td>¥ {{ Number(d.price).toFixed(2) }}</td>
            <td>{{ ratingText(d.avgRating) }}</td>
            <td><span class="status" :class="{ off: !d.status }">{{ d.status ? '● 在售' : '○ 已下架' }}</span></td>
            <td>
              <button class="op" @click="openEdit(d)">编辑</button>
              <button class="op" @click="toggleStatus(d)">{{ d.status ? '下架' : '上架' }}</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 新增 / 编辑弹窗 -->
    <div v-if="showModal" class="modal-mask" @click.self="showModal = false">
      <div class="modal card">
        <div class="modal-head"><h3>{{ editing ? '编辑菜品' : '新增菜品' }}</h3><button class="btn-ghost" @click="showModal = false">✕</button></div>
        <div class="field"><label>菜品名称</label><input v-model="form.name" class="gentle-input" placeholder="如：麻辣香锅"></div>
        <div v-if="!editing" class="field"><label>所属档口</label>
          <select v-model="form.stallId" class="gentle-input">
            <option v-for="s in visibleStalls" :key="s.id" :value="s.id">{{ s.name }}</option>
          </select>
        </div>
        <div class="field"><label>价格（元）</label><input v-model.number="form.price" type="number" min="0" step="0.5" class="gentle-input"></div>
        <div class="field"><label>菜品图片</label>
          <div class="img-row">
            <div class="preview"><img :src="assetUrl(form.image)" :alt="form.name"></div>
            <select v-model="form.image" class="gentle-input">
              <option v-for="opt in imageOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
            </select>
          </div>
        </div>
        <div class="field"><label>描述</label><textarea v-model="form.description" class="gentle-input" placeholder="简单介绍口味、分量、特色"></textarea></div>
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
 * A3 菜品维护：
 * - 按档口与上架状态筛选；支持新增、编辑、上架/下架
 * - 后端会校验管理员只能操作自家档口菜品，前端仅按可见档口过滤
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
  try {
    const [st, ds] = await Promise.all([apiGetStalls(''), apiGetDishes('')])
    stalls.value = st
    dishes.value = ds.map(d => ({ ...d, reviews: [] }))
  } finally { loading.value = false }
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
.head-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
.head-row .btn-soft { height: 40px; font-size: 14px; }
.page-title { margin-bottom: 0; }
.filters { display: flex; gap: 12px; margin-bottom: 18px; flex-wrap: wrap; }
.sel { width: 180px; height: 40px; font-size: 13px; }
.table-card { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 13px; }
th { text-align: left; padding: 14px 18px; color: var(--color-ink-35); font-weight: 400; border-bottom: 1px solid var(--color-border); white-space: nowrap; }
td { padding: 12px 18px; border-bottom: 1px solid var(--color-border); vertical-align: middle; }
tr:last-child td { border-bottom: none; }
.thumb { width: 52px; height: 52px; border-radius: 10px; background: var(--color-sand); overflow: hidden; }
.status { font-size: 12px; color: var(--color-sage); }
.status.off { color: var(--color-ink-35); }
.op { background: none; border: none; color: var(--color-ink-70); font-size: 13px; margin-right: 12px; padding: 4px 0; }
.op:hover { color: var(--color-ink); }
.modal-mask { position: fixed; inset: 0; background: rgba(61,74,92,0.28); display: flex; align-items: center; justify-content: center; z-index: 500; padding: 20px; }
.modal { width: 100%; max-width: 480px; padding: 28px; max-height: 90vh; overflow-y: auto; }
.modal-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 22px; }
.modal-head h3 { font-size: 20px; font-weight: 500; }
.field { margin-bottom: 16px; }
.field label { display: block; font-size: 13px; color: var(--color-ink-70); margin-bottom: 8px; }
.img-row { display: flex; gap: 12px; align-items: center; }
.preview { width: 64px; height: 64px; flex: 0 0 64px; border-radius: 12px; background: var(--color-sand); overflow: hidden; }
.img-row select { flex: 1; }
.modal-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 8px; }
</style>
