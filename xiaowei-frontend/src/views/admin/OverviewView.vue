<template>
  <AdminLayout>
    <div class="admin-view">
      <!-- 统一页面标题区 -->
      <div class="admin-page-head">
        <div>
          <h2>数据概览</h2>
          <p class="admin-subtitle">食堂运营与点评数据总览，所有指标由后端聚合统计得出</p>
        </div>
      </div>

      <div v-if="loading" class="admin-panel">
        <div class="admin-state"><span class="state-icon">◌</span><span>正在加载统计数据…</span></div>
      </div>
      <div v-else-if="error" class="admin-panel">
        <div class="admin-state error"><span class="state-icon">!</span><span>统计数据加载失败</span><span class="state-sub">{{ error }}</span></div>
      </div>
      <template v-else-if="overview">
        <!-- 统计卡片：数字全部来自后端 SQL 聚合接口，不加编造趋势 -->
        <div class="stat-grid">
          <div v-for="item in statItems" :key="item.label" class="stat-card admin-panel">
            <div class="stat-label">{{ item.label }}</div>
            <div class="stat-num">{{ item.value }}</div>
            <div class="stat-note">{{ item.note }}</div>
          </div>
        </div>

        <!-- 图表区：体现真实数据，动态计算柱高与条宽 -->
        <div class="chart-grid">
          <!-- 点评趋势柱状图 -->
          <section class="admin-panel chart-panel">
            <div class="admin-panel-head">
              <h3>点评趋势</h3>
              <span class="hint">近 7 日 · 单位：条</span>
            </div>
            <div class="admin-panel-body">
              <div v-if="dashEmpty" class="admin-state"><span class="state-sub">暂无趋势数据</span></div>
              <div v-else class="bar-chart">
                <!-- Y 轴网格与刻度 -->
                <div class="chart-y" aria-hidden="true">
                  <span v-for="t in yTicks" :key="t">{{ t }}</span>
                </div>
                <div class="chart-plot">
                  <div class="grid-lines" aria-hidden="true"><i v-for="t in yTicks" :key="t"></i></div>
                  <div class="bars">
                    <div v-for="row in dashboard?.reviewTrend || []" :key="row.date" class="bar-col">
                      <div class="bar-val">{{ row.count }}</div>
                      <div class="bar-track">
                        <div class="bar-fill" :style="{ height: trendHeight(row.count) }">
                          <span class="bar-tip">{{ row.date }} · {{ row.count }} 条</span>
                        </div>
                      </div>
                      <span class="bar-lab">{{ row.date.slice(5) }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <!-- 评分分布 -->
          <section class="admin-panel chart-panel">
            <div class="admin-panel-head">
              <h3>评分分布</h3>
              <span class="hint">全部点评 · 单位：条</span>
            </div>
            <div class="admin-panel-body">
              <div v-if="dashEmpty" class="admin-state"><span class="state-sub">暂无评分数据</span></div>
              <div v-else class="dist">
                <div v-for="row in dashboard?.ratingDistribution || []" :key="row.rating" class="dist-row">
                  <span class="lab">{{ row.rating }} 星</span>
                  <span class="track"><span class="fill" :class="{ g: row.rating >= 4 }" :style="{ width: distPercent(row.count) }"></span></span>
                  <span class="val">{{ row.count }} 条</span>
                </div>
              </div>
            </div>
          </section>
        </div>

        <!-- 评分最高档口 Top3：细分割线区分，不用灰色圆角块 -->
        <section class="admin-panel top-section">
          <div class="admin-panel-head">
            <h3>评分最高档口</h3>
            <span class="hint">Top 3 · 按平均分排序</span>
          </div>
          <div class="admin-panel-body">
            <div v-if="!overview.topStalls?.length" class="admin-state"><span class="state-sub">暂无档口数据</span></div>
            <div v-else class="top-list">
              <div v-for="(s, i) in overview.topStalls" :key="s.id" class="top-row">
                <span class="rank">{{ String(i + 1).padStart(2, '0') }}</span>
                <div class="top-info"><strong>{{ s.name }}</strong><small>热度 {{ hotText(s.hotValue) }}</small></div>
                <span class="score">{{ ratingText(s.avgRating) }}<small>分</small></span>
              </div>
            </div>
          </div>
        </section>

        <p class="source-note">统计口径：以上数字均由后端 SQL（GROUP BY + COUNT / AVG）聚合计算后返回，前端仅负责展示。</p>
      </template>
    </div>
  </AdminLayout>
</template>

<script setup>
/**
 * A1 数据概览看板（F08 · UI 精修基准页）：
 * - 4 个统计卡片 + 评分最高档口 Top3 来自 /api/admin/overview（后端 SQL 聚合）
 * - 点评趋势与评分分布来自 /api/analytics/dashboard（后端聚合）
 * - 图表柱高、条宽、Y 轴刻度均由真实数据动态计算，不编造趋势与环比
 * - 统一引用 --admin-* Token 与 admin-panel / admin-page-head 基础类
 */
import { ref, computed, onMounted } from 'vue'
import AdminLayout from '../../components/AdminLayout.vue'
import { apiGetOverview, apiGetDashboard } from '../../api'
import { ratingText, hotText } from '../../utils/format'

const overview = ref(null)
const dashboard = ref(null)
const loading = ref(true)
const error = ref('')

/** 统计卡片展示项：标签、值、中性说明（非趋势暗示） */
const statItems = computed(() => {
  const o = overview.value
  if (!o) return []
  return [
    { label: '注册用户', value: o.userCount.toLocaleString('zh-CN'), note: '全部角色' },
    { label: '点评总数', value: o.reviewCount.toLocaleString('zh-CN'), note: '真实学生评价' },
    { label: '在营档口', value: String(o.stallCount), note: '全部正常营业' },
    { label: '上架菜品', value: String(o.dishCount), note: `覆盖 ${o.stallCount} 个档口` }
  ]
})

const trend = computed(() => dashboard.value?.reviewTrend || [])
const maxDist = computed(() => Math.max(1, ...(dashboard.value?.ratingDistribution || []).map(r => r.count)))
const distPercent = count => `${Math.round(count / maxDist.value * 100)}%`
const trendMax = computed(() => Math.max(1, ...trend.value.map(r => r.count)))
/** 柱高按真实最大值归一化，保留最小 6% 便于识别 */
const trendHeight = count => `${Math.max(6, Math.round(count / trendMax.value * 100))}%`
/** Y 轴 3 档刻度：最大值 / 中值 / 0，从上到下，均来自真实数据 */
const yTicks = computed(() => {
  const max = trendMax.value
  return [max, Math.round(max / 2), 0].filter((v, i, a) => a.indexOf(v) === i)
})
const dashEmpty = computed(() => !trend.value.length && !(dashboard.value?.ratingDistribution || []).length)

onMounted(async () => {
  try {
    const [ov, dash] = await Promise.all([apiGetOverview(), apiGetDashboard()])
    overview.value = ov
    dashboard.value = dash
  } catch (e) {
    error.value = e.message || '请稍后重试'
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.stat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--admin-block-gap); margin-bottom: var(--admin-block-gap); }
.stat-card { padding: 22px 24px; }
.stat-label { font-size: var(--admin-fs-body); color: var(--admin-ink-2); }
.stat-num { font-size: var(--admin-fs-stat); font-weight: var(--admin-fw-light); line-height: 1.25; color: var(--admin-ink); margin-top: 12px; }
.stat-note { font-size: var(--admin-fs-caption); color: var(--admin-ink-3); margin-top: 10px; }

.chart-grid { display: grid; grid-template-columns: 1.25fr 1fr; gap: var(--admin-block-gap); margin-bottom: var(--admin-block-gap); }
.chart-panel, .top-section { min-width: 0; }

/* === 柱状图：网格 + 刻度 + 数值 + 悬停详情 === */
.bar-chart { display: flex; gap: 12px; height: 188px; }
.chart-y { display: flex; flex-direction: column; justify-content: space-between; padding: 0 0 24px; font-size: 10px; color: var(--admin-ink-3); text-align: right; width: 26px; flex: 0 0 26px; }
.chart-plot { flex: 1; position: relative; min-width: 0; }
.grid-lines { position: absolute; left: 0; right: 0; top: 0; bottom: 24px; display: flex; flex-direction: column; justify-content: space-between; pointer-events: none; }
.grid-lines i { display: block; height: 1px; background: var(--admin-divider); }
.bars { position: relative; height: 100%; display: flex; align-items: flex-end; gap: 10px; }
.bar-col { flex: 1; height: 100%; display: flex; flex-direction: column; align-items: center; min-width: 0; }
.bar-val { font-size: 10px; color: var(--admin-ink-2); margin-bottom: 5px; height: 14px; }
.bar-track { flex: 1; width: 100%; display: flex; align-items: flex-end; justify-content: center; }
.bar-fill {
  position: relative;
  width: 100%;
  max-width: 34px;
  border-radius: var(--admin-radius-bar) var(--admin-radius-bar) 0 0;
  background: var(--admin-accent-soft);
  border-top: 2px solid var(--admin-accent);
  transition: background 200ms ease, border-color 200ms ease;
}
.bar-col:hover .bar-fill { background: var(--admin-accent); border-top-color: var(--admin-accent-deep); }
.bar-tip {
  position: absolute;
  bottom: calc(100% + 6px);
  left: 50%;
  transform: translateX(-50%);
  padding: 4px 8px;
  border-radius: var(--admin-radius-tip);
  background: var(--admin-ink);
  color: var(--admin-on-accent);
  font-size: 10px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 180ms ease;
  z-index: 2;
}
.bar-col:hover .bar-tip { opacity: 1; }
.bar-lab { font-size: 10px; color: var(--admin-ink-3); margin-top: 8px; height: 16px; }

/* === 评分分布 === */
.dist { display: flex; flex-direction: column; gap: 16px; padding-top: 4px; }
.dist-row { display: flex; align-items: center; gap: 12px; font-size: var(--admin-fs-body); color: var(--admin-ink-2); }
.dist-row .lab { width: 32px; flex: 0 0 32px; }
.dist-row .track { flex: 1; height: 8px; background: var(--admin-surface-subtle); border-radius: var(--admin-radius-pill); overflow: hidden; }
.dist-row .fill { height: 100%; border-radius: var(--admin-radius-pill); background: var(--color-sand); }
.dist-row .fill.g { background: var(--admin-accent); }
.dist-row .val { width: 44px; text-align: right; font-size: var(--admin-fs-caption); color: var(--admin-ink-3); }

/* === 排行榜：细分割线 + 留白 === */
.top-list { display: flex; flex-direction: column; }
.top-row { display: flex; align-items: center; gap: 18px; padding: 14px 0; border-bottom: 1px solid var(--admin-divider); }
.top-row:last-child { border-bottom: none; }
.top-row .rank { width: 28px; font-size: var(--admin-fs-body); font-weight: var(--admin-fw-medium); color: var(--admin-accent); }
.top-info strong { font-size: var(--admin-fs-body); font-weight: var(--admin-fw-medium); color: var(--admin-ink); }
.top-info small { display: block; font-size: var(--admin-fs-caption); color: var(--admin-ink-3); margin-top: 3px; }
.top-row .score { margin-left: auto; font-size: 18px; font-weight: var(--admin-fw-light); color: var(--admin-ink); }
.top-row .score small { font-size: var(--admin-fs-caption); color: var(--admin-ink-3); margin-left: 2px; }

.source-note { font-size: var(--admin-fs-caption); color: var(--admin-ink-3); margin-top: 18px; }

@media (max-width: 1100px) { .stat-grid { grid-template-columns: repeat(2, 1fr); } .chart-grid { grid-template-columns: 1fr; } }
</style>
