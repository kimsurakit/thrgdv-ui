<template>
  <div class="flex h-screen flex-1 flex-col justify-center px-6 py-12 lg:px-8">
    <n-result
      status="info"
      title="Your account approval is pending."
      description="Please await confirmation from the administrator."
    >
      <template #footer>
        <n-button type="info" @click="goHome">back to the homepage</n-button>
      </template>
    </n-result>
  </div>
</template>
<script lang="ts" setup>
import { NButton, NResult } from 'naive-ui'
import { useRouter } from 'vue-router'
const router = useRouter()
function goHome() {
  router.push('/')
}
</script>
