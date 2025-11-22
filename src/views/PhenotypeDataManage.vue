<template>
  <n-card title="Phenotype Data Management">
    <n-card title="Experiments">
      <n-space class="m-5">
        <router-link
          :to="{
            name: 'experimentPhenotypeCreate'
          }"
        >
          <n-button type="primary">Create Experiment</n-button></router-link
        >
      </n-space>
      <n-space vertical>
        <n-data-table
          :columns="columns"
          :data="data"
          :pagination="pagination"
          :bordered="false"
          :row-key="rowKey"
        />
      </n-space>
    </n-card>
  </n-card>
</template>
<script lang="ts" setup>
import { ref, h, onMounted } from 'vue'
import { ArchiveOutline as ArchiveIcon } from '@vicons/ionicons5'
import {
  NCard,
  NUpload,
  NUploadDragger,
  NP,
  NText,
  NIcon,
  NSpace,
  NSelect,
  NDataTable,
  NSwitch,
  NButton,
  NPopconfirm,
  useMessage
} from 'naive-ui'
import { LockClosed, LockOpen } from '@vicons/ionicons5'
import type { CSSProperties } from 'vue'
import type { UploadFileInfo } from 'naive-ui'
import { useFetch } from '@/composables/fetch'
import { useRouter } from 'vue-router'
const router = useRouter()
const message = useMessage()
const pagination = { pageSize: 10 }
const columns: any = [
  {
    title: 'ID',
    key: 'id'
  },
  {
    title: 'Name',
    key: 'name'
  },
  {
    title: 'Description',
    key: 'description'
  },
  {
    title: 'Created Date',
    key: 'created_date_display'
  },
  {
    title: '',
    key: 'actions',
    align: 'center',

    render(row: any) {
      return h(
        NPopconfirm,
        {
          onPositiveClick: async () => {
            await deletePhenotype(row.id)
            await init()
          }
        },
        {
          default: () => 'Delete',
          trigger: () =>
            h(
              NButton,
              {
                type: 'error',
                strong: true,
                secondary: true,
                size: 'small'
              },
              { default: () => 'Delete' }
            )
        }
      )
    }
  }
]
const rowKey = (rowData: any) => {
  return rowData.id
}
const railStyle = ({ focused, checked }: { focused: boolean; checked: boolean }) => {
  const style: CSSProperties = {}
  if (checked) {
    style.background = '#2080f0'
    if (focused) {
      style.boxShadow = '0 0 0 2px #2080f040'
    }
  } else {
    if (focused) {
      style.boxShadow = '0 0 0 2px #636363'
    }
  }
  return style
}
const data: any = ref([])

const handleFinish = ({ file, event }: { file: UploadFileInfo; event?: ProgressEvent }) => {
  init()
  return file
}

async function init() {
  const res = await useFetch('experiment-phenotype-list-create')
  if (res.ok) data.value = [...res.data]
}
onMounted(() => {
  init()
})
async function deletePhenotype(id: any) {
  const res = await useFetch(`experiment-phenotype-delete/${id}`, 'DELETE')
  console.log(res)

  if (res.ok) {
    message.success('deleted')
  }
}
</script>
