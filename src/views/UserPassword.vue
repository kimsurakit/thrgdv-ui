<template>
  <n-grid cols="2 s:2 m:2 l:3 xl:3 2xl:3" responsive="screen">
    <n-grid-item>
      <n-form :label-width="80" :model="formValue" ref="formRef">
        <n-form-item label="New password">
          <n-input
            v-model:value="formValue.new_password"
            type="password"
            show-password-on="click"
          />
        </n-form-item>

        <n-form-item label="Confirm Password">
          <n-input
            v-model:value="formValue.re_new_password"
            type="password"
            show-password-on="click"
          />
        </n-form-item>
        <n-form-item label="Current password">
          <n-input
            v-model:value="formValue.current_password"
            type="password"
            show-password-on="click"
          />
        </n-form-item>

        <div>
          <n-space>
            <n-button type="primary" @click="formSubmit">Save</n-button>
          </n-space>
        </div>
      </n-form>
    </n-grid-item>
  </n-grid>
</template>

<script lang="ts" setup>
import { NForm, NFormItem, NInput, NSpace, NGridItem, NGrid, NButton } from 'naive-ui'
import { reactive, ref } from 'vue'
import { useMessage } from 'naive-ui'

const formRef: any = ref(null)
const message = useMessage()

const formValue = ref({
  new_password: '',
  re_new_password: '',
  current_password: ''
})

async function changePassword(): Promise<
  { ok: true } | { ok: false; error: 'InvalidJson' | 'RequestFailed' | 'NotActive' | 'NotApprove' }
> {
  try {
    const response = await fetch(`${import.meta.env.VITE_ENDPOINT_URL}/auth/users/set_password/`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(formValue.value)
    })
    if (!response.ok) throw new Error('Not OK!')
    try {
      const todo = await response.json()
      console.log(todo)

      return { ok: true }
    } catch (jsonError) {
      return { ok: false, error: 'InvalidJson' }
    }
  } catch (error) {
    return { ok: false, error: 'RequestFailed' }
  }
}

async function formSubmit() {
  const res = await changePassword()
  if (res.ok) {
    message.success('Verification successful')
  } else {
    message.error('Verification failed')
  }
}
</script>
