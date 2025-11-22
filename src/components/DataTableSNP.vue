<template>
  <n-card>
    <n-form
      :disabled="loading"
      ref="formRef"
      inline
      :label-width="80"
      :model="formValue"
      size="medium"
    >
      <n-form-item label="Chromosome">
        <n-select v-model:value="formValue.CHROM" placeholder="Select" :options="generalOptions" />
      </n-form-item>
      <n-form-item>
        <n-input
          style="min-width: 500px"
          v-model:value="formValue.id"
          placeholder="Examples - Os03g0407400; chr:376002; S1_376002"
        />
      </n-form-item>

      <n-form-item>
        <n-button type="info" :disabled="loading" @click="handleValidateClick"> Filter </n-button>
      </n-form-item>
      <n-form-item>
        <n-button tertiary :disabled="loading" @click="reset"> Reset </n-button>
      </n-form-item>
    </n-form>
    <n-data-table
      remote
      ref="table"
      :columns="columns"
      :data="dataRef"
      :loading="loading"
      :pagination="pagination"
      :row-key="rowKey"
      @update:sorter="handleSorterChange"
      @update:filters="handleFiltersChange"
      @update:page="handlePageChange"
      @update:page-size="handlePageSizeChange"
    />
  </n-card>
</template>

<script setup lang="ts">
const props = defineProps({
  modelValue: { type: String, required: true },
  min: Number,
  experiment: Number
})

import { ref, reactive, onMounted, h, watch, computed } from 'vue'
import { NDataTable, NCard, NForm, NFormItem, NInput, NButton, NSelect } from 'naive-ui'
import type { SelectOption } from 'naive-ui'
import { RouterLink } from 'vue-router'
import { range } from 'lodash'
const formValue = reactive({
  id: '',
  pos: '',
  CHROM: ''
})
const phenotypeValue = computed(() => props.modelValue)
const minValue = computed(() => props.min)
const columns: any = [
  {
    title: 'CHROM',
    key: 'CHROM',
    defaultSortOrder: 'ascend',
    sorter: 'default'
  },
  {
    title: 'POS',
    key: 'POS',
    align: 'right',

    sorter(rowA: any, rowB: any) {
      return rowA.POS - rowB.POS
    }
  },
  {
    title: 'ID',
    key: 'ID',
    sorter: 'default',
    render(row: any) {
      return h(
        RouterLink,
        {
          to: {
            name: 'variant',
            params: {
              id: row['ID']
            }
          },
          class: 'font-medium text-blue-600 dark:text-blue-500 hover:underline'
        },
        { default: () => row['ID'] }
      )
    }
  },
  {
    title: 'REF',
    key: 'REF',
    sorter: 'default'
  },
  {
    title: 'ALT',
    key: 'ALT',
    sorter: 'default'
  },

  {
    title: 'AF',
    key: 'AF',
    align: 'right',
    sorter: 'default'
  },

  {
    title: 'AN',
    key: 'AN',
    align: 'right',

    sorter: 'default'
  },

  {
    title: 'EFFECT',
    key: 'EFFECT',
    sorter: 'default'
  },

  {
    title: '-log10(pvalue)',
    key: 'P.value',
    align: 'right',
    sorter: 'default',

    render(row: any) {
      return row['P.value'] ? Number(row['P.value']).toFixed(4) : row['P.value']
    }
  }
]

