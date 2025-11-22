<template>
  <div class="flex h-screen flex-1 flex-col justify-center px-6 py-12 lg:px-8">
    <n-result
      status="warning"
      title="Activate Your Account to Allow Admin Approval and Access."
      description="Please check your email inbox and follow the activation link to activate your
            account."
    >
      <template #footer>
        <n-space justify="center">
          <n-button type="info" @click="goHome">back to the homepage</n-button>
        </n-space>
      </template>
    </n-result>
  </div>
</template>
<script lang="ts" setup>
import { ref } from 'vue'
import imgUrl from '@/assets/logo2.png'
import { MailOutline } from '@vicons/ionicons5'
import { NCard, NH1, NIcon, NSpace, NButton, NResult } from 'naive-ui'
import { useRouter } from 'vue-router'
const router = useRouter()
function goHome() {
  router.push('/')
}
</script>
