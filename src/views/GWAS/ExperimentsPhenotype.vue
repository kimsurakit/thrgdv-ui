<template>
  <n-card title="GWAS Data Management ">
    <n-card :title="`Experiment : ${experiment?.name}`">
      <n-space vertical>
        <n-spin
          :show="loading"
          :style="{
            maxWidth: '640px'
          }"
        >
          <n-form
            ref="formRef"
            label-placement="left"
            :disabled="loading"
            require-mark-placement="right-hanging"
            label-width="auto"
            :style="{
              maxWidth: '640px'
            }"
          >
            <n-form-item label="Description" path="description">
              <n-input
                v-model:value="description"
                placeholder="Textarea"
                type="textarea"
                :autosize="{
                  minRows: 3,
                  maxRows: 5
                }"
              />
            </n-form-item>
            <n-form-item label="Phenotype" path="phenotypeSelect">
              <n-select v-model:value="phenotypeSelect" placeholder="Select" :options="options" />
            </n-form-item>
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
                  <span class="truncate font-medium">GWAS Data template</span>
                </div>
              </div>
              <div class="ml-4 flex-shrink-0">
                <a
                  :href="`${endpoint}/file/GWASdata_template.xlsx`"
                  class="font-medium text-indigo-600 hover:text-indigo-500"
                  >Download</a
                >
              </div>
            </li>
            <n-form-item label="upload" path="upload">
              <n-upload
                directory-dnd
                :default-upload="false"
                action="gwas-phenotype-create"
                name="file"
                :max="1"
                :multiple="false"
                :disabled="phenotypeSelect === null"
                :data="{
                  phenotype: phenotypeSelect ? phenotypeSelect : '',
                  description: description ? description : '',
                  experiment: props.id
                }"
                :custom-request="customRequest"
                :on-finish="
                  () => {
                    router.push({
                      name: 'ExperimentsDetail',
                      params: { id: props.id }
                    })
                  }
                "
                ref="upload"
              >
                <n-upload-dragger>
                  <div style="margin-bottom: 12px">
                    <n-icon size="48" :depth="3">
                      <archive-icon />
                    </n-icon>
                  </div>
                  <n-text style="font-size: 16px">
                    Click or drag a file to this area to upload
                  </n-text>
                </n-upload-dragger>
              </n-upload>
            </n-form-item>

            <div class="flex justify-end gap-x-2">
              <router-link
                :to="{
                  name: 'ExperimentsDetail',
                  params: { id: props.id }
                }"
              >
                <n-button :disabled="loading" round secondary type="tertiary"
                  >Cancel</n-button
                ></router-link
              >
              <n-button :disabled="loading" round type="primary" @click="handleValidateButtonClick">
                Create
              </n-button>
            </div>
          </n-form>
        </n-spin>
      </n-space>
    </n-card>
  </n-card>
</template>
<script lang="ts" setup>
const props = defineProps({
  id: {
    type: String,
    required: true
  }
})
import { ref, h, onMounted } from 'vue'
import { ArchiveOutline as ArchiveIcon } from '@vicons/ionicons5'
import {
  NCard,
  NUpload,
  NUploadDragger,
  NP,
  NSpin,
  NText,
  NIcon,
  NSpace,
  NSelect,
  NSwitch,
  NForm,
  NFormItem,
  NInput,
  NButton,
  useMessage
} from 'naive-ui'

