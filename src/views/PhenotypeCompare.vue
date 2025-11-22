<template>
  <n-card title="Phenotype Data">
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

    <n-data-table
      class="mt-4"
      ref="table"
      :columns="columns"
      :data="data"
      :duration="1000"
      :pagination="pagination"
      striped
      :loading="loading"
    />

    <router-link
      :to="{
        name: 'PheneotypeDetail',
        params: { name: props.name }
      }"
    >
      <n-button type="primary"> See more accession </n-button>
    </router-link>

    <div class="p-5">
      <n-select v-model:value="valueSelect" :options="options" default-value="cluster" />
    </div>
    <v-chart class="chart" :option="option" autoresize />
    <compare-bar-chart :data="data" :phenotype="phenoHeader" />
  </n-card>
</template>

<script lang="ts" setup>
const props = defineProps({
  name: {
    type: String,
    required: true
  }
})

import CompareBarChart from '@/components/CompareBarChart.vue'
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
import { ref, computed, onMounted } from 'vue'
import { NCard, NDataTable, NDescriptions, NDescriptionsItem, NSelect, NButton } from 'naive-ui'
import ecStat from 'echarts-stat'
import * as echarts from 'echarts'

import { useRoute } from 'vue-router'
echarts.registerTransform((ecStat as any)['transform'].histogram)
use([
  DatasetComponent,
  TooltipComponent,
  GridComponent,
  TransformComponent,
  BarChart,
  CanvasRenderer
])

const route = useRoute()
type EChartsOption = ComposeOption<
  DatasetComponentOption | TooltipComponentOption | GridComponentOption | BarSeriesOption
>

