<template>
  <span class="stars" :class="{ interactive: !readonly }" :style="{ fontSize: size + 'px' }">
    <span
      v-for="n in 5"
      :key="n"
      class="star"
      :class="n <= displayValue ? 'on' : 'off'"
      @mouseenter="!readonly && (hoverValue = n)"
      @mouseleave="!readonly && (hoverValue = 0)"
      @click="!readonly && choose(n)"
    >★</span>
  </span>
</template>

<script setup>
/**
 * 自写 CSS 星级组件（不用第三方库）：
 * - readonly 时仅展示，按 modelValue 四舍五入点亮实心星
 * - 非 readonly 时支持鼠标悬停预览与点击评分（1~5 星）
 * props: modelValue(当前分数), readonly(是否只读), size(星号字号)
 * emits: update:modelValue
 */
import { computed, ref } from 'vue'

const props = defineProps({
  modelValue: { type: Number, default: 0 },
  readonly: { type: Boolean, default: true },
  size: { type: Number, default: 12 }
})
const emit = defineEmits(['update:modelValue'])
const hoverValue = ref(0)

// 悬停时优先显示预览值，否则显示实际评分（四舍五入到整星）
const displayValue = computed(() =>
  hoverValue.value || Math.round(props.modelValue || 0)
)

function choose(n) {
  emit('update:modelValue', n)
}
</script>

<style scoped>
.stars { display: inline-flex; gap: 1px; line-height: 1; vertical-align: middle; }
.star { transition: color 180ms ease, transform 180ms ease; }
.star.on { color: var(--color-star); }
.star.off { color: rgba(61,74,92,0.16); }
.interactive .star { cursor: pointer; }
.interactive .star:hover { transform: scale(1.18); }
</style>
