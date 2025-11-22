<template>
  <n-card title="By Phenotype">
    <div class="w-2/3">
      <n-descriptions
        label-placement="left"
        bordered
        size="large"
        :column="1"
        label-style="  font-size: 1.25rem;
    line-height: 1.75rem;"
        content-style="
    font-size: 1.25rem;
    line-height: 1.75rem;
"
      >
        <n-descriptions-item label="Phenotype name"> {{ phenoHeader.name }} </n-descriptions-item>
        <n-descriptions-item label="Catergory"> {{ phenoHeader.catergory }}</n-descriptions-item>
        <n-descriptions-item label="Subcategory">
          {{ phenoHeader.subcategory }}</n-descriptions-item
        >
      </n-descriptions>
    </div>
    <n-space class="m-5">
      <p>
        You have selected {{ checkedRowKeys.length }} row{{ checkedRowKeys.length < 2 ? '' : 's' }}.
      </p>

      <router-link
        :to="{
          name: 'PhenotypeCompare',
          params: { name: props.name },
          query: { accessionNumbers: checkAccData.toString() }
        }"
      >
        <n-button type="primary" :disabled="checkedRowKeys.length < 2"
          >Compare</n-button
        ></router-link
      >
    </n-space>
    <n-data-table
      class="mt-4"
      ref="table"
      :columns="columns"
      :data="data"
      :duration="1000"
      :pagination="pagination"
      striped
      :row-key="rowKey"
      :loading="loading"
      @update:checked-row-keys="handleCheck"
    />
    <div class="p-5">
      <n-select v-model:value="valueSelect" :options="options" default-value="cluster" />
    </div>
    <v-chart class="chart" :option="option" autoresize />
  </n-card>
</template>