import type { UploadInst } from 'naive-ui'
// import { useFetch } from '@/composables/fetch'
import { useFetch } from '@vueuse/core'
import type { UploadCustomRequestOptions, FormInst } from 'naive-ui'
import { useRouter } from 'vue-router'
const loading = ref(false)
const message = useMessage()
const endpoint = import.meta.env.VITE_ENDPOINT_URL
const formRef = ref<FormInst | null>(null)
const experiment: any = ref(null)
const description = ref(null)
const phenotypeSelect = ref(null)
const upload = ref<UploadInst | null>(null)
const options: any = ref([
  { label: 'Mean tiller number', value: 'TN' },
  { label: 'Plant height', value: 'PTHT' },
  { label: 'Panicle Length', value: 'PNLG' },
  { label: '100-Seed weight', value: 'HHULGRWT' },
  { label: 'Days to heading', value: 'DTHD' },
  { label: 'Seed length', value: 'SL' },
  { label: 'Seed width', value: 'SW' },
  { label: 'Grain length', value: 'GL' },
  { label: 'Grain width', value: 'GW' },
  { label: 'Shoot dry weight', value: 'SDW' },
  { label: 'Maximum root length', value: 'MRL' },
  { label: 'Small lateral root length', value: 'SMLRT' },
  { label: 'Large lateral root length', value: 'LGLRT' },
  { label: 'Root hair length', value: 'RHL' },
  { label: 'Root cross-sectional area', value: 'RXSA' },
  { label: 'Root diameter', value: 'RD' },
  { label: 'Root cortical area', value: 'TCA' },
  { label: 'Aerenchyma area', value: 'AA' },
  { label: 'Stele area', value: 'TSA' },
  { label: 'Number of metaxylem vessels', value: 'MXV' },
  { label: 'Median metaxylem vessel area', value: 'MXA' },
  { label: 'Percent of aerenchyma', value: '%AA' },
  { label: 'Days to 1% heading ', value: 'DTHD1perc' },
  { label: 'Days to 50% heading', value: 'DTHD50perc' },
  { label: 'Days to 100% heading ', value: 'DTHD100perc' },
  { label: 'Leaf pubescence', value: 'LFLPUBES' },
  { label: 'Culm habit', value: 'CULMHAB' },
  { label: 'Flag leaf width', value: 'FLFWD' },
  { label: 'Flag leaf length', value: 'FLFLG' },
  { label: 'Panicles per plant', value: 'PNNB' },
  { label: 'Primary number of branches on panicle', value: 'PBRNB' },
  { label: 'Secondary number of branches on panicle', value: 'SBRNB' },
  { label: 'Seed shattering', value: 'SDSH' },
  { label: 'Total florets per panicle', value: 'FLNBPPN' },
  { label: 'Filled florets per panicle', value: 'FILGRNB' },
  { label: 'Unfilled florets per panicle', value: 'UNFILGRNB' },
  { label: 'Awns', value: 'AWNPLU' },
  { label: 'Hull color', value: 'HULCL' },
  { label: 'Leaf blast disease resistance', value: 'LFBLRS' },
  { label: 'Bacterial leaf blight resistance', value: 'BLBRS' },
  { label: 'Brown plant hopper resistance', value: 'BPHRS' }
])

const router = useRouter()

function handleValidateButtonClick() {
  upload.value?.submit()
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
  loading.value = true

  const formData = new FormData()

  if (data) {
    Object.keys(data).forEach((key) => {
      formData.append(key, data[key as keyof UploadCustomRequestOptions['data']])
    })
  }
  formData.append('file', file.file as File)
  const {
    data: responseData,
    error,
    abort,
    statusCode,
    isFetching,
    isFinished,
    canAbort,
    response,
    execute
  } = await useFetch(`${import.meta.env.VITE_ENDPOINT_URL}/${action as string}/`, {
    updateDataOnError: true
  })
    .post(formData)
    .json()
  // const res = await useFetch(action as string, 'post', formData)
  // if (res.ok) {
  //   message.success('success')
  //   onFinish()
  // } else {
  //   message.error('error')
  // }
  console.log(responseData.value)
  if (statusCode.value === 201) {
    message.success('success')
    onFinish()
  } else {
    message.error(responseData.value[0])
  }
  loading.value = false
}

onMounted(async () => {
  const {
    isFetching,
    error,
    data: experiment
  } = await useFetch(`${import.meta.env.VITE_ENDPOINT_URL}/experiment-detail/${props.id}`).json()

  // const res = await useFetch('experiment-detail/' + props.id)
  if (experiment) {
    const phenotypesExists: any = []
    if (experiment.value) {
      experiment.value['gwas_phenotype'].forEach((element: any) => {
        phenotypesExists.push(element.phenotype)
      })
    }

    options.value.forEach((element: any) => {
      if (phenotypesExists.includes(element.value)) element.disabled = true
    })
  }
})
</script>
