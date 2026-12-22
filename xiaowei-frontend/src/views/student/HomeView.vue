<template>
  <StudentLayout>
    <!-- Hero：复刻效果图品牌标语与搜索框 -->
    <section class="hero">
      <h2>今天吃什么，一目了然</h2>
      <p>哪个窗口好吃、几点去不用排队，校园食堂助手帮你决定。</p>
      <form class="hero-search" @submit.prevent="onSearch">
        <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M16 16l4 4"/></svg>
        <input ref="searchInput" v-model="keyword" placeholder="搜索档口或菜品名称…" aria-label="搜索">
        <button type="submit" class="go">搜索</button>
      </form>
      <div class="hot-words">
        <span>热门：</span>
        <b v-for="w in hotWords" :key="w" @click="keyword = w; onSearch()">{{ w }}</b>
      </div>
    </section>

    <div class="container">
      <!-- 今日推荐横幅：按实时人气第一名 -->
      <div v-if="feature && !keyword" class="section-head">
        <h3>今日推荐</h3>
        <small>按实时人气排序 &nbsp;›</small>
      </div>
      <router-link v-if="feature && !keyword" :to="`/stall/${feature.id}`" class="feature">
        <img :src="assetUrl(feature.coverImage)" :alt="feature.name">
        <div class="overlay">
          <span class="tag">人气 {{ hotText(feature.hotValue) }} · 全校 TOP 1</span>
          <h4>{{ feature.name }}</h4>
          <p>{{ feature.location }} · {{ feature.description }}<br>当前评分 {{ ratingText(feature.avgRating) }}，{{ feature.reviewCount }} 条真实点评</p>
          <span class="cta">进入档口 &nbsp;→</span>
        </div>
      </router-link>

      <!-- 全部档口 + 楼层筛选 -->
      <div class="section-head">
        <h3>{{ keyword ? `搜索「${keyword}」` : '全部档口' }}</h3>
        <small>共 {{ filteredStalls.length }} 家在营</small>
      </div>
      <div class="chips" style="margin-bottom: 26px;">
        <button class="chip" :class="{ active: floor === '全部' }" @click="floor = '全部'">全部</button>
        <button class="chip" v-for="f in floors" :key="f" :class="{ sage: f === '二楼', active: floor === f }" @click="floor = f">{{ f }}</button>
      </div>

      <div v-if="loading" class="loading-state">正在加载档口…</div>
      <div v-else-if="filteredStalls.length === 0" class="empty-state">
        <div class="icon">◌</div>
        <div>没有找到匹配的档口，换个关键词试试</div>
      </div>
      <div v-else class="stall-grid">
        <StallCard v-for="s in filteredStalls" :key="s.id" :stall="s" />
      </div>
    </div>
  </StudentLayout>
</template>

<script setup>
/**
 * P1 首页 / 档口列表：
 * - 复刻效果图 Hero + 今日推荐横幅 + 楼层筛选 + 档口卡片网格
 * - 支持关键词搜索（档口名/简介）与楼层筛选，按后端返回的人气值排序
 * - 手机端自动切换为单列「左图右信息」卡片布局
 */
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import StudentLayout from '../../components/StudentLayout.vue'
import StallCard from '../../components/StallCard.vue'
import { apiGetStalls } from '../../api'
import { assetUrl, ratingText, hotText } from '../../utils/format'

const route = useRoute()
const stalls = ref([])
const loading = ref(true)
const keyword = ref('')
const floor = ref('全部')
const searchInput = ref(null)
const floors = ['一楼', '二楼', '三楼']
const hotWords = ['麻辣香锅', '兰州牛肉面', '红烧肉盖饭', '珍珠奶茶']

async function load() {
  loading.value = true
  try {
    stalls.value = await apiGetStalls('')
  } finally { loading.value = false }
}
function onSearch() {
  floor.value = '全部'
}

const feature = computed(() => stalls.value[0] || null)
const filteredStalls = computed(() => {
  const kw = keyword.value.trim()
  return stalls.value.filter(s => {
    const matchFloor = floor.value === '全部' || s.location === floor.value
    const matchKw = !kw || s.name.includes(kw) || (s.description || '').includes(kw)
    return matchFloor && matchKw
  })
})

onMounted(async () => {
  await load()
  if (route.query.focus === 'search') {
    await nextTick()
    searchInput.value?.focus()
  }
})
watch(() => route.query.focus, async f => {
  if (f === 'search') { await nextTick(); searchInput.value?.focus() }
})
</script>

<style scoped>
.hero { padding: 72px 48px 56px; text-align: center; }
.hero h2 { font-size: 34px; font-weight: 300; line-height: 1.35; margin-bottom: 16px; }
.hero p { font-size: 16px; color: var(--color-ink-70); margin-bottom: 32px; }
.hero-search {
  max-width: 560px; margin: 0 auto; height: 52px; background: var(--color-card);
  border: 1px solid rgba(61,74,92,0.12); border-radius: 16px;
  display: flex; align-items: center; gap: 12px; padding: 0 20px; box-shadow: var(--shadow-card);
}
.hero-search svg { width: 18px; height: 18px; stroke: var(--color-ink-35); fill: none; stroke-width: 1.8; flex: 0 0 auto; }
.hero-search input { flex: 1; border: none; outline: none; background: transparent; font-size: 15px; min-width: 0; }
.hero-search input::placeholder { color: var(--color-ink-35); }
.hero-search .go { background: var(--color-ink); color: #fff; font-size: 14px; padding: 8px 22px; border-radius: 12px; border: none; }
.hot-words { margin-top: 18px; font-size: 12px; color: var(--color-ink-35); display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
.hot-words b { font-weight: 400; color: var(--color-ink-70); cursor: pointer; }
.hot-words b:hover { color: var(--color-ink); }

.feature {
  height: 280px; border-radius: 24px; overflow: hidden; position: relative;
  margin-bottom: 44px; box-shadow: var(--shadow-card); display: block;
}
.feature img { filter: brightness(0.94); transition: transform 500ms ease; }
.feature:hover img { transform: scale(1.03); }
.feature .overlay {
  position: absolute; inset: 0;
  background: linear-gradient(90deg, rgba(61,74,92,0.62) 0%, rgba(61,74,92,0.08) 65%);
  padding: 40px; display: flex; flex-direction: column; justify-content: center;
}
.feature .tag { font-size: 12px; font-weight: 500; color: var(--color-ink); background: rgba(255,255,255,0.9); padding: 6px 14px; border-radius: 999px; align-self: flex-start; margin-bottom: 18px; }
.feature h4 { font-size: 30px; font-weight: 400; color: #fff; margin-bottom: 12px; }
.feature p { font-size: 14px; color: rgba(255,255,255,0.86); line-height: 1.8; margin-bottom: 22px; }
.feature .cta { display: inline-flex; align-items: center; gap: 8px; font-size: 14px; color: #fff; background: rgba(255,255,255,0.18); padding: 10px 22px; border-radius: 16px; width: max-content; }

.stall-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; }

@media (max-width: 1024px) { .stall-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 767px) {
  .hero { padding: 40px 20px 32px; }
  .hero h2 { font-size: 26px; }
  .hero p { font-size: 14px; margin-bottom: 24px; }
  .feature { height: 220px; margin-bottom: 32px; }
  .feature .overlay { padding: 24px; }
  .feature h4 { font-size: 24px; }
  .feature p { font-size: 12px; margin-bottom: 14px; }
  .stall-grid { grid-template-columns: 1fr; gap: 14px; }
}
</style>
