<template>
  <n-config-provider :theme-overrides="themeOverrides">
    <n-notification-provider>
      <n-message-provider>
        <RouterView />
      </n-message-provider>
    </n-notification-provider>
  </n-config-provider>
</template>
<script setup lang="ts">
import { onBeforeMount } from 'vue'
import { RouterView } from 'vue-router'
import { NConfigProvider, NMessageProvider, NNotificationProvider } from 'naive-ui'
import type { GlobalThemeOverrides } from 'naive-ui'
import { useAuthStore } from '@/stores/AuthStore'
import 'vfonts/Roboto.css'

import { useRecaptchaProvider } from 'vue-recaptcha'
useRecaptchaProvider()
const authStore = useAuthStore()
const themeOverrides: GlobalThemeOverrides = { common: {} }
onBeforeMount(() => {
  authStore.verifyAuth()
})
</script>
