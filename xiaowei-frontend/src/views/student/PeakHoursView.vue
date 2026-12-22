<template>
  <StudentLayout>
    <div class="container" style="padding-top: 36px;">
      <div class="section-head"><h3>避高峰预报</h3><small>几点去不用排队</small></div>
      <p class="intro">依据历史点评的提交时间分布，推算各时段食堂人流：点评越集中的时段排队越长。选个清爽时段去，省下排队时间。</p>

      <div v-if="loading" class="loading-state">正在分析时段…</div>
      <template v-else>
        <!-- 结论卡片 -->
        <div class="conclusion-grid">
          <div class="conclusion card sage-bg">
            <div class="tag">推荐 · 人少时段</div>
            <div class="time">{{ quietText }}</div>
            <div class="note">历史点评少，出餐快、不用排队</div>
          </div>
          <div class="conclusion card blush-bg">
            <div class="tag">提醒 · 高峰时段</div>
            <div class="time">{{ peakText }}</div>
            <div class="note">点评最集中，建议错峰前往</div>
          </div>
        </div>

        <!-- 时段柱状图 -->
        <div class="chart-card card">
          <div class="chart-head">
            <h4>各时段点评量分布（6:00 – 22:00）</h4>
            <span class="chip sage">绿色 = 人少时段</span>
          </div>
          <div class="chart-scroll">
            <div class="chart">
              <div v-for="h in hours" :key="h.hour" class="col" :title="`${h.hour}:00 · ${h.reviewCount} 条点评`">
                <span class="val">{{ h.reviewCount || '' }}</span>
                <div class="bar" :class="{ quiet: isQuiet(h) }" :style="{ height: barHeight(h.reviewCount) }"></div>
                <span class="x">{{ h.hour }}时</span>
              </div>
            </div>
          </div>
        </div>

        <p class="method">推算逻辑：按点评表 create_time 提取小时并统计点评量（SQL GROUP BY HOUR），营业时段 6:00–22:00 内低于平均值的视为「人少时段」，最高值所在时段为「高峰时段」。</p>
      </template>
    </div>
  </StudentLayout>
</template>

<script setup>
/**
 * P7 避高峰预报（C01 创新功能）：
 * - 数据来自 /api/analytics/peak-hours（按点评 create_time 的小时分布）
 * - 取 6:00–22:00 营业时段，低于平均点评量的时段标为「人少时段」（鼠尾草绿），最高为「高峰时段」
 */
import { ref, computed, onMounted } from 'vue'
import StudentLayout from '../../components/StudentLayout.vue'
import { apiGetPeakHours } from '../../api'

const allHours = ref([])
const loading = ref(true)
const hours = computed(() => allHours.value.filter(h => h.hour >= 6 && h.hour <= 22))
const maxCount = computed(() => Math.max(1, ...hours.value.map(h => h.reviewCount)))
const avgCount = computed(() => {
  const list = hours.value
  return list.length ? list.reduce((s, h) => s + h.reviewCount, 0) / list.length : 0
})
const barHeight = count => `${Math.max(4, (count / maxCount.value) * 100)}%`
const isQuiet = h => h.reviewCount <= avgCount.value && h.reviewCount > 0

// 连续的人少时段（有点评且低于均值）合并成区间文案
const quietText = computed(() => {
  const qs = hours.value.filter(isQuiet).map(h => h.hour)
  if (!qs.length) return '13:00 – 16:00'
  const ranges = []
  let start = qs[0], prev = qs[0]
  for (let i = 1; i < qs.length; i++) {
    if (qs[i] === prev + 1) { prev = qs[i] }
    else { ranges.push([start, prev]); start = prev = qs[i] }
  }
  ranges.push([start, prev])
  const best = ranges.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0]
  return `${best[0]}:00 – ${best[1] + 1}:00`
})
const peakText = computed(() => {
  const peak = [...hours.value].sort((a, b) => b.reviewCount - a.reviewCount)[0]
  return peak ? `${peak.hour}:00 – ${peak.hour + 1}:00` : '12:00 – 13:00'
})

onMounted(async () => {
  try { allHours.value = await apiGetPeakHours() } finally { loading.value = false }
})
</script>

<style scoped>
.intro { font-size: 13px; color: var(--color-ink-70); line-height: 1.8; margin-bottom: 28px; max-width: 760px; }
.conclusion-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; }
.conclusion { padding: 24px 28px; border-radius: 20px; }
.sage-bg { background: rgba(168,197,184,0.18); }
.blush-bg { background: rgba(212,165,165,0.16); }
.conclusion .tag { font-size: 12px; font-weight: 500; color: var(--color-ink-70); margin-bottom: 10px; }
.conclusion .time { font-size: 26px; font-weight: 300; margin-bottom: 6px; }
.conclusion .note { font-size: 12px; color: var(--color-ink-70); }
.chart-card { padding: 24px 28px; }
.chart-head { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-bottom: 24px; }
.chart-head h4 { font-size: 14px; font-weight: 500; }
.chart-scroll { overflow-x: auto; }
.chart { height: 220px; display: flex; align-items: flex-end; gap: 10px; min-width: 620px; }
.col { flex: 1; height: 100%; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 6px; }
.col .val { font-size: 10px; color: var(--color-ink-35); height: 14px; }
.col .bar { width: 100%; max-width: 28px; border-radius: 8px 8px 0 0; background: linear-gradient(180deg, var(--color-blush), rgba(212,165,165,0.45)); min-height: 3px; }
.col .bar.quiet { background: linear-gradient(180deg, var(--color-sage), rgba(168,197,184,0.5)); }
.col .x { font-size: 10px; color: var(--color-ink-35); white-space: nowrap; }
.method { font-size: 12px; color: var(--color-ink-35); line-height: 1.8; margin-top: 20px; }
@media (max-width: 767px) {
  .conclusion-grid { grid-template-columns: 1fr; gap: 12px; }
  .conclusion { padding: 18px 20px; }
  .conclusion .time { font-size: 22px; }
  .chart-card { padding: 20px 16px; }
}
</style>
