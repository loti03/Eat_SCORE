<template>
  <StudentLayout>
    <div v-if="loading" class="loading-state">正在加载菜品…</div>
    <div v-else-if="!dish" class="empty-state">
      <div class="icon">◌</div><div>菜品不存在</div>
    </div>
    <div v-else class="container" style="padding-top: 36px;">
      <div class="crumb" style="margin-bottom: 24px;">
        <router-link to="/">首页</router-link> &nbsp;/&nbsp;
        <router-link :to="`/stall/${dish.stallId}`">{{ stallName }}</router-link> &nbsp;/&nbsp;
        <b>{{ dish.name }}</b>
      </div>

      <!-- 菜品主体：左图右信息 -->
      <div class="dish-layout">
        <div class="dish-photo"><img :src="assetUrl(dish.image)" :alt="dish.name"></div>
        <div class="dish-detail">
          <h2>{{ dish.name }}</h2>
          <div class="price">¥ {{ Number(dish.price).toFixed(0) }} <small>/ 份</small></div>
          <div class="rate-row">
            <RatingStars :model-value="dish.avgRating" :size="15" />
            <b>{{ ratingText(dish.avgRating) }}</b>
            <span>· {{ dish.reviewCount }} 条评价</span>
          </div>
          <p class="desc">{{ dish.description }}</p>
          <div class="facts">
            <div class="fact"><span class="k">所属档口</span><router-link :to="`/stall/${dish.stallId}`">{{ stallName }}</router-link></div>
            <div class="fact"><span class="k">位置</span><span>{{ stallLocation }}</span></div>
            <div class="fact"><span class="k">上架状态</span><span :style="{ color: dish.status ? 'var(--color-sage)' : 'var(--color-ink-35)' }">● {{ dish.status ? '在售' : '已下架' }}</span></div>
          </div>
          <button class="btn-soft write-btn" @click="openReviewForm">✎ &nbsp; 写点评</button>
        </div>
      </div>

      <!-- 写点评表单（弹层） -->
      <div v-if="showForm" class="modal-mask" @click.self="showForm = false">
        <div class="modal card">
          <div class="modal-head"><h3>写下你的评价</h3><button class="btn-ghost" @click="showForm = false">✕</button></div>
          <div class="form-row">
            <label>评分</label>
            <div class="star-picker">
              <RatingStars v-model="form.rating" :readonly="false" :size="26" />
              <span>{{ form.rating ? `${form.rating} 星` : '点击星星打分' }}</span>
            </div>
          </div>
          <div class="form-row">
            <label>点评内容</label>
            <textarea v-model="form.content" class="gentle-input" placeholder="味道怎么样？分量足不足？排队久不久？"></textarea>
          </div>
          <div class="modal-actions">
            <button class="btn-ghost" @click="showForm = false">取消</button>
            <button class="btn-soft" :disabled="submitting" @click="submitReview">{{ submitting ? '提交中…' : '发布点评' }}</button>
          </div>
        </div>
      </div>

      <!-- 点评列表 -->
      <div class="reviews">
        <div class="section-head"><h3>大家怎么说</h3><small>共 {{ dish.reviewCount }} 条真实点评</small></div>
        <div v-if="dish.reviews.length === 0" class="empty-state">还没有人点评，来抢第一条吧</div>
        <div v-else class="review-list">
          <div v-for="r in dish.reviews" :key="r.id" class="review-card card">
            <div class="top">
              <div class="avatar" :style="{ background: avatarBg(r.nickname) }">{{ r.nickname.slice(0, 1) }}</div>
              <span class="nick">{{ r.nickname }}</span>
              <RatingStars :model-value="r.rating" :size="12" />
              <span class="time">{{ relativeTime(r.createTime) }}</span>
              <button v-if="userStore.user?.id === r.userId" class="del-btn" @click="onDelete(r.id)" title="删除我的点评">删除</button>
            </div>
            <div class="txt">{{ r.content }}</div>
            <div v-if="r.reply" class="reply"><b>档口回复：</b>{{ r.reply }}</div>
          </div>
        </div>
      </div>
    </div>
  </StudentLayout>
</template>

<script setup>
/**
 * P3 菜品详情 + 点评（核心页）：
 * - 菜品大图 + 信息 + 点评列表 + 档口管理员回复展示
 * - 未登录点击写点评 → 提示并跳转登录页
 * - 仅点评作者本人可见「删除」按钮（与后端权限底线一致）
 */
