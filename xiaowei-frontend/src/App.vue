<template>
  <router-view />
  <div v-if="toastState.visible" class="toast">{{ toastState.message }}</div>
</template>

<script setup>
/**
 * 根组件：只负责挂载路由视图与全局轻提示条。
 * 学生端与管理端各自通过布局组件（StudentLayout / AdminLayout）包裹页面。
 */
import { toastState } from './utils/toast'
</script>
