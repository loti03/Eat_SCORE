<template>
  <AdminLayout>
    <h2 class="page-title">数据概览</h2>
    <div v-if="loading" class="loading-state">正在加载统计数据…</div>
    <template v-else-if="overview">
      <!-- 统计卡片：数字全部来自后端 SQL 聚合接口 -->
      <div class="stat-grid">
        <div class="stat-card card"><div class="num">{{ overview.userCount.toLocaleString('zh-CN') }}</div><div class="lbl">注册用户</div><div class="trend">全部角色</div></div>
        <div class="stat-card card"><div class="num">{{ overview.reviewCount.toLocaleString('zh-CN') }}</div><div class="lbl">点评总数</div><div class="trend">真实学生评价</div></div>
        <div class="stat-card card"><div class="num">{{ overview.stallCount }}</div><div class="lbl">在营档口</div><div class="trend">全部正常</div></div>
        <div class="stat-card card"><div class="num">{{ overview.dishCount }}</div><div class="lbl">上架菜品</div><div class="trend">覆盖 {{ overview.stallCount }} 档口</div></div>
      </div>

      <!-- 图表区：复刻效果图点评趋势 + 评分分布 -->
      <div class="chart-grid">
        <div class="chart-card card">
          <h3>点评趋势（近 7 日）</h3>
          <div class="bars">
            <div v-for="row in dashboard?.reviewTrend || []" :key="row.date" class="bar-col" :title="`${row.date}：${row.count} 条`">
              <div class="bar" :class="{ s: row.count >= trendMax * 0.7 }" :style="{ height: trendHeight(row.count) }"></div>
              <span>{{ row.date.slice(5) }}</span>
            </div>
          </div>
        </div>
        <div class="chart-card card">
          <h3>评分分布</h3>
          <div class="dist">
            <div v-for="row in dashboard?.ratingDistribution || []" :key="row.rating" class="dist-row">
              <span class="lab">{{ row.rating }} 星</span>
              <span class="track"><span class="fill" :class="{ g: row.rating >= 4 }" :style="{ width: distPercent(row.count) }"></span></span>
              <span class="val">{{ distPercent(row.count) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 评分最高档口 Top3（后端 SQL 聚合） -->
      <div class="top-section card">
        <h3>评分最高档口 Top 3</h3>
        <div class="top-list">
          <div v-for="(s, i) in overview.topStalls" :key="s.id" class="top-row">
            <span class="rank">{{ i + 1 }}</span>
            <div><b>{{ s.name }}</b><small>热度 {{ hotText(s.hotValue) }}</small></div>
            <span class="score">{{ ratingText(s.avgRating) }} 分</span>
          </div>
        </div>
      </div>
      <p class="source-note">统计口径：以上数字均由后端 SQL（GROUP BY + COUNT / AVG）聚合计算后返回，前端仅负责展示。</p>
    </template>
  </AdminLayout>
</template>

<script setup>
/**
 * A1 数据概览看板（F08）：
 * - 4 个统计卡片 + 评分最高档口 Top3 来自 /api/admin/overview（后端 SQL 聚合）
 * - 点评趋势与评分分布来自 /api/analytics/dashboard（后端聚合）
 * - 严格复刻效果图 .stat-grid / .chart-grid 视觉规范
 */
import { ref, computed, onMounted } from 'vue'
import AdminLayout from '../../components/AdminLayout.vue'
import { apiGetOverview, apiGetDashboard } from '../../api'
import { ratingText, hotText } from '../../utils/format'

const overview = ref(null)
const dashboard = ref(null)
const loading = ref(true)

const maxDist = computed(() => Math.max(1, ...(dashboard.value?.ratingDistribution || []).map(r => r.count)))
const distPercent = count => `${Math.round(count / maxDist.value * 100)}%`
const trendMax = computed(() => Math.max(1, ...(dashboard.value?.reviewTrend || []).map(r => r.count)))
const trendHeight = count => `${Math.max(8, count / trendMax.value * 100)}%`

onMounted(async () => {
  try {
    const [ov, dash] = await Promise.all([apiGetOverview(), apiGetDashboard()])
    overview.value = ov
    dashboard.value = dash
  } finally { loading.value = false }
})
</script>

<style scoped>
.page-title { font-size: 26px; font-weight: 400; margin-bottom: 24px; }
.stat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 22px; }
.stat-card { padding: 22px; }
.stat-card .num { font-size: 34px; font-weight: 300; line-height: 1.2; }
.stat-card .lbl { font-size: 12px; color: var(--color-ink-70); margin-top: 8px; }
.stat-card .trend { font-size: 11px; color: var(--color-sage); margin-top: 10px; }
.chart-grid { display: grid; grid-template-columns: 1.2fr 1fr; gap: 16px; }
.chart-card { padding: 22px 24px; }
.chart-card h3, .top-section h3 { font-size: 14px; font-weight: 500; margin-bottom: 20px; }
.bars { height: 150px; display: flex; align-items: flex-end; gap: 10px; }
.bar-col { flex: 1; height: 100%; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 8px; }
.bar { width: 100%; max-width: 38px; border-radius: 8px 8px 0 0; background: linear-gradient(180deg, var(--color-blush), rgba(212,165,165,0.45)); }
.bar.s { background: linear-gradient(180deg, var(--color-sage), rgba(168,197,184,0.5)); }
.bar-col span { font-size: 10px; color: var(--color-ink-35); }
.dist { display: flex; flex-direction: column; gap: 16px; }
.dist-row { display: flex; align-items: center; gap: 12px; font-size: 12px; color: var(--color-ink-70); }
.dist-row .lab { width: 46px; flex: 0 0 46px; }
.dist-row .track { flex: 1; height: 9px; background: rgba(61,74,92,0.06); border-radius: 999px; overflow: hidden; }
.dist-row .fill { height: 100%; border-radius: 999px; background: var(--color-sand); }
.dist-row .fill.g { background: var(--color-sage); }
.dist-row .val { width: 36px; text-align: right; color: var(--color-ink); }
.top-section { margin-top: 16px; padding: 22px 24px; }
.top-list { display: flex; flex-direction: column; gap: 12px; }
.top-row { display: flex; align-items: center; gap: 16px; padding: 12px 16px; background: var(--color-canvas); border-radius: 14px; }
.top-row .rank { width: 24px; font-size: 16px; font-weight: 500; color: var(--color-blush); }
.top-row b { font-size: 14px; font-weight: 500; }
.top-row small { display: block; font-size: 11px; color: var(--color-ink-35); }
.top-row .score { margin-left: auto; font-size: 15px; font-weight: 500; }
.source-note { font-size: 12px; color: var(--color-ink-35); margin-top: 16px; }
@media (max-width: 900px) { .stat-grid { grid-template-columns: repeat(2, 1fr); } .chart-grid { grid-template-columns: 1fr; } }
</style>
