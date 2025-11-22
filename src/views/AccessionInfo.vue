<template>
  <n-card title="By Accession ">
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
        <n-descriptions-item label="Genotype ID">
          {{ phenoHeader.genotypeid }}
        </n-descriptions-item>
        <n-descriptions-item label="Name (EN)"> {{ phenoHeader.name_en }}</n-descriptions-item>
        <n-descriptions-item label="Name (TH)"> {{ phenoHeader.name_th }}</n-descriptions-item>
        <n-descriptions-item label="Inferred cluster">
          {{ phenoHeader.inferred_cluster }}</n-descriptions-item
        >
      </n-descriptions>
    </div>
    <div class="flex flex-row-reverse">
      <router-link
        :to="{
          name: 'SNP',

          query: { id: phenoHeader.genotypeid }
        }"
      >
        <n-button type="primary">Genotyping data </n-button>
      </router-link>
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
    <v-chart
      v-show="option"
      ref="chart"
      :loading="loading"
      class="chart"
      :option="option"
      autoresize
    />
  </n-card>
</template>

<script lang="ts" setup>
import { ref, watch, h } from 'vue'
import { NCard, NDataTable, NDescriptions, NDescriptionsItem, NButton } from 'naive-ui'
import { use } from 'echarts/core'
import { ScatterChart, BarChart } from 'echarts/charts'

import { UniversalTransition } from 'echarts/features'

import type { ScatterSeriesOption } from 'echarts/charts'

import VChart from 'vue-echarts'

import {
  DatasetComponent,
  TooltipComponent,
  GridComponent,
  TransformComponent,
  SingleAxisComponent
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import type { ComposeOption } from 'echarts/core'
import type { BarSeriesOption } from 'echarts/charts'
import type {
  DatasetComponentOption,
  TooltipComponentOption,
  GridComponentOption,
  SingleAxisComponentOption
} from 'echarts/components'
import ecStat from 'echarts-stat'
import * as echarts from 'echarts'

echarts.registerTransform((ecStat as any)['transform'].histogram)
use([
  TooltipComponent,
  SingleAxisComponent,
  ScatterChart,
  UniversalTransition,
  DatasetComponent,
  GridComponent,
  TransformComponent,
  BarChart,
  CanvasRenderer
])
type EChartsOption1 = ComposeOption<
  DatasetComponentOption | TooltipComponentOption | GridComponentOption | BarSeriesOption
>
type EChartsOption = ComposeOption<
  TooltipComponentOption | SingleAxisComponentOption | ScatterSeriesOption
>
const props = defineProps({
  id: {
    type: String,
    required: true
  }
})
const phenoHeader: any = ref({})
const loading = ref(true)
const chart: any = ref(null)
const mark = ref<number | null>(null)
const columns: any = ref([
  {
    title: 'Phenotype ID',
    key: 'phenotype_id',
    defaultSortOrder: 'ascend',
    sorter: 'default'
  },
  {
    title: 'Phenotype Name',
    key: 'name',

    sorter: 'default'
  },
  {
    title: 'Abbreviation',
    key: 'phenotype_abbreviation',

    sorter: 'default'
  },
  {
    title: 'Catergory',
    key: 'catergory',

    sorter: 'default'
  },
  {
    title: 'Subcategory',
    key: 'subcategory',

    sorter: 'default'
  },
  {
    title: 'Location of Data collecting',
    key: 'location',

    sorter: 'default'
  },
  {
    title: 'Data Collecting Date',
    key: 'date',
    align: 'right',
    sorter: 'default'
  },

  {
    title: `Value`,
    key: 'value',
    align: 'right',
    sorter: (row1: any, row2: any) => row1.value - row2.value
  },
  {
    title: `Unit`,
    key: 'unit',
    sorter: 'default'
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
            phenoName.value = row.phenotype_abbreviation
            title.value = `${row.name} ${row.unit ? row.unit : ''}`
            mark.value = null
            if (typeof row.value === 'number') {
              mark.value = row.value
            }
            fetchDataPheno(phenoName.value)
            chart.value.$el.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
        },
        { default: () => 'View' }
      )
    }
  }
])

