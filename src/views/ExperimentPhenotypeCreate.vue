<template>
  <n-card title="Phenotype Data Management">
    <n-card title="Create Experiment">
      <n-space vertical>
        <n-spin :show="loading">
          <n-form
            :disabled="loading"
            ref="formRef"
            :rules="rules"
            :model="model"
            require-mark-placement="right-hanging"
            label-width="auto"
            :style="{
              maxWidth: '780px'
            }"
          >
            <n-form-item label="Name" path="name">
              <n-input v-model:value="model.name" placeholder="Input" />
            </n-form-item>
            <n-form-item label="Data collecting date" path="date">
              <n-date-picker
                v-model:formatted-value="model.date"
                type="year"
                clearable
                value-format="yyyy"
              />
            </n-form-item>
            <n-form-item label="Location of data collecting site" path="location">
              <n-input v-model:value="model.location" placeholder="Input" />
            </n-form-item>
            <n-form-item label="Description" path="textareaValue">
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

            <n-form-item label="Upload files" path="upload">
              <n-card title="Phenotype data form" size="small">
                <li class="flex w-80 items-center justify-between py-4 pl-4 pr-5 text-sm leading-6">
                  <div class="flex w-0 flex-1 items-center">
                    <svg
                      class="h-5 w-5 flex-shrink-0 text-gray-400"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        fill-rule="evenodd"
                        d="M15.621 4.379a3 3 0 00-4.242 0l-7 7a3 3 0 004.241 4.243h.001l.497-.5a.75.75 0 011.064 1.057l-.498.501-.002.002a4.5 4.5 0 01-6.364-6.364l7-7a4.5 4.5 0 016.368 6.36l-3.455 3.553A2.625 2.625 0 119.52 9.52l3.45-3.451a.75.75 0 111.061 1.06l-3.45 3.451a1.125 1.125 0 001.587 1.595l3.454-3.553a3 3 0 000-4.242z"
                        clip-rule="evenodd"
                      />
                    </svg>
                    <div class="ml-4 flex min-w-0 flex-1 gap-2">
                      <span class="truncate font-medium">Phenotype metadata</span>
                    </div>
                  </div>
                  <div class="ml-4 flex-shrink-0">
                    <a
                      :href="`${endpoint}/file/GWAS300_pheno_metadata.xlsx`"
                      class="font-medium text-indigo-600 hover:text-indigo-500"
                      >Download</a
                    >
                  </div>
                </li>
                <li class="flex w-80 items-center justify-between py-4 pl-4 pr-5 text-sm leading-6">
                  <div class="flex w-0 flex-1 items-center">
                    <svg
                      class="h-5 w-5 flex-shrink-0 text-gray-400"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        fill-rule="evenodd"
                        d="M15.621 4.379a3 3 0 00-4.242 0l-7 7a3 3 0 004.241 4.243h.001l.497-.5a.75.75 0 011.064 1.057l-.498.501-.002.002a4.5 4.5 0 01-6.364-6.364l7-7a4.5 4.5 0 016.368 6.36l-3.455 3.553A2.625 2.625 0 119.52 9.52l3.45-3.451a.75.75 0 111.061 1.06l-3.45 3.451a1.125 1.125 0 001.587 1.595l3.454-3.553a3 3 0 000-4.242z"
                        clip-rule="evenodd"
                      />
                    </svg>
                    <div class="ml-4 flex min-w-0 flex-1 gap-2">
                      <span class="truncate font-medium">Phenotype data form </span>
                    </div>
                  </div>
                  <div class="ml-4 flex-shrink-0">
                    <a
                      :href="`${endpoint}/file/GWAS300_pheno_form.xlsx`"
                      class="font-medium text-indigo-600 hover:text-indigo-500"
                      >Download</a
                    >
                  </div>
                </li>
                <n-upload
                  directory-dnd
                  :default-upload="false"
                  action="experiment-phenotype-list-create"
                  name="file"
                  :max="1"
                  :multiple="false"
                  :data="{
                    name: model.name ? model.name : '',
                    date: model.date ? model.date : '',
                    location: model.location ? model.location : '',
                    description: model.description ? model.description : ''
                  }"
                  :custom-request="customRequest"
                  :on-finish="
                    () => {
                      router.push({
                        name: 'phenotypeDataManage'
                      })
                    }
                  "
                  ref="upload"
                >
                  <n-button>Upload File</n-button>
                </n-upload>
              </n-card>
            </n-form-item>
            <div style="display: flex; justify-content: flex-end">
              <n-button round type="primary" @click="handleValidateButtonClick">
                Validate
              </n-button>
            </div>
          </n-form>
        </n-spin>
      </n-space>
    </n-card>
  </n-card>
</template>
<script lang="ts" setup>
import { ref, h, onMounted, reactive } from 'vue'
import { ArchiveOutline as ArchiveIcon } from '@vicons/ionicons5'
import {
  NCard,
  NSpace,
  NForm,
  NFormItem,
  NInput,
  NButton,
  useMessage,
  NUpload,
  NDatePicker,
  NSpin
} from 'naive-ui'
import { useFetch } from '@/composables/fetch'
import { useRouter } from 'vue-router'
import type {
  UploadInst,
  UploadCustomRequestOptions,
  FormValidationError,
  FormInst
} from 'naive-ui'
import axios from 'axios'
const endpoint = import.meta.env.VITE_ENDPOINT_URL
const loading = ref(false)
const upload = ref<UploadInst | null>(null)
const formRef = ref<FormInst | null>(null)

const router = useRouter()
const message = useMessage()

const model = reactive({
  name: null,
  date: null,
  location: null,
  description: null
})
async function handleValidateButtonClick(e: MouseEvent) {
  e.preventDefault()
  formRef.value?.validate((errors: Array<FormValidationError> | undefined) => {
    if (!errors) {
      upload.value?.submit()
    } else {
      message.error('Invalid')
    }
  })
}
const customRequest = async ({
  file,
  data,
  headers,
  withCredentials,
  action,
  onFinish,
  onError,
  onProgress
}: UploadCustomRequestOptions) => {
  const formData = new FormData()
  loading.value = true

  if (data) {
    Object.keys(data).forEach((key) => {
      formData.append(key, data[key as keyof UploadCustomRequestOptions['data']])
    })
  }
  formData.append('file', file.file as File)
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_ENDPOINT_URL}/${action as string}`,
      formData,
      { withCredentials: true }
    )
    console.log(response)
    message.success('success')
    onFinish()
  } catch (error: any) {
    message.error(error.response.data[0])
  }

  // const res = await useFetch(action as string, 'post', formData)
  // if (res.ok) {
  //   message.success('success')
  //   onFinish()
  // } else {
  //   console.log(res)

  //   message.error('error')
  //   onError()
  // }
  loading.value = false
}

const rules = {
  name: {
    required: true,
    trigger: ['blur', 'input'],
    message: 'Please input name'
  }
}
</script>
