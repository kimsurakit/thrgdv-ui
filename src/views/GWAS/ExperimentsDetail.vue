<template>
  <n-card title="GWAS Data Management ">
    <n-card :title="`Experiment ${name}`">
      <n-space class="m-5">
        <router-link
          :to="{
            name: 'ExperimentsPhenotype',
            params: { id: props.id }
          }"
        >
          <n-button type="primary">Add Phenotype</n-button></router-link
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
const props = defineProps({
  id: {
    type: String,
    required: true
  }
})
import { ref, h, onMounted } from 'vue'
import { useWebSocket } from '@vueuse/core'
import { NCard, NSpin, NSpace, NDataTable, NButton, NPopconfirm, useMessage } from 'naive-ui'
import { useNotification } from 'naive-ui'
import { useFetch } from '@/composables/fetch'
import { useRouter } from 'vue-router'
const router = useRouter()
const notification = useNotification()
const message = useMessage()
const pagination = { pageSize: 10 }
const {
  status,
  data: dataWs,
  send,
  open,
  close
} = useWebSocket(`wss://${import.meta.env.VITE_ENDPOINT}/ws/notifications/${props.id}/`, {
  onMessage(ws, e) {
    const dataJson = JSON.parse(e.data)

    init()
    notification.success({
      content: 'Success',
      meta: dataJson.message,
      duration: 2500,
      keepAliveOnHover: true
    })
  }
})

const data: any = ref([])

const columns: any = [
  {
    title: 'Phenotype',
    key: 'phenotype_display'
  },
  {
    title: 'Record',
    key: 'record',
    align: 'right'
  },

  {
    title: '',
    key: 'actions',
    align: 'center',

    render(row: any) {
      if (row.record) {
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
      } else {
        return h(NSpin, {
          size: 'small'
        })
      }
    }
  }
]
const rowKey = (rowData: any) => {
  return rowData.id
}

const name = ref('')
async function init() {
  const res = await useFetch(`experiment-detail/${props.id}`)
  if (res.ok) {
    name.value = res.data.name
    data.value = [...res.data.gwas_phenotype]
  }
}
async function deletePhenotype(id: any) {
  const res = await useFetch(`experiment-delete/${id}`, 'DELETE')
  console.log(res)

  if (res.ok) {
    message.success('deleted')
  }
}
onMounted(() => {
  init()
})
</script>