const data = ref([])
const title = ref('')
const phenoName = ref(null)
const pagination = { pageSize: 10 }
const dataPheno = ref([])
const optionRug = ref({})
const createOptionRug = () => {
  const uniqueValue = [...new Set(dataPheno.value.map((item: any) => item.value))]

  return {
    tooltip: {
      position: 'top'
    },

    singleAxis: {
      left: 150,
      type: 'value',
      boundaryGap: false,

      height: 100 / 7 - 10 + '%',
      axisLabel: {
        interval: 2
      }
    },
    series: {
      coordinateSystem: 'singleAxis',
      type: 'scatter',
      data: uniqueValue,
      symbolSize: 10,
      symbolKeepAspect: true,
      universalTransition: true,

      symbol: 'path://M 45 30 L 45 170 L 55 170 L 55 30 Z'
    }
  }
}
const option = ref()
async function fetchData() {
  loading.value = true
  try {
    const res = await fetch(`${import.meta.env.VITE_ENDPOINT_URL}/accession_info/${props.id}`, {
      credentials: 'include'
    })
    if (res.ok) {
      const jsonData = await res.json()

      data.value = await jsonData.data
      phenoHeader.value = await jsonData.head
    }
  } catch (error) {
    console.log(error)
  }
  loading.value = false
}
fetchData()
const createData = () => {
  const dataVis: any = dataPheno.value.map((item: any) => {
    return [item.value]
  })
  return dataVis
}
function createMark(dataBins: any) {
  let i
  if (mark.value) {
    for (i = 0; i < dataBins.length; i++) {
      const property = dataBins[i]
      if (property[2] <= mark.value && mark.value < property[3]) {
        break
      }
    }
    return i
  }
  return null
}
const createOption = () => {
  const dataForChart = createData()
  console.log(dataForChart)

  const bins = ecStat.histogram(dataForChart, 'squareRoot')

  const markX: any = createMark(bins.data)

  const uniqueValue = [...new Set(dataPheno.value.map((item: any) => item.value))]
  return {
    dataset: [
      {
        source: dataForChart
      },

      {
        transform: {
          type: 'ecStat:histogram',
          config: { method: 'squareRoot' }
        }
      }
    ],
    title: {
      text: `Histogram - ${title.value}`
    },

    tooltip: {},
    grid: [
      {
        bottom: '62%'
      },
      {
        top: '38%',
        left: '5%',
        right: '5%'
      }
    ],
    xAxis: [
      {
        gridIndex: 1,
        type: 'category',
        name: title.value,
        nameLocation: 'middle',
        nameGap: 40
      }
    ],
    yAxis: [
      {
        name: 'Number of accesions',
        nameLocation: 'middle',
        nameGap: 40,
        type: 'value',
        gridIndex: 1
      }
    ],
    singleAxis: {
      type: 'value',
      boundaryGap: false,

      height: 30 + '%',
      left: '5%',
      right: '5%',
      min: bins.bins[0].x0,
      max: bins.bins[bins.bins.length - 1].x1,
      splitLine: {
        show: true,
        lineStyle: {
          width: 3
        }
      },

      axisTick: { show: false },
      axisLabel: { show: false },
      axisLine: { show: false }
    },
    series: [
      {
        name: 'histogram',
        type: 'bar',
        xAxisIndex: 0,
        yAxisIndex: 0,
        barWidth: '99.3%',
        label: {
          show: true,
          position: 'top'
        },
        encode: { x: 'DisplayableName', y: 1, itemName: 4 },
        datasetIndex: 1,
        markPoint: {
          data: [
            mark.value
              ? { name: 'value', value: mark.value, xAxis: markX, yAxis: bins.data[markX][1] }
              : {}
          ]
        }
      },
      {
        coordinateSystem: 'singleAxis',
        type: 'scatter',
        data: uniqueValue,
        symbolSize: 13,
        symbolKeepAspect: true,
        universalTransition: true,
        singleAxisIndex: 0,
        symbol: 'path://M 40 30 L 40 170 L 55 170 L 55 30 Z'
      }
    ]
  }
}
async function fetchDataPheno(name: any) {
  loading.value = true
  try {
    const res = await fetch(`${import.meta.env.VITE_ENDPOINT_URL}/phenotype/${name}`, {
      credentials: 'include'
    })
    if (res.ok) {
      const jsonData = await res.json()

      dataPheno.value = await jsonData.data
      console.log(dataPheno.value)

      option.value = createOption()
      optionRug.value = createOptionRug()
    }
  } catch (error) {
    console.log(error)
  }
  loading.value = false
}
</script>
<style scoped>
.chart {
  height: 500px;
}
</style>
