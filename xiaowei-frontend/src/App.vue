<template>
  <router-view />
  <div v-if="toastState.visible" class="toast">{{ toastState.message }}</div>
</template>

<script setup>

import { toastState } from './utils/toast'
</script>