<script lang="ts" setup>
const props = defineProps({
  name: {
    type: String,
    required: true
  }
})
import { use } from 'echarts/core'
import { BarChart } from 'echarts/charts'
import {
  DatasetComponent,
  TooltipComponent,
  GridComponent,
  TransformComponent
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import type { ComposeOption } from 'echarts/core'
import type { BarSeriesOption } from 'echarts/charts'
import type {
  DatasetComponentOption,
  TooltipComponentOption,
  GridComponentOption
} from 'echarts/components'
import VChart from 'vue-echarts'
import { ref, computed } from 'vue'
import {
  NCard,
  NDataTable,
  NDescriptions,
  NDescriptionsItem,
  NSelect,
  NSpace,
  NButton
} from 'naive-ui'
import ecStat from 'echarts-stat'
import * as echarts from 'echarts'

echarts.registerTransform((ecStat as any)['transform'].histogram)
use([
  DatasetComponent,
  TooltipComponent,
  GridComponent,
  TransformComponent,
  BarChart,
  CanvasRenderer
])

type EChartsOption = ComposeOption<
  DatasetComponentOption | TooltipComponentOption | GridComponentOption | BarSeriesOption
>

const rowKey = (row: any) => row.id

const phenoHeader: any = ref({})
const loading = ref(true)
const createColums = () => {
  return [
    {
      type: 'selection'
    },
    {
      title: 'Genotype ID',
      key: 'genotypeid',
      defaultSortOrder: 'ascend',
      sorter: 'default'
    },
    {
      title: 'Name (EN)',
      key: 'name_en',

      sorter: 'default'
    },
    {
      title: 'Name (TH)',
      key: 'name_th',

      sorter: 'default'
    },
    {
      title: 'Location of Data collecting',
      key: 'location',

      sorter: 'default'
    },
    {
      title: 'Data Collecting Date',
      key: 'collecting_date',
      align: 'right',
      sorter: 'default'
    },

    {
      title: `Value (${phenoHeader.value.unit}))`,
      key: 'value',
      align: 'right',
      sorter: (row1: any, row2: any) => row1.value - row2.value
    }
  ]
}
const columns: any = ref([])

const data = ref([])

const pagination = { pageSize: 10 }
const option = computed(() => {
  if (data.value.length) {
    const dataVis: any = data.value.map((item: any) => [item.value, item.cluster])
    const bins = ecStat.histogram(dataVis, 'squareRoot')
    const clusterBinCounts: any = {}
    bins.bins.forEach((bin, binIndex) => {
      data.value.forEach((item: any) => {
        if (typeof item.value === 'number' && item.value >= bin.x0 && item.value < bin.x1) {
          if (!clusterBinCounts[item[valueSelect.value]]) {
            clusterBinCounts[item[valueSelect.value]] = new Array(bins.bins.length).fill(0)
          }
          clusterBinCounts[item[valueSelect.value]][binIndex]++
        }
      })
    })

    const clusteredData: any = makeData()

    const keys = [...Object.keys(clusteredData)]
    const dataset = createDataset(clusteredData, keys.length)
    const seriesBox: any = createSeriesBox(keys)
    return {
      legend: { top: 'middle', right: 'right' },
      dataset,
      grid: [{ bottom: '70%' }, { top: '38%' }],
      title: {
        text: `Histogram - ${phenoHeader.value.name}`
      },
      yAxis: [
        {
          type: 'category',
          boundaryGap: true,

          gridIndex: 0
        },
        {
          name: 'Number of accesions',
          nameLocation: 'middle',
          nameGap: 40,
          type: 'value',
          gridIndex: 1
        }
      ],
      xAxis: [
        {
          type: 'value',
          splitArea: { show: false },
          splitLine: { show: true },
          gridIndex: 0,
          axisTick: { show: false },
          axisLabel: { show: false },
          axisLine: { show: false },
          min: bins.bins[0].x0,
          max: bins.bins[bins.bins.length - 1].x1
        },
        {
          name: `${phenoHeader.value.name}`,
          nameLocation: 'middle',
          nameGap: 40,
          type: 'category',
          data: bins.data.map((item) => item[4]),
          gridIndex: 1
        }
      ],
      tooltip: {
        trigger: 'item',
        axisPointer: { type: 'shadow' }
      },
      series: createSerial(clusterBinCounts).concat(seriesBox)
    }
  }
  return {}
})
async function fetchData() {
  loading.value = true
  try {
    const res = await fetch(`${import.meta.env.VITE_ENDPOINT_URL}/phenotype/${props.name}`, {
      credentials: 'include'
    })
    if (res.ok) {
      const jsonData = await res.json()

      data.value = jsonData.data
      phenoHeader.value = jsonData.head
      columns.value = createColums()
      // option.value = createOption()
    }
  } catch (error) {
    console.log(error)
  }
  loading.value = false
}
const createDataset = (clusteredData: any, numClusters: any) => {
  const dataset = []

  const keys = [...Object.keys(clusteredData)]
  keys.forEach((element) => {
    dataset.push({ source: [clusteredData[element]] })
  })

  for (let i = 0; i < numClusters; i++) {
    const clusterId = i + 1
    dataset.push({
      fromDatasetIndex: i,
      id: `cluster ${clusterId}`,
      transform: {
        type: 'boxplot',
        config: {
          itemNameFormatter: `cluster ${clusterId}`
        }
      }
    })

    dataset.push({
      fromDatasetId: `cluster ${clusterId}`,
      fromTransformResult: 1
    })
  }
  return dataset
}
const createSeriesBox = (clusters: any) => {
  const seriesBox: any = []
  for (let i = 0; i < clusters.length; i++) {
    seriesBox.push({
      name: `cluster ${clusters[i]}`,
      type: 'boxplot',
      datasetIndex: clusters.length + i * 2,
      xAxisIndex: 0,
      yAxisIndex: 0,
      encode: {
        tooltip: ['Low', 'Q1', 'Q2', 'Q3', 'High']
      }
    })

    seriesBox.push({
      name: `cluster ${clusters[i]}`,
      type: 'scatter',
      datasetIndex: clusters.length + 1 + i * 2,
      xAxisIndex: 0,
      yAxisIndex: 0
    })
  }

  return seriesBox
}

const createSerial = (clusterBinCounts: any) => {
  const serials = []
  for (const [key, value] of Object.entries(clusterBinCounts)) {
    serials.push({
      name: `cluster ${key}`,
      type: 'bar',
      stack: 'total',
      emphasis: {
        focus: 'series'
      },
      barWidth: '99.3%',
      data: value,
      xAxisIndex: 1,
      yAxisIndex: 1
    })
  }
  return serials
}

const options = [
  {
    label: 'Inferred Group',
    value: 'cluster'
  },
  {
    label: 'Data Collecting Date',
    value: 'collecting_date'
  }
]
const valueSelect: any = ref('cluster')
function makeData() {
  const result: any = {}
  data.value.forEach((item) => {
    const { value } = item
    if (!result[item[valueSelect.value]]) {
      result[item[valueSelect.value]] = []
    }
    if (typeof value === 'number') {
      result[item[valueSelect.value]].push(value)
    }
  })
  return result
}
const checkedRowKeys = ref([])
const checkAccData = ref([])
function handleCheck(rowKeys: any, rows: any) {
  checkAccData.value = Array.from(new Set(rows.map((obj: any) => obj['AccessionNumber'])))

  checkedRowKeys.value = rowKeys
}
fetchData()
</script>
<style scoped>
.chart {
  height: 500px;
}
</style>
