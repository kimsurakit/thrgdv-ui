<template>
  <div v-if="checkAuth !== null">
    <div v-if="checkAuth">
      <n-form v-if="filterAble" class="p-3" ref="formRef" inline size="small" :model="formValue">
        <n-form-item style="width: 20%" label="Chromosome">
          <n-select v-model:value="formValue.chromosome" :options="options" />
        </n-form-item>
        <n-form-item style="width: 20%" label="Start position">
          <n-input-number v-model:value="formValue.startPosition" clearable />
        </n-form-item>
        <n-form-item style="width: 20%" label="End position">
          <n-input-number v-model:value="formValue.endPosition" clearable />
        </n-form-item>
        <n-form-item style="width: 35%">
          <n-collapse>
            <n-collapse-item title="Select Sample" name="1">
              <n-transfer
                ref="transfer"
                v-model:value="formValue.selectSample"
                :options="genotypeOption"
              />
            </n-collapse-item>
          </n-collapse>
        </n-form-item>
        <n-form-item style="margin-left: auto; width: 5%">
          <n-button @click.prevent="fetchdata" type="info"> Submit </n-button>
        </n-form-item>
      </n-form>
      <n-data-table
        size="small"
        :columns="columns"
        :data="filteredData"
        :bordered="false"
        :single-line="false"
        single-column
        :max-height="500"
        :scroll-x="filterPosition.length * 50"
        :theme-overrides="tableThemeOverrides"
        virtual-scroll
        class="snp"
        :loading="loading"
      />

      <div class="flex items-center gap-3 p-3 m-3">
        <div class="flex items-center gap-x-2">
          <div class="color3 w-6 h-6 rounded"></div>
          <span> : Major allele</span>
        </div>
        <div class="flex items-center gap-x-2">
          <div class="color2 w-6 h-6 rounded"></div>
          <span> : Minor allele</span>
        </div>
        <div class="flex items-center gap-x-2">
          <div class="color1 w-6 h-6 rounded"></div>
          <span> : Heterozygous</span>
        </div>
        <div class="flex items-center gap-x-2">
          <div class="w-6 h-6 rounded border border-gray-300 text-center leading-[23px]">N</div>
          <span> : Missisng genotype</span>
        </div>
      </div>
    </div>
    <ForbiddenPage v-else />
  </div>
  <div class="" v-else>
    <n-space justify="center">
      <n-spin size="large" />
    </n-space>
  </div>
</template>

<script setup lang="ts">
const props = defineProps({
  filterAble: { type: Boolean, required: false, default: true },
  pos: { type: Number, required: false },
  chro: { type: Number, required: false },
  sample: { type: String, required: false }
})
import ForbiddenPage from '@/views/ForbiddenPage.vue'
import { h, ref, onMounted } from 'vue'
import {
  NDataTable,
  NSelect,
  NInputNumber,
  NTransfer,
  NButton,
  NForm,
  NFormItem,
  NCollapse,
  NCollapseItem,
  NSpin,
  NSpace,
  NTable,
  NScrollbar
} from 'naive-ui'
import type { DataTableColumns, DataTableProps } from 'naive-ui'
import { useRoute } from 'vue-router'
import { getPermissionData } from '@/utils/helper'
import { useAuthStore } from '@/stores/AuthStore'
import { storeToRefs } from 'pinia'

type DataTableThemeOverrides = NonNullable<DataTableProps['themeOverrides']>

const authStore = useAuthStore()
const { isAuthenticated } = storeToRefs(authStore)

const options = [
  { label: '1', value: '1' },
  { label: '2', value: '2' },
  { label: '3', value: '3' },
  { label: '4', value: '4' },
  { label: '5', value: '5' },
  { label: '6', value: '6' },
  { label: '7', value: '7' },
  { label: '8', value: '8' },
  { label: '9', value: '9' },
  { label: '10', value: '10' },
  { label: '11', value: '11' },
  { label: '12', value: '12' },
  { label: 'AC155918', value: 'AC155918' },
  { label: 'AC156495', value: 'AC156495' },
  { label: 'AC160949', value: 'AC160949' },
  { label: 'AC174930', value: 'AC174930' },
  { label: 'AP008246', value: 'AP008246' },
  { label: 'AP008247', value: 'AP008247' },
  { label: 'SYNG_TIGR_002', value: 'SYNG_TIGR_002' },
  { label: 'SYNG_TIGR_004', value: 'SYNG_TIGR_004' },
  { label: 'SYNG_TIGR_010', value: 'SYNG_TIGR_010' },
  { label: 'SYNG_TIGR_011', value: 'SYNG_TIGR_011' },
  { label: 'SYNG_TIGR_012', value: 'SYNG_TIGR_012' },
  { label: 'SYNG_TIGR_014', value: 'SYNG_TIGR_014' },
  { label: 'SYNG_TIGR_016', value: 'SYNG_TIGR_016' },
  { label: 'SYNG_TIGR_019', value: 'SYNG_TIGR_019' },
  { label: 'SYNG_TIGR_021', value: 'SYNG_TIGR_021' },
  { label: 'SYNG_TIGR_023', value: 'SYNG_TIGR_023' },
  { label: 'SYNG_TIGR_026', value: 'SYNG_TIGR_026' },
  { label: 'SYNG_TIGR_028', value: 'SYNG_TIGR_028' },
  { label: 'SYNG_TIGR_029', value: 'SYNG_TIGR_029' },
  { label: 'SYNG_TIGR_044', value: 'SYNG_TIGR_044' },
  { label: 'SYNG_TIGR_045', value: 'SYNG_TIGR_045' },
  { label: 'SYNG_TIGR_046', value: 'SYNG_TIGR_046' },
  { label: 'SYNG_TIGR_050', value: 'SYNG_TIGR_050' }
]
const route = useRoute()
const genotypeOption: any = []
for (let i = 1; i <= 300; i++) {
  const formattedNumber = i.toString().padStart(3, '0')
  genotypeOption.push({ label: 'GWAS300-' + formattedNumber, value: 'GWAS300-' + formattedNumber })
}

