<template>
  <div class="flex min-h-full flex-1 flex-col justify-center px-6 py-12 lg:px-8">
    <div class="sm:mx-auto sm:w-full sm:max-w-sm">
      <router-link :to="{ name: 'home' }">
        <img class="mx-auto h-16 w-auto" :src="imgUrl" alt="Your Company" />
      </router-link>
      <h2 class="mt-10 text-center text-2xl font-bold leading-9 tracking-tight text-gray-900">
        {{ title }}
      </h2>
    </div>
    <div class="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
      <n-tabs
        class="card-tabs"
        default-value="signin"
        size="large"
        ref="tabsRef"
        @update:value="handleUpdateValue"
        animated
        justify-content="space-evenly"
      >
        <n-tab-pane name="signin" tab="Sign in">
          <n-form :disabled="loading" ref="formRef" :model="formValue" :rules="rules">
            <n-form-item-row label="Username or e-mail" path="username">
              <n-input
                v-model:value="formValue.username"
                @keydown.enter.prevent="submit"
                placeholder="Username or e-mail"
              />
            </n-form-item-row>
            <n-form-item-row path="password" label="Password">
              <n-input
                v-model:value="formValue.password"
                type="password"
                show-password-on="click"
                @keydown.enter.prevent="submit"
              />
            </n-form-item-row>
          </n-form>
          <n-button
            :disabled="loading"
            @click.prevent="submit"
            attr-type="submit"
            type="primary"
            block
            secondary
            strong
          >
            Sign In
          </n-button>
          <div class="flex items-center justify-center my-5 text-sm">
            <router-link
              :to="{ name: 'resetPassword' }"
              href="#"
              class="font-semibold text-blue-600 hover:text-blue-500"
              >Forgot password?</router-link
            >
          </div>
        </n-tab-pane>
        <n-tab-pane name="signup" tab="Sign up">
          <register-tab />
        </n-tab-pane>
      </n-tabs>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { ref } from 'vue'
import imgUrl from '@/assets/logo2.png'
import { useMessage } from 'naive-ui'
import { NCard, NForm, NTabs, NTabPane, NButton, NFormItemRow, NInput } from 'naive-ui'
import type { FormRules, FormValidationError, FormInst, TabsInst } from 'naive-ui'
import { useAuthStore } from '@/stores/AuthStore'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import RegisterTab from '@/components/RegisterTab.vue'
const title = ref('Sign In')
const router = useRouter()
const authStore = useAuthStore()
const { isAuthenticated, user } = storeToRefs(authStore)
const { getUser } = authStore
const formRef = ref<FormInst | null>(null)
const message = useMessage()
const tabsRef = ref<TabsInst | null>(null)

const loading = ref(false)
const formValue = ref({
  username: '',
  password: ''
})
const rules: FormRules = {
  username: {
    required: true,
    message: 'Please enter your username or email',
    trigger: 'blur'
  },
  password: {
    required: true,
    message: 'Password is required',
    trigger: 'blur'
  }
}

async function submit() {
  formRef.value?.validate(async (errors: Array<FormValidationError> | undefined) => {
    if (!errors) {
      loading.value = true

      const res = await login()
      if (res.ok) {
        const data = await getUser()
        if (data.ok) {
          isAuthenticated.value = true
          if (user.value.isAdmin) router.push({ name: 'Admin' })
          else router.push({ name: 'home' })
        }
      } else {
        if (res.error === 'NotActive') {
          router.push({ name: 'UserNotActive' })
        } else if (res.error === 'NotApprove') {
          router.push({ name: 'UserNotApprove' })
        }
      }

      loading.value = false
    } else {
      message.error('Invalid')
    }
  })
}

async function login(): Promise<
  | { ok: true; data: any }
  | { ok: false; error: 'InvalidJson' | 'RequestFailed' | 'NotActive' | 'NotApprove' }
> {
  try {
    const response = await fetch(`${import.meta.env.VITE_ENDPOINT_URL}/auth/jwt/create/`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(formValue.value)
    })

    if (!response.ok) {
      const result = await response.json()

      if ('NotActive' in result) {
        return { ok: false, error: 'NotActive' }
      } else if ('NotApprove' in result) {
        return { ok: false, error: 'NotApprove' }
      } else {
        message.error('Invalid')
        throw new Error('Not OK!')
      }
    }

    try {
      const result = await response.json()

      message.success('Valid')

      return { ok: true, data: result }
    } catch (jsonError) {
      message.error('Invalid')
      return { ok: false, error: 'InvalidJson' }
    }
  } catch (error) {
    return { ok: false, error: 'RequestFailed' }
  }
}

function handleUpdateValue() {
  title.value = title.value === 'Sign In' ? 'Sign Up' : 'Sign In'
}
</script>