import { ref, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import StudentLayout from '../../components/StudentLayout.vue'
import RatingStars from '../../components/RatingStars.vue'
import { apiGetDish, apiGetStall, apiAddReview, apiDeleteReview } from '../../api'
import { useUserStore } from '../../store/user'
import { showToast } from '../../utils/toast'
import { assetUrl, ratingText, relativeTime } from '../../utils/format'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const dish = ref(null)
const stallName = ref('')
const stallLocation = ref('')
const loading = ref(true)
const showForm = ref(false)
const submitting = ref(false)
const form = reactive({ rating: 0, content: '' })

const avatarBgs = ['rgba(212,165,165,0.22)', 'rgba(168,197,184,0.25)', 'rgba(232,212,184,0.30)', 'rgba(185,176,138,0.22)']
function avatarBg(name) {
  let sum = 0
  for (const ch of name || '') sum += ch.charCodeAt(0)
  return avatarBgs[sum % avatarBgs.length]
}

async function load() {
  loading.value = true
  try {
    dish.value = await apiGetDish(route.params.id)
    const stall = await apiGetStall(dish.value.stallId)
    stallName.value = stall.name
    stallLocation.value = stall.location
  } finally { loading.value = false }
}

function openReviewForm() {
  if (!userStore.isLoggedIn) {
    showToast('请先登录后再点评')
    router.push({ path: '/login', query: { redirect: route.fullPath } })
    return
  }
  form.rating = 0
  form.content = ''
  showForm.value = true
}

async function submitReview() {
  if (!form.rating) return showToast('请先选择 1~5 星评分')
  submitting.value = true
  try {
    await apiAddReview(dish.value.id, { rating: form.rating, content: form.content.trim() })
    showToast('点评发布成功')
    showForm.value = false
    await load()
  } catch (e) { showToast(e.message) } finally { submitting.value = false }
}

async function onDelete(id) {
  try {
    await apiDeleteReview(id)
    showToast('已删除点评')
    await load()
  } catch (e) { showToast(e.message) }
}

watch(() => route.params.id, load, { immediate: true })
</script>

<style scoped>
.dish-layout { display: grid; grid-template-columns: 1.05fr 1fr; gap: 48px; align-items: start; }
.dish-photo { height: 440px; border-radius: 24px; background: var(--color-sand); overflow: hidden; box-shadow: var(--shadow-card); }
.dish-detail h2 { font-size: 34px; font-weight: 300; line-height: 1.3; margin-bottom: 20px; }
.price { font-size: 26px; font-weight: 500; margin-bottom: 18px; }
.price small { font-size: 14px; color: var(--color-ink-70); font-weight: 400; }
.rate-row { display: flex; align-items: center; gap: 10px; margin-bottom: 22px; font-size: 13px; color: var(--color-ink-70); }
.rate-row b { font-size: 16px; color: var(--color-ink); }
.desc { font-size: 14px; color: var(--color-ink-70); line-height: 1.9; margin-bottom: 28px; }
.facts { display: flex; flex-direction: column; gap: 14px; margin-bottom: 32px; }
.fact { display: flex; align-items: center; gap: 12px; font-size: 13px; color: var(--color-ink-70); }
.fact .k { width: 64px; color: var(--color-ink-35); flex: 0 0 64px; }
.fact a:hover { color: var(--color-ink); }
.write-btn { height: 48px; width: 100%; font-size: 15px; }

.reviews { margin-top: 64px; }
.review-list { display: flex; flex-direction: column; gap: 16px; }
.review-card { padding: 22px 24px; border-radius: 20px; }
.review-card .top { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
.avatar { width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 500; flex: 0 0 36px; }
.nick { font-size: 14px; font-weight: 500; }
.time { font-size: 12px; color: var(--color-ink-35); margin-left: auto; }
.del-btn { font-size: 12px; color: var(--color-ink-35); background: none; border: none; padding: 4px 6px; }
.del-btn:hover { color: var(--color-blush); }
.txt { font-size: 14px; color: var(--color-ink-70); line-height: 1.8; }
.reply { margin-top: 14px; background: rgba(232,212,184,0.16); border-radius: 12px; padding: 12px 16px; font-size: 13px; color: var(--color-ink-70); line-height: 1.7; }
.reply b { color: var(--color-ink); font-weight: 500; }

/* 弹层 */
.modal-mask { position: fixed; inset: 0; background: rgba(61,74,92,0.28); display: flex; align-items: center; justify-content: center; z-index: 500; padding: 20px; }
.modal { width: 100%; max-width: 480px; padding: 28px; }
.modal-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; }
.modal-head h3 { font-size: 20px; font-weight: 500; }
.form-row { margin-bottom: 20px; }
.form-row label { display: block; font-size: 13px; color: var(--color-ink-70); margin-bottom: 10px; }
.star-picker { display: flex; align-items: center; gap: 12px; }
.star-picker span { font-size: 13px; color: var(--color-ink-35); }
.modal-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 8px; }

@media (max-width: 767px) {
  .dish-layout { grid-template-columns: 1fr; gap: 24px; }
  .dish-photo { height: 300px; border-radius: 20px; }
  .dish-detail h2 { font-size: 26px; }
  .reviews { margin-top: 40px; }
  .review-card { padding: 18px; }
  .review-card .top { flex-wrap: wrap; gap: 8px; }
  .time { font-size: 11px; }
}
</style>
