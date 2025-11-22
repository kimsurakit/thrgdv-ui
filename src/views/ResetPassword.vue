<template>
  <div class="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
    <n-card title="Reset Your Password">
      <div class="flex gap-y-4 flex-col">
        <div>Please enter your email address to search for your account.</div>
        <n-input v-model:value="email" type="text" placeholder="email" />
        <n-row :gutter="[0, 24]">
          <n-col :span="24">
            <div class="flex justify-end gap-x-2">
              <router-link
                :to="{
                  name: 'home'
                }"
              >
                <n-button round type="tertiary"> Cancel </n-button></router-link
              >
              <n-button round type="primary" @click="handleValidateButtonClick"> Search </n-button>
            </div>
          </n-col>
        </n-row>
      </div>
    </n-card>
  </div>
</template>
<script lang="ts" setup>
import { ref } from 'vue'
import { NCard, NInput, NButton, NRow, NCol } from 'naive-ui'
import { useRouter } from 'vue-router'
const router = useRouter()
const email = ref('')

async function resetPassword(): Promise<
  { ok: true } | { ok: false; error: 'InvalidJson' | 'RequestFailed' }
> {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_ENDPOINT_URL}/auth/users/reset_password/`,
      {
        credentials: 'include',
        method: 'post',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: email.value })
      }
    )
    if (!response.ok) throw new Error('Not OK!')
    return { ok: true }
  } catch (error) {
    return { ok: false, error: 'RequestFailed' }
  }
}
async function handleValidateButtonClick() {
  if (email.value) {
    const res = await resetPassword()
    console.log(res)

    if (res.ok) {
      router.push({
        name: 'sendResetEmail'
      })
    }
  }
}
</script>
