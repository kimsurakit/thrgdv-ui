<template>
  <div class="flex h-screen flex-1 flex-col justify-center px-6 py-12 lg:px-8">
    <n-result
      status="success"
      title="Thank you for registering."
      description="Please check your email inbox and follow the activation link to activate your account."
    >
      <template #footer>
        <n-button type="info" @click="goHome">back to the homepage</n-button>
      </template>
    </n-result>
  </div>
</template>
<script lang="ts" setup>
import { ref } from 'vue'
import imgUrl from '@/assets/logo2.png'

import { NCard, NH1, NH2, NSpace, NText, NButton, NResult } from 'naive-ui'
import { useRouter } from 'vue-router'
const router = useRouter()
function goHome() {
  router.push('/')
}
</script>