const formValue: any = ref({
  chromosome: props.chro || '1',
  startPosition: props.pos ? props.pos - 10 : 0,
  endPosition: props.pos ? props.pos + 10 : 1000000,
  selectSample: route.query.id
    ? [route.query.id]
    : [
        'GWAS300-001',
        'GWAS300-002',
        'GWAS300-003',
        'GWAS300-004',
        'GWAS300-005',
        'GWAS300-006',
        'GWAS300-007',
        'GWAS300-008',
        'GWAS300-009',
        'GWAS300-010',
        'GWAS300-011',
        'GWAS300-012',
        'GWAS300-013',
        'GWAS300-014',
        'GWAS300-015',
        'GWAS300-016',
        'GWAS300-017',
        'GWAS300-018',
        'GWAS300-019',
        'GWAS300-020'
      ]
})

const formRef = ref(null)

const filteredData = ref([])

const columns: any = ref([])
const filterPosition = ref([])
const loading = ref(true)
const checkColor: any = ref([])
const tableThemeOverrides: DataTableThemeOverrides = {
  tdPaddingSmall: '1px'
}
function compareSecondColumn(a: [string, number], b: [string, number]) {
  if (a[1] === b[1]) {
    return 0
  } else {
    return a[1] < b[1] ? -1 : 1
  }
}

function countData(item: string[]) {
  item.sort()
  let current: string = ''
  let cnt: number = 0
  const result: [string, number][] = []
  for (let i = 0; i < item.length; i++) {
    if (item[i] != 'N') {
      if (item[i] != current) {
        if (cnt > 0) {
          result.push([current, cnt])
        }
        current = item[i]
        cnt = 1
      } else {
        cnt++
      }
    }
  }
  if (cnt > 0) {
    result.push([current, cnt])
  }
  return result
}

function addColumnColor(character: string, n: number) {
  if (character == 'N') {
    return
  } else if (['G', 'A', 'T', 'C'].includes(character) === false) {
    return 'color1'
  } else {
    if (checkColor.value[n] === character) {
      return 'color3'
    } else {
      return 'color2'
    }
  }
}
function createColumns() {
  columns.value = []

  if (!filterPosition.value.length) {
    filteredData.value = []
    return
  }
  columns.value.push({
    title: '',
    key: 'acId',
    fixed: 'left',
    width: 200
  })
  filterPosition.value.forEach((element, index) => {
    columns.value.push({
      title: `Chr${formValue.value.chromosome} : ${element}`,
      key: `${element}`,
      align: 'center',

      render(row: any) {
        return h(
          'div',
          {
            class: `${addColumnColor(row[element].val, index)} p-2 `
          },
          {
            default: () => row[element].val
          }
        )
      }
    })
  })
}

async function fetchdata(): Promise<
  { ok: true } | { ok: false; error: 'InvalidJson' | 'RequestFailed' }
> {
  try {
    loading.value = true
    const response = await fetch(
      `${import.meta.env.VITE_ENDPOINT_URL}/snp_data?${new URLSearchParams(formValue.value)}`,
      {
        credentials: 'include'
      }
    )
    if (!response.ok) throw new Error('Not OK!')
    try {
      const result = await response.json()
      filteredData.value = result.data
      filterPosition.value = result.pos
      createCheckColor()
      createColumns()
      return { ok: true }
    } catch (jsonError) {
      return { ok: false, error: 'InvalidJson' }
    }
  } catch (error) {
    return { ok: false, error: 'RequestFailed' }
  } finally {
    loading.value = false
  }
}
function createCheckColor() {
  const result = filteredData.value.map((item) => {
    return Object.values(item).map((obj: any) => obj.val)
  })
  let rawData: any = []
  if (result.length) {
    rawData = result[0].map((_, colIndex) => result.map((row) => row[colIndex]))
  }

  checkColor.value = []
  for (var i = 0; i < rawData.length; i++) {
    let aa: [string, number][] = []
    let bb: string = ''

    aa = countData([...rawData[i]])

    aa.sort(compareSecondColumn)

    // sort more data
    bb = aa.length > 0 ? aa[aa.length - 1][0] : ''

    checkColor.value.push(bb)
  }
}
const checkAuth: any = ref(null)
onMounted(async () => {
  const test = await fetchdata()
  checkAuth.value = test.ok
})
</script>

<style>
.color1 {
  background-color: #166d41 !important;
  color: antiquewhite !important;
  opacity: 1 !important;
}

.color2 {
  background-color: #a09b4d !important;
  color: antiquewhite !important;
  opacity: 1 !important;
}

.color3 {
  background-color: #2e4ec1 !important;
  color: antiquewhite !important;
  opacity: 1 !important;
}

.snp .n-data-table-thead .n-data-table-tr {
  height: 250px;
  white-space: nowrap;
}

.snp .n-data-table-thead .n-data-table-tr th > div {
  transform: translate(5px, 51px) rotate(270deg);
  width: 30px;
}
</style>
