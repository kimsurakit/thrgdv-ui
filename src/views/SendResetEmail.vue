<template>
  <div class="flex h-screen flex-1 flex-col justify-center px-6 py-12 lg:px-8">
    <n-result
      status="info"
      title="We've sent you an email with a link to reset your password."
      description="Please check your inbox and follow the instructions to reset it."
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