async function query(
  page: any,
  pageSize = 10,
  columnKey: any,
  order: any,
  filterValues: any = {},
  pValue = 2
) {
  const paramsObj: any = {
    page,
    ordering: columnKey,
    order,
    p_value: pValue,
    page_size: pageSize,
    ...formValue
  }

  const searchParams = new URLSearchParams(paramsObj)
  const res = await fetch(
    `${import.meta.env.VITE_ENDPOINT_URL}/snpinfo/${props.experiment}/${
      props.modelValue
    }?${searchParams}`,
    {
      credentials: 'include'
    }
  )
  const jsonData = await res.json()
  const pageCount = Math.ceil(jsonData.count / pageSize)
  const total = jsonData.count
  return { pageCount, data: jsonData.results, total }
}
const pValue = ref(0)
const dataRef = ref([])
const loading = ref(true)
const pageSizeRef = ref(10)
const pagination: any = reactive({
  page: 1,
  pageCount: 1,
  pageSize: 10,
  pageSizes: [10, 20, 50, 100],
  showSizePicker: true,
  prefix({ itemCount }: any) {
    return `Total is ${itemCount}.`
  }
})
const filterValues = ref({})
const sorterColumn = reactive({ columnKey: 'CHROM', order: 'ascend' })
const generalOptions: any = range(1, 13).map((v) => ({
  label: v,
  value: v
}))
function rowKey(rowData: any) {
  return rowData.rowID
}
function handleSorterChange(sorter: any) {
  sorterColumn.columnKey = sorter.columnKey
  sorterColumn.order = sorter.order
  if (!loading.value) {
    loading.value = true
    query(
      pagination.page,
      pagination.pageSize,
      sorterColumn.columnKey,
      sorterColumn.order,
      filterValues.value,
      minValue.value
    ).then((data) => {
      dataRef.value = data.data
      pagination.pageCount = data.pageCount
      pagination.itemCount = data.total
      loading.value = false
    })
  }
}
function handleFiltersChange(filters: any) {
  if (!loading.value) {
    loading.value = true

    query(
      pagination.page,
      pagination.pageSize,
      sorterColumn.columnKey,
      sorterColumn.order,
      filters,
      minValue.value
    ).then((data) => {
      filterValues.value = filters
      dataRef.value = data.data
      pagination.pageCount = data.pageCount
      pagination.itemCount = data.total
      loading.value = false
    })
  }
}
function handlePageChange(currentPage: any) {
  if (!loading.value) {
    loading.value = true
    query(
      currentPage,
      pagination.pageSize,
      sorterColumn.columnKey,
      sorterColumn.order,
      filterValues.value,
      minValue.value
    ).then((data) => {
      dataRef.value = data.data
      pagination.page = currentPage
      pagination.pageCount = data.pageCount
      pagination.itemCount = data.total
      loading.value = false
    })
  }
}
function handleValidateClick() {
  if (!loading.value) {
    loading.value = true
    query(
      pagination.page,
      pagination.pageSize,
      sorterColumn.columnKey,
      sorterColumn.order,
      filterValues.value,
      minValue.value
    ).then((data) => {
      dataRef.value = data.data

      pagination.pageCount = data.pageCount
      pagination.itemCount = data.total
      loading.value = false
    })
  }
}
function handlePageSizeChange(pageSize: number) {
  if (!loading.value) {
    loading.value = true
    query(
      pagination.page,
      pageSize,
      sorterColumn.columnKey,
      sorterColumn.order,
      filterValues.value,
      minValue.value
    ).then((data) => {
      dataRef.value = data.data
      pagination.pageSize = pageSize
      pagination.pageCount = data.pageCount
      pagination.itemCount = data.total
      loading.value = false
    })
  }
}
function reset() {
  if (!loading.value) {
    loading.value = true
    Object.assign(formValue, {
      id: '',
      pos: '',
      CHROM: ''
    })
    query(
      pagination.page,
      pagination.pageSize,
      sorterColumn.columnKey,
      sorterColumn.order,
      filterValues.value,
      minValue.value
    ).then((data) => {
      dataRef.value = data.data

      pagination.pageCount = data.pageCount
      pagination.itemCount = data.total
      loading.value = false
    })
  }
}
onMounted(() => {
  query(
    pagination.page,
    pagination.pageSize,
    sorterColumn.columnKey,
    sorterColumn.order,
    filterValues.value
  ).then((data) => {
    dataRef.value = data.data
    pagination.pageCount = data.pageCount
    pagination.itemCount = data.total
    loading.value = false
  })
})

watch(
  [phenotypeValue, minValue],
  ([newPhenotypeValue, newMinValue], [oldPhenotypeValue, oldMinValue]) => {
    let m: number | undefined = 2
    if (newPhenotypeValue === oldPhenotypeValue && newMinValue === 2) {
      return
    }
    if (newPhenotypeValue === oldPhenotypeValue) {
      m = newMinValue
    }
    if (newPhenotypeValue !== oldPhenotypeValue || newMinValue !== oldMinValue) {
      if (!loading.value) {
        loading.value = true
        query(
          pagination.page,
          pagination.pageSize,
          sorterColumn.columnKey,
          sorterColumn.order,
          filterValues.value,
          m
        ).then((data) => {
          dataRef.value = data.data
          pagination.pageCount = data.pageCount
          pagination.itemCount = data.total
          loading.value = false
        })
      }
    }
  }
)
</script>
