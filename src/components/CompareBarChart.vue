<template>
  <div>
    <div class="p-5">
      <n-select v-model:value="valueSelect" :options="options" default-value="cluster" />
    </div>
    <v-chart class="chart" :option="option" autoresize />
  </div>
</template>
<script lang="ts" setup>
const props = defineProps({
  data: {
    type: Array,
    required: true
  },
  phenotype: {
    type: Object,
    required: true
  }
})

import { computed, ref } from 'vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { BarChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import type { ComposeOption } from 'echarts/core'
import type { BarSeriesOption } from 'echarts/charts'
import type {
  TitleComponentOption,
  TooltipComponentOption,
  LegendComponentOption,
  GridComponentOption
} from 'echarts/components'
import { NSelect } from 'naive-ui'
use([TitleComponent, TooltipComponent, LegendComponent, GridComponent, BarChart, CanvasRenderer])

type EChartsOption = ComposeOption<
  | TitleComponentOption
  | TooltipComponentOption
  | LegendComponentOption
  | GridComponentOption
  | BarSeriesOption
>
const valueSelect: any = ref('cluster')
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
function makeData() {
  const result: any = {}
  props.data.forEach((item: any) => {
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
const option = computed(() => {
  if (props.data.length && props.phenotype) {
    const clusteredData: any = makeData()
    const totalLength = Object.values(clusteredData).flat().length
    const keys = [...Object.keys(clusteredData)]
    const output: any = {}
    let currentIndex = 0

    for (const [key, items] of Object.entries(clusteredData)) {
      if (Array.isArray(items)) {
        output[key] = Array(totalLength).fill('-')
        items.forEach((value: any) => {
          output[key][currentIndex] = value
          currentIndex++
        })
      }
    }

    return {
      legend: {},
      title: {
        text: `Bar chart - ${props.phenotype.name}`
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        },
        formatter: function (params: any) {
          let tar
          for (let index = 0; index < keys.length; index++) {
            if (params[index] && params[index].value !== '-') {
              tar = params[index]
            }
          }

          return tar && tar.name + '<br/>' + tar.seriesName + ' : ' + tar.value
        }
      },

      grid: {
        left: '3%',
        right: '4%',
        bottom: 100
      },
      yAxis: {
        type: 'value',
        name: 'Value',
        nameLocation: 'middle',
        nameGap: 20
      },
      xAxis: {
        type: 'category',
        boundaryGap: [0, 0.01],

        name: 'ID',
        nameLocation: 'middle',
        nameGap: 30
      },
      dataZoom: [
        {
          type: 'slider'
        }
      ],
      series: createSeries(output, keys)
    }
  } else return {}
})
const createSeries = (clusteredData: any, keys: any) => {
  const series: any = []
  keys.forEach((element: any) => {
    series.push({
      type: 'bar',
      name: 'cluster' + element,
      data: clusteredData[element]
    })
  })
  return series
}
</script>
<style scoped>
.chart {
  height: 500px;
}
</style>
