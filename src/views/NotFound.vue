<template>
  <div class="flex flex-col justify-center page-container">
    <div class="text-center">
      <n-icon-wrapper :border-radius="10" color="rgb(255, 193, 7)" :size="128">
        <n-icon :size="84" :component="Warning20Filled" />
      </n-icon-wrapper>
    </div>
    <div class="text-center">
      <h1 class="py-5 text-gray-500">Sorry, you do not have permission to access this page</h1>
      <n-button type="info" @click="goHome">back to the homepage</n-button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import Warning20Filled from '@vicons/fluent/Warning20Filled'
import { NButton, NIcon, NIconWrapper } from 'naive-ui'
import { useRouter } from 'vue-router'
const router = useRouter()
function goHome() {
  router.push('/')
}
</script>

<style scoped>
.page-container {
  width: 100%;
  border-radius: 4px;

  height: 100vh;
}
</style>
