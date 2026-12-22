<template>
  <router-link :to="`/stall/${stall.id}`" class="stall-card card">
    <div class="pic">
      <img :src="assetUrl(stall.coverImage)" :alt="stall.name" loading="lazy">
    </div>
    <div class="body">
      <div class="name-row">
        <span class="name">{{ stall.name }}</span>
        <span class="floor-tag">{{ stall.location }}</span>
      </div>
      <div class="rating">
        <RatingStars :model-value="stall.avgRating" :size="12" />
        <b>{{ ratingText(stall.avgRating) }}</b>
        <span>· {{ stall.reviewCount }} 条评价</span>
      </div>
      <div class="hot">人气 {{ hotText(stall.hotValue) }}</div>
      <div class="meta">{{ stall.description }}</div>
    </div>
  </router-link>
</template>

<script setup>
/**
 * 档口卡片：严格复刻效果图「全部档口」卡片结构（图片 4:5 衬底 + 名称 + 楼层 chip + 星级 + 人气 + 简介）。
 * props: stall - 后端 StallVO（含 coverImage、avgRating、reviewCount、hotValue、location、description）
 */
import RatingStars from './RatingStars.vue'
import { assetUrl, ratingText, hotText } from '../utils/format'

defineProps({ stall: { type: Object, required: true } })
</script>

<style scoped>
.stall-card { display: block; overflow: hidden; }
.stall-card .pic { height: 170px; background: var(--color-sand); overflow: hidden; }
.stall-card .pic img { transition: transform 400ms ease; }
.stall-card:hover .pic img { transform: scale(1.03); }
.stall-card .body { padding: 20px 22px 22px; }
.name-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; gap: 8px; }
.name { font-size: 17px; font-weight: 500; }
.rating { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--color-ink-70); }
.rating b { font-size: 13px; color: var(--color-ink); font-weight: 500; }
.hot { font-size: 11px; color: var(--color-blush); margin-top: 10px; }
.meta {
  font-size: 12px;
  color: var(--color-ink-35);
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--color-border);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
@media (max-width: 767px) {
  .stall-card { display: flex; align-items: stretch; }
  .stall-card .pic { width: 108px; height: auto; min-height: 132px; flex: 0 0 108px; }
  .stall-card .body { padding: 14px 16px; flex: 1; min-width: 0; }
  .name { font-size: 16px; }
  .meta { margin-top: 8px; padding-top: 8px; }
}
</style>