const phenoHeader: any = ref({})
const loading = ref(true)
const createColums = () => {
  return [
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

const data: any = ref([])

const pagination = { pageSize: 10 }
const option = computed(() => {
  if (data.value.length) {
    const clusteredData: any = makeData()

    const allValues: any = Object.values(clusteredData).flat()

    const maxValue = Math.max(...allValues)

    const minValue = Math.min(...allValues)

    const keys = [...Object.keys(clusteredData)]

    const dataset = createDataset(clusteredData, keys.length)
    const seriesBox: any = createSeriesBox(keys)

    return {
      legend: {},
      dataset,

      title: {
        text: `Boxplot - ${phenoHeader.value.name}`
      },
      grid: createGrid(keys.length),
      xAxis: createXAxis(keys.length),
      yAxis: createYAxis(keys.length, maxValue, minValue),
      link: {
        yAxisId: [
          'yAxisBoxCluster1',
          'yAxisBoxCluster2',
          'yAxisBoxCluster3',
          'yAxisBoxCluster4',
          'yAxisBoxCluster5'
        ]
      },
      tooltip: {
        trigger: 'item',
        axisPointer: { type: 'shadow' }
      },
      series: seriesBox
    }
  }
  return {}
})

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

  keys.forEach((element) => {
    const bins = ecStat.histogram(clusteredData[element], 'squareRoot')
    dataset.push({ source: bins.data })
  })

  return dataset
}
const createSeriesBox = (clusters: any) => {
  const seriesBox: any = []
  for (let i = 0; i < clusters.length; i++) {
    seriesBox.push({
      name: `cluster ${clusters[i]}`,
      type: 'boxplot',
      datasetIndex: clusters.length + i * 2,
      xAxisIndex: i,
      yAxisIndex: i,
      encode: {
        tooltip: ['Low', 'Q1', 'Q2', 'Q3', 'High']
      }
    })

    seriesBox.push({
      name: `cluster ${clusters[i]}`,
      type: 'scatter',
      datasetIndex: clusters.length + 1 + i * 2,
      xAxisIndex: i,
      yAxisIndex: i
    })
  }
  for (let i = 0; i < clusters.length; i++) {
    seriesBox.push({
      name: `cluster ${clusters[i]}`,
      type: 'bar',
      xAxisIndex: clusters.length + i,
      yAxisIndex: clusters.length + i,
      barWidth: '99.3%',
      label: {
        show: true,
        position: 'right'
      },

      encode: { x: 1, y: 0, itemName: 4 },
      datasetIndex: clusters.length + clusters.length * 2 + i
    })
  }

  return seriesBox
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
  data.value.forEach((item: any) => {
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

async function fetchData(): Promise<
  { ok: true } | { ok: false; error: 'InvalidJson' | 'RequestFailed' }
> {
  loading.value = true
  try {
    const response = await fetch(`${import.meta.env.VITE_ENDPOINT_URL}/phenotype/${props.name}`, {
      credentials: 'include',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        accessionNumbers:
          typeof route.query.accessionNumbers === 'string'
            ? route.query.accessionNumbers.split(',').map(Number)
            : []
      })
    })
    if (!response.ok) throw new Error('Not OK!')
    try {
      const jsonData = await response.json()

      data.value = jsonData.data

      phenoHeader.value = { ...jsonData.head }
      columns.value = createColums()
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
// const createSeriesBox = (clusters: any) => {
//   const seriesBox: any = []
//   for (let i = 0; i < clusters.length; i++) {
//     seriesBox.push({
//       name: `cluster ${clusters[i]}`,
//       type: 'boxplot',
//       datasetIndex: clusters.length + i * 2,
//       xAxisId: 'xAxisBoxCluster' + (i + 1),
//       yAxisId: 'yAxisBoxCluster' + (i + 1),
//       encode: {
//         tooltip: ['Low', 'Q1', 'Q2', 'Q3', 'High']
//       }
//     })

//     seriesBox.push({
//       name: `cluster ${clusters[i]}`,
//       type: 'scatter',
//       datasetIndex: clusters.length + 1 + i * 2,
//       xAxisId: 'xAxisBoxCluster' + (i + 1),
//       yAxisId: 'yAxisBoxCluster' + (i + 1)
//     })
//   }
//   for (let i = 0; i < clusters.length; i++) {
//     seriesBox.push({
//       name: `cluster ${clusters[i]}`,
//       type: 'bar',
//       xAxisId: 'histroCluster' + (i + 1),
//       yAxisId: 'histroCluster' + (i + 1),
//       barWidth: '99.3%',
//       label: {
//         show: true,
//         position: 'right'
//       },

//       encode: { x: 1, y: 0, itemName: 4 },
//       datasetIndex: clusters.length + clusters.length * 2 + i
//     })
//   }

//   return seriesBox
// }
const createGrid = (numClusters: any) => {
  const grid = []
  const left = 5
  const width = 7
  const padding = 10
  for (let index = 0; index < numClusters; index++) {
    grid.push({
      id: 'boxCluster' + (index + 1),
      left: left + width * index + '%',
      top: '10%',
      width: '7%'
    })
  }
  const margin = left + width * numClusters
  for (let index = 0; index < numClusters; index++) {
    grid.push({
      id: 'histroCluster' + (index + 1),
      left: index === 0 ? 3 + margin + '%' : 3 + margin + padding * index + '%',
      top: '10%',
      width: '7%'
    })
  }

  return grid
}
const createXAxis = (numClusters: any) => {
  const xAxis = []
  for (let index = 0; index < numClusters; index++) {
    xAxis.push({
      name: index === 0 ? 'Group & Color by ' + valueSelect.value : '',
      nameLocation: 'middle',
      nameGap: 30,
      gridId: 'boxCluster' + (index + 1),
      type: 'category',
      id: 'xAxisBoxCluster' + (index + 1)
    })
  }
  for (let index = 0; index < numClusters; index++) {
    xAxis.push({
      scale: true,
      id: 'histroCluster' + (index + 1),
      gridId: 'histroCluster' + (index + 1)
    })
  }

  return xAxis
}
const createYAxis = (numClusters: any, maxValue: any, minValue: any) => {
  const yAxis = []
  for (let index = 0; index < numClusters; index++) {
    yAxis.push({
      name: index === 0 ? `${phenoHeader.value.name}` : '',
      nameGap: 40,
      nameLocation: 'middle',
      gridId: 'boxCluster' + (index + 1),
      id: 'yAxisBoxCluster' + (index + 1),
      type: 'value',
      splitArea: {
        show: true
      },
      splitLine: {
        show: false
      },
      axisLabel: {
        show: index === 0
      },
      max: Math.ceil(maxValue / 10) * 10,
      min: Math.floor(minValue / 10) * 10
    })
  }
  for (let index = 0; index < numClusters; index++) {
    yAxis.push({
      type: 'category',
      axisTick: { show: false },
      axisLabel: { show: false },
      axisLine: { show: false },
      gridId: 'histroCluster' + (index + 1),
      id: 'histroCluster' + (index + 1)
    })
  }

  return yAxis
}
onMounted(async () => {
  await fetchData()
})
</script>
<style scoped>
.chart {
  height: 500px;
}
</style>
