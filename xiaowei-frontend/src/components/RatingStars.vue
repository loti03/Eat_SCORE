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

import { computed, ref } from 'vue'

const props = defineProps({
  modelValue: { type: Number, default: 0 },
  readonly: { type: Boolean, default: true },
  size: { type: Number, default: 12 }
})
const emit = defineEmits(['update:modelValue'])
const hoverValue = ref(0)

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
