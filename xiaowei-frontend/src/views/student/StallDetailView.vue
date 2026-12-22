<template>
  <StudentLayout>
    <div v-if="loading" class="loading-state">正在加载档口…</div>
    <div v-else-if="!stall" class="empty-state">
      <div class="icon">◌</div><div>档口不存在</div>
    </div>
    <div v-else class="container" style="padding-top: 32px;">
      <div class="crumb" style="margin-bottom: 20px;">
        <router-link to="/">首页</router-link> &nbsp;/&nbsp; <b>{{ stall.name }}</b>
      </div>

      <!-- 封面大图 -->
      <div class="stall-hero">
        <img :src="assetUrl(stall.coverImage)" :alt="stall.name">
        <div class="stall-hero-overlay">
          <span class="floor-tag">{{ stall.location }}</span>
          <h2>{{ stall.name }}</h2>
          <div class="hero-rate">
            <RatingStars :model-value="stall.avgRating" :size="14" />
            <b>{{ ratingText(stall.avgRating) }}</b>
            <span>· {{ stall.reviewCount }} 条评价 · 人气 {{ hotText(stall.hotValue) }}</span>
          </div>
        </div>
      </div>

      <!-- 档口信息卡 -->
      <div class="info-card card">
        <p>{{ stall.description }}</p>
        <div class="info-meta">
          <span>位置：<b>{{ stall.location }}</b></span>
          <span>人气值：<b>{{ hotText(stall.hotValue) }}</b></span>
          <span>在售菜品：<b>{{ dishes.length }} 道</b></span>
        </div>
      </div>

      <!-- 菜品列表 -->
      <div class="section-head" style="margin-top: 40px;">
        <h3>全部菜品</h3>
        <div class="dish-search">
          <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M16 16l4 4"/></svg>
          <input v-model="keyword" placeholder="搜索菜品名称…" aria-label="搜索菜品">
        </div>
      </div>
      <div v-if="filteredDishes.length === 0" class="empty-state">该档口暂无匹配菜品</div>
      <div v-else class="dish-list">
        <router-link v-for="d in filteredDishes" :key="d.id" :to="`/dish/${d.id}`" class="dish-row card">
          <div class="dish-pic"><img :src="assetUrl(d.image)" :alt="d.name" loading="lazy"></div>
          <div class="dish-info">
            <div class="dish-name">{{ d.name }}</div>
            <div class="dish-desc">{{ d.description }}</div>
            <div class="dish-bottom">
              <span class="price">¥ {{ Number(d.price).toFixed(0) }}</span>
              <span class="rate"><RatingStars :model-value="d.avgRating" :size="11" /> <b>{{ ratingText(d.avgRating) }}</b> · {{ d.reviewCount }} 条</span>
            </div>
          </div>
        </router-link>
      </div>
    </div>
  </StudentLayout>
</template>

<script setup>
/**
 * P2 档口详情：
 * - 顶部封面大图叠档口名与评分，下方信息卡与菜品列表
 * - 菜品列表支持按名称搜索（F03），点击进入菜品详情 P3
 */
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import StudentLayout from '../../components/StudentLayout.vue'
import RatingStars from '../../components/RatingStars.vue'
import { apiGetStall } from '../../api'
import { assetUrl, ratingText, hotText } from '../../utils/format'

const route = useRoute()
const stall = ref(null)
const loading = ref(true)
const keyword = ref('')

async function load() {
  loading.value = true
  try { stall.value = await apiGetStall(route.params.id) } finally { loading.value = false }
}
const dishes = computed(() => stall.value?.dishes || [])
const filteredDishes = computed(() => {
  const kw = keyword.value.trim()
  return dishes.value.filter(d => !kw || d.name.includes(kw))
})

watch(() => route.params.id, load, { immediate: true })
</script>

<style scoped>
.stall-hero { height: 320px; border-radius: 24px; overflow: hidden; position: relative; margin-bottom: 24px; background: var(--color-sand); }
.stall-hero img { filter: brightness(0.92); }
.stall-hero-overlay {
  position: absolute; inset: 0; padding: 40px;
  background: linear-gradient(0deg, rgba(61,74,92,0.68) 0%, rgba(61,74,92,0.05) 75%);
  display: flex; flex-direction: column; justify-content: flex-end; align-items: flex-start; gap: 10px;
}
.stall-hero-overlay .floor-tag { background: rgba(255,255,255,0.9); }
.stall-hero-overlay h2 { font-size: 34px; font-weight: 400; color: #fff; }
.hero-rate { display: flex; align-items: center; gap: 8px; color: rgba(255,255,255,0.9); font-size: 13px; }
.hero-rate b { font-size: 16px; font-weight: 500; color: #fff; }
.info-card { padding: 24px 28px; }
.info-card p { font-size: 14px; color: var(--color-ink-70); line-height: 1.85; margin-bottom: 16px; }
.info-meta { display: flex; gap: 32px; flex-wrap: wrap; font-size: 12px; color: var(--color-ink-35); padding-top: 16px; border-top: 1px solid var(--color-border); }
.info-meta b { color: var(--color-ink); font-weight: 500; }

.dish-search { display: flex; align-items: center; gap: 8px; height: 38px; background: var(--color-card); border: 1px solid var(--color-border); border-radius: 16px; padding: 0 14px; width: 240px; }
.dish-search svg { width: 15px; height: 15px; stroke: var(--color-ink-35); fill: none; stroke-width: 1.8; }
.dish-search input { border: none; outline: none; background: transparent; font-size: 13px; width: 100%; }
.dish-search input::placeholder { color: var(--color-ink-35); }

.dish-list { display: flex; flex-direction: column; gap: 16px; }
.dish-row { display: flex; gap: 22px; padding: 16px; overflow: hidden; }
.dish-pic { width: 160px; height: 140px; flex: 0 0 160px; border-radius: 16px; background: var(--color-sand); overflow: hidden; }
.dish-info { flex: 1; display: flex; flex-direction: column; padding: 6px 8px 6px 0; min-width: 0; }
.dish-name { font-size: 18px; font-weight: 500; margin-bottom: 8px; }
.dish-desc { font-size: 13px; color: var(--color-ink-70); line-height: 1.75; flex: 1; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.dish-bottom { display: flex; align-items: center; justify-content: space-between; margin-top: 12px; }
.price { font-size: 18px; font-weight: 500; }
.rate { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--color-ink-70); }
.rate b { color: var(--color-ink); font-weight: 500; }

@media (max-width: 767px) {
  .stall-hero { height: 240px; border-radius: 20px; }
  .stall-hero-overlay { padding: 24px; }
  .stall-hero-overlay h2 { font-size: 26px; }
  .hero-rate { font-size: 12px; flex-wrap: wrap; }
  .info-card { padding: 18px 20px; }
  .info-meta { gap: 14px 24px; }
  .dish-search { width: 100%; }
  .section-head { flex-wrap: wrap; gap: 12px; }
  .dish-row { gap: 14px; padding: 12px; }
  .dish-pic { width: 96px; height: 96px; flex: 0 0 96px; }
  .dish-name { font-size: 16px; }
  .dish-desc { font-size: 12px; -webkit-line-clamp: 2; }
  .price { font-size: 16px; }
  .rate { font-size: 11px; }
}
</style>
