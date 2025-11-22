<template>
  <n-card title="GWAS Data Management ">
    <n-card title="Experiments">
      <n-space class="m-5">
        <router-link
          :to="{
            name: 'ExperimentsPage'
          }"
        >
          <n-button type="primary">Create Experiment</n-button></router-link
        >
      </n-space>
      <n-space vertical>
        <n-data-table
          :columns="columns"
          :data="data"
          :bordered="false"
          :row-key="rowKey"
          :pagination="pagination"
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
  NButton
} from 'naive-ui'
import { LockClosed, LockOpen } from '@vicons/ionicons5'
import type { CSSProperties } from 'vue'
import type { UploadFileInfo } from 'naive-ui'
import { useFetch } from '@/composables/fetch'
import { useRouter } from 'vue-router'
const router = useRouter()
const pagination = {
  pageSize: 10
}
const value = ref(null)
const upload = ref(null)
const options = [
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
]
const columns = [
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
    title: '',
    key: 'actions',
    render(row: any) {
      return h(
        NButton,
        {
          strong: true,
          tertiary: true,
          size: 'small',
          onClick: () => {
            router.push({
              name: 'ExperimentsDetail',
              params: { id: row['id'] }
            })
          }
        },
        { default: () => 'View' }
      )
    }
  }
  // {
  //   title: 'Access Control',
  //   key: 'access_control',
  //   render(row: any) {
  //     return h(
  //       NSwitch,
  //       {
  //         defaultValue: row.access_control,

  //         size: 'large',
  //         railStyle: railStyle
  //       },
  //       {
  //         'checked-icon': () => h(NIcon, { color: '#1c1c1c' }, { default: () => h(LockClosed) }),
  //         'unchecked-icon': () => h(NIcon, { color: '#636363' }, { default: () => h(LockOpen) })
  //       }
  //     )
  //   }
  // }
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
  const res = await useFetch('experiment-list-create')
  if (res.ok) data.value = [...res.data]
}
onMounted(() => {
  init()
})
</script>
