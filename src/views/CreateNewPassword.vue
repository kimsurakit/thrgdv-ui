<template>
  <div class="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
    <n-card title="Reset your password">
      <div class="flex gap-y-4 flex-col">
        <div>Please go ahead and reset your password.</div>
        <n-form ref="formRef" :model="modelRef" :rules="rules" :disabled="loading">
          <n-grid :cols="16" :x-gap="16">
            <n-gi :span="16" class="mb-4">
              <ul class="list-disc list-inside text-slate-900">
                <li>Your password can’t be too similar to your other personal information.</li>
                <li>Your password must contain at least 8 characters.</li>
                <li>Your password can’t be a commonly used password.</li>
                <li>Your password can’t be entirely numeric.</li>
              </ul>
            </n-gi>

            <n-form-item-gi :span="16" label="Password" path="password">
              <n-input
                type="password"
                v-model:value="modelRef.password"
                show-password-on="click"
                @input="handlePasswordInput"
              />
            </n-form-item-gi>

            <n-form-item-gi
              :span="16"
              ref="rPasswordFormItemRef"
              label="Confirm Password"
              path="re_password"
            >
              <n-input
                type="password"
                v-model:value="modelRef.re_password"
                show-password-on="click"
              />
            </n-form-item-gi>
            <n-form-item-gi :span="16">
              <n-button
                @click.prevent="handleValidateButtonClick"
                type="primary"
                block
                secondary
                strong
                :disabled="loading"
              >
                Create new password
              </n-button>
            </n-form-item-gi>
          </n-grid>
        </n-form>
      </div>
    </n-card>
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
import { ref } from 'vue'

import type { FormInst, FormItemInst, FormItemRule, FormValidationError, FormRules } from 'naive-ui'
import {
  NCard,
  NForm,
  NButton,
  NInput,
  NRow,
  NCol,
  useMessage,
  NFormItemRow,
  NGrid,
  NFormItemGi,
  NGi
} from 'naive-ui'
import { useRouter } from 'vue-router'

interface ModelType {
  password: string | null
  re_password: string | null
}
const router = useRouter()

const modelRef = ref<ModelType>({
  password: '',

  re_password: ''
})
const loading = ref(false)
const rPasswordFormItemRef = ref<FormItemInst | null>(null)
const passwordError: any = ref([])
const rules = {
  password: [
    {
      required: true,
      message: 'password is required',
      trigger: ['input', 'blur']
    },
    {
      key: 'password',
      validator: (rule: FormItemRule, value: number) => {
        return passwordError.value.length === 0
      },
      message: () => passwordError.value.toString()
    }
  ],
  re_password: [
    {
      required: true,
      message: 'Re-entered password is required',
      trigger: ['input', 'blur']
    },
    {
      validator: validatePasswordStartWith,
      message: 'Password is not same as re-entered password!',
      trigger: 'input'
    },
    {
      validator: validatePasswordSame,
      message: 'Password is not same as re-entered password!',
      trigger: ['blur', 'password-input']
    }
  ]
}
function validatePasswordStartWith(rule: FormItemRule, value: string): boolean {
  return (
    !!modelRef.value.password &&
    modelRef.value.password.startsWith(value) &&
    modelRef.value.password.length >= value.length
  )
}
function validatePasswordSame(rule: FormItemRule, value: string): boolean {
  return value === modelRef.value.password
}
async function createNewPassword(): Promise<
  { ok: true } | { ok: false; error: 'InvalidJson' | 'RequestFailed' }
> {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_ENDPOINT_URL}/auth/users/reset_password_confirm/`,
      {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          new_password: modelRef.value.password,
          re_new_password: modelRef.value.re_password,
          uid: props.uid,
          token: props.token
        })
      }
    )
    if (!response.ok) throw new Error('Not OK!')
    return { ok: true }
  } catch (error) {
    return { ok: false, error: 'RequestFailed' }
  }
}
async function handleValidateButtonClick() {
  const res = await createNewPassword()
  console.log(res)

  if (res.ok) {
    router.push({ name: 'resetPasswordResult' })
  }
}
function handlePasswordInput() {
  if (modelRef.value.re_password) {
    rPasswordFormItemRef.value?.validate({ trigger: 'password-input' })
  }
}
</script>
