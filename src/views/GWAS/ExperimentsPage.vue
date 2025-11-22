<template>
  <n-card title="GWAS Data Management ">
    <n-card title="Create Experiment">
      <n-space vertical>
        <n-form
          ref="formRef"
          :model="model"
          label-placement="left"
          require-mark-placement="right-hanging"
          label-width="auto"
          :rules="rules"
          :style="{
            maxWidth: '640px'
          }"
        >
          <n-form-item label="Name" path="name">
            <n-input v-model:value="model.name" placeholder="Input" />
          </n-form-item>
          <n-form-item label="Description" path="description">
            <n-input
              v-model:value="model.description"
              placeholder="Description"
              type="textarea"
              :autosize="{
                minRows: 3,
                maxRows: 5
              }"
            />
          </n-form-item>

          <div style="display: flex; justify-content: flex-end">
            <router-link
              :to="{
                name: 'gwasDataManagement'
              }"
            >
              <n-button round secondary type="tertiary">Cancel</n-button></router-link
            >
            <n-button round type="primary" @click="handleValidateButtonClick"> Create </n-button>
          </div>
        </n-form>
      </n-space>
    </n-card>
  </n-card>
</template>
<script lang="ts" setup>
import { ref, h, onMounted, reactive } from 'vue'
import { ArchiveOutline as ArchiveIcon } from '@vicons/ionicons5'
import { NCard, NSpace, NForm, NFormItem, NInput, NButton, useMessage } from 'naive-ui'
import { useFetch } from '@/composables/fetch'
import { useRouter } from 'vue-router'
import type { FormInst, FormItemRule } from 'naive-ui'
const router = useRouter()
const message = useMessage()
const formRef = ref<FormInst | null>(null)
const nameError = ref(null)
const model = reactive({
  name: '',
  description: ''
})
function handleValidateButtonClick(e: MouseEvent) {
  e.preventDefault()
  formRef.value?.validate(async (errors) => {
    if (!errors) {
      const res = await useFetch('experiment-list-create', 'post', model, {
        'Content-Type': 'application/json'
      })

      if (res.ok) {
        message.success('Success')
        router.push({ name: 'gwasDataManagement' })
      } else {
        message.error('Invalid')
        formRef.value?.validate(
          (errors) => {
            if (errors) {
              console.error(errors)
            }
          },
          (rule) => {
            return rule?.key === 'name'
          }
        )
      }
    } else {
      console.log(errors)
      message.error('Invalid')
    }
  })
}
const rules = {
  name: [
    {
      required: true,
      trigger: ['blur', 'input'],
      message: 'Please input name'
    },
    {
      key: 'name',
      validator: (rule: FormItemRule, value: number) => {
        return true
      },
      message: () => 'The experiment name already exists.'
    }
  ],
  description: {
    required: false
  }
}
</script>
