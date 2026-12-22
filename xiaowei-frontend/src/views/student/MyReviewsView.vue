<template>
  <StudentLayout>
    <div class="container" style="padding-top: 36px;">
      <div class="section-head"><h3>我的点评</h3><small>共 {{ reviews.length }} 条</small></div>

      <div v-if="!userStore.isLoggedIn" class="empty-state">
        <div class="icon">◌</div>
        <div style="margin-bottom: 20px;">登录后即可查看和管理自己的点评</div>
        <router-link to="/login" class="btn-soft">去登录</router-link>
      </div>
      <div v-else-if="loading" class="loading-state">正在加载…</div>
      <div v-else-if="reviews.length === 0" class="empty-state">
        <div class="icon">✎</div><div>还没有发表过点评，去逛逛食堂吧</div>
      </div>
      <div v-else class="review-list">
        <div v-for="r in reviews" :key="r.id" class="review-item card">
          <router-link :to="`/dish/${r.dishId}`" class="thumb"><img :src="assetUrl(r.dishImage)" :alt="r.dishName"></router-link>
          <div class="content">
            <div class="top">
              <router-link :to="`/dish/${r.dishId}`" class="dish-name">{{ r.dishName }}</router-link>
              <span class="time">{{ relativeTime(r.createTime) }}</span>
            </div>
            <RatingStars :model-value="r.rating" :size="12" />
            <p class="txt">{{ r.content }}</p>
            <div v-if="r.reply" class="reply"><b>档口回复：</b>{{ r.reply }}</div>
            <div class="actions"><button class="del-btn" @click="onDelete(r.id)">删除这条点评</button></div>
          </div>
        </div>
      </div>
    </div>
  </StudentLayout>
</template>

<script setup>
/**
 * P4 我的点评管理：
 * - 展示当前登录用户发表的全部点评（含对应菜品缩略图）
 * - 仅作者本人可删除自己的点评（后端也会二次校验）
 */
import { ref, watch } from 'vue'
import StudentLayout from '../../components/StudentLayout.vue'
import RatingStars from '../../components/RatingStars.vue'
import { apiGetMyReviews, apiDeleteReview } from '../../api'
import { useUserStore } from '../../store/user'
import { showToast } from '../../utils/toast'
import { assetUrl, relativeTime } from '../../utils/format'

const userStore = useUserStore()
const reviews = ref([])
const loading = ref(false)

async function load() {
  if (!userStore.isLoggedIn) { reviews.value = []; return }
  loading.value = true
  try { reviews.value = await apiGetMyReviews() } finally { loading.value = false }
}
async function onDelete(id) {
  try {
    await apiDeleteReview(id)
    showToast('已删除点评')
    await load()
  } catch (e) { showToast(e.message) }
}
watch(() => userStore.isLoggedIn, load, { immediate: true })
</script>

<style scoped>
.review-list { display: flex; flex-direction: column; gap: 16px; }
.review-item { display: flex; gap: 20px; padding: 16px; }
.thumb { width: 120px; height: 120px; flex: 0 0 120px; border-radius: 16px; background: var(--color-sand); overflow: hidden; }
.content { flex: 1; min-width: 0; padding: 4px 8px 4px 0; }
.top { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 6px; gap: 8px; }
.dish-name { font-size: 16px; font-weight: 500; }
.dish-name:hover { color: var(--color-blush); }
.time { font-size: 12px; color: var(--color-ink-35); }
.txt { font-size: 14px; color: var(--color-ink-70); line-height: 1.8; margin: 10px 0; }
.reply { background: rgba(232,212,184,0.16); border-radius: 12px; padding: 10px 14px; font-size: 12px; color: var(--color-ink-70); margin-bottom: 10px; }
.reply b { font-weight: 500; color: var(--color-ink); }
.actions { display: flex; justify-content: flex-end; }
.del-btn { background: none; border: none; font-size: 12px; color: var(--color-ink-35); }
.del-btn:hover { color: var(--color-blush); }
@media (max-width: 767px) {
  .review-item { gap: 14px; padding: 12px; }
  .thumb { width: 84px; height: 84px; flex: 0 0 84px; }
  .dish-name { font-size: 15px; }
  .txt { font-size: 13px; }
}
</style>
