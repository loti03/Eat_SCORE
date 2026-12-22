<template>
  <StudentLayout>
    <div class="container" style="padding-top: 36px;">
      <div class="section-head"><h3>食堂人气榜</h3><small>按热度实时排序</small></div>
      <p class="intro">热度综合「口碑评分 60%」与「点评人气 40%」计算：hotValue = 平均分 × 20 × 0.6 + 点评数 × 2 × 0.4，既奖励好吃，也奖励人气。</p>

      <div v-if="loading" class="loading-state">正在加载榜单…</div>
      <div v-else class="ranking-list">
        <router-link v-for="(s, i) in stalls" :key="s.id" :to="`/stall/${s.id}`" class="rank-row card">
          <span class="rank-no" :class="{ top: i < 3 }">{{ i + 1 }}</span>
          <div class="rank-pic"><img :src="assetUrl(s.coverImage)" :alt="s.name"></div>
          <div class="rank-info">
            <div class="rank-name">{{ s.name }} <span class="floor-tag">{{ s.location }}</span></div>
            <div class="rank-sub">{{ ratingText(s.avgRating) }} 分 · {{ s.reviewCount }} 条评价</div>
            <div class="bar-track"><div class="bar-fill" :style="{ width: barWidth(s.hotValue) }"></div></div>
          </div>
          <div class="rank-hot">{{ hotText(s.hotValue) }}<small>人气</small></div>
        </router-link>
      </div>

      <!-- 可视化数据卡片区（CSS 自绘，数据来自后端聚合接口） -->
      <div v-if="dashboard" class="viz-section">
        <div class="section-head"><h3>数据一览</h3><small>来自平台真实点评统计</small></div>
        <div class="viz-grid">
          <div class="viz-card card">
            <h4>评分分布</h4>
            <div class="dist">
              <div v-for="row in dashboard.ratingDistribution" :key="row.rating" class="dist-row">
                <span class="lab">{{ row.rating }} 星</span>
                <span class="track"><span class="fill" :class="{ g: row.rating >= 4 }" :style="{ width: distPercent(row.count) }"></span></span>
                <span class="val">{{ distPercent(row.count) }}</span>
              </div>
            </div>
          </div>
          <div class="viz-card card">
            <h4>近 7 日点评趋势</h4>
            <div class="bars">
              <div v-for="row in dashboard.reviewTrend" :key="row.date" class="bar-col" :title="`${row.date}：${row.count} 条`">
                <div class="bar" :class="{ s: row.count >= trendMax * 0.7 }" :style="{ height: trendHeight(row.count) }"></div>
                <span>{{ row.date.slice(5) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </StudentLayout>
</template>

<script setup>
/**
 * P6 人气榜 + 可视化：
 * - 排行榜列表按 hotValue 降序，热度条用低饱和藕粉→鼠尾草绿渐变
 * - 评分分布与点评趋势来自 /api/analytics/dashboard 后端聚合接口，前端只做展示
 */
import { ref, computed, onMounted } from 'vue'
import StudentLayout from '../../components/StudentLayout.vue'
import { apiGetHotStalls, apiGetDashboard } from '../../api'
import { assetUrl, ratingText, hotText } from '../../utils/format'

const stalls = ref([])
const dashboard = ref(null)
const loading = ref(true)

const maxHot = computed(() => Math.max(1, ...stalls.value.map(s => s.hotValue)))
const barWidth = v => `${Math.max(8, (v / maxHot.value) * 100)}%`
const maxDist = computed(() => Math.max(1, ...(dashboard.value?.ratingDistribution || []).map(r => r.count)))
const distPercent = count => `${Math.round((count / maxDist.value) * 100)}%`
const trendMax = computed(() => Math.max(1, ...(dashboard.value?.reviewTrend || []).map(r => r.count)))
const trendHeight = count => `${Math.max(8, (count / trendMax.value) * 100)}%`

onMounted(async () => {
  try {
    const [hot, dash] = await Promise.all([apiGetHotStalls(), apiGetDashboard()])
    stalls.value = hot
    dashboard.value = dash
  } finally { loading.value = false }
})
</script>

<style scoped>
.intro { font-size: 13px; color: var(--color-ink-70); line-height: 1.8; margin-bottom: 24px; max-width: 760px; }
.ranking-list { display: flex; flex-direction: column; gap: 14px; }
.rank-row { display: flex; align-items: center; gap: 18px; padding: 14px 20px; }
.rank-no { width: 28px; font-size: 20px; font-weight: 300; color: var(--color-ink-35); text-align: center; flex: 0 0 28px; }
.rank-no.top { color: var(--color-blush); font-weight: 500; }
.rank-pic { width: 68px; height: 68px; flex: 0 0 68px; border-radius: 14px; background: var(--color-sand); overflow: hidden; }
.rank-info { flex: 1; min-width: 0; }
.rank-name { font-size: 16px; font-weight: 500; display: flex; align-items: center; gap: 10px; margin-bottom: 4px; }
.rank-sub { font-size: 12px; color: var(--color-ink-35); margin-bottom: 10px; }
.bar-track { height: 8px; background: rgba(61,74,92,0.06); border-radius: 999px; overflow: hidden; }
.bar-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, var(--color-blush), var(--color-sage)); }
.rank-hot { font-size: 20px; font-weight: 300; text-align: right; min-width: 72px; }
.rank-hot small { display: block; font-size: 11px; color: var(--color-ink-35); font-weight: 400; }

.viz-section { margin-top: 56px; }
.viz-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
.viz-card { padding: 24px; }
.viz-card h4 { font-size: 14px; font-weight: 500; margin-bottom: 22px; }
.dist { display: flex; flex-direction: column; gap: 16px; }
.dist-row { display: flex; align-items: center; gap: 12px; font-size: 12px; color: var(--color-ink-70); }
.dist-row .lab { width: 36px; flex: 0 0 36px; }
.dist-row .track { flex: 1; height: 9px; background: rgba(61,74,92,0.06); border-radius: 999px; overflow: hidden; }
.dist-row .fill { height: 100%; border-radius: 999px; background: var(--color-sand); }
.dist-row .fill.g { background: var(--color-sage); }
.dist-row .val { width: 36px; text-align: right; color: var(--color-ink); }
.bars { height: 150px; display: flex; align-items: flex-end; gap: 10px; }
.bar-col { flex: 1; height: 100%; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 8px; }
.bar { width: 100%; max-width: 36px; border-radius: 8px 8px 0 0; background: linear-gradient(180deg, var(--color-blush), rgba(212,165,165,0.45)); }
.bar.s { background: linear-gradient(180deg, var(--color-sage), rgba(168,197,184,0.5)); }
.bar-col span { font-size: 10px; color: var(--color-ink-35); }

@media (max-width: 767px) {
  .rank-row { gap: 12px; padding: 12px; }
  .rank-pic { width: 56px; height: 56px; flex: 0 0 56px; }
  .rank-name { font-size: 15px; }
  .rank-hot { font-size: 17px; min-width: 56px; }
  .viz-grid { grid-template-columns: 1fr; }
  .viz-card { padding: 20px; }
}
</style>
