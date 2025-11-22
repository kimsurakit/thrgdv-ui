<template>
  <div class="flex h-screen flex-1 flex-col justify-center px-6 py-12 lg:px-8">
    <n-result
      status="success"
      title="Success"
      description="Congratulations! Your account has been successfully activated."
    >
      <template #footer>
        <n-button type="info" @click="goHome">back to the homepage</n-button>
      </template>
    </n-result>
  </div>
</template>
<script lang="ts" setup>
const props = defineProps({
  uid: {
    type: String,
    required: true
  },
  token: {
    type: String,
    required: true
  }
})
import { onMounted } from 'vue'
import { NResult, NButton, NIcon } from 'naive-ui'
import { ArrowBack } from '@vicons/ionicons5'
import { useRouter } from 'vue-router'

const router = useRouter()

function goHome() {
  router.push('/')
}
async function activatUser(): Promise<
  { ok: true } | { ok: false; error: 'InvalidJson' | 'RequestFailed' }
> {
  try {
    const response = await fetch(`${import.meta.env.VITE_ENDPOINT_URL}/auth/users/activation/`, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        uid: props.uid,
        token: props.token
      })
    })
    if (!response.ok) throw new Error('Not OK!')
    return { ok: true }
  } catch (error) {
    return { ok: false, error: 'RequestFailed' }
  }
}
onMounted(async () => {
  const res = await activatUser()
  if (!res.ok) {
    console.log(res)

    router.push({ name: 'NotFound' })
  }
})
</script>
