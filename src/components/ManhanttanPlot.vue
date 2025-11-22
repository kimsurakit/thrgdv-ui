<template>
  <n-card title="Select Phenotypes" class="mb-5">
    <n-cascader
      v-model:value="selectValue"
      placeholder="Meaningless values"
      expand-trigger="click"
      :disabled="loading"
      :options="options"
      :cascade="false"
      check-strategy="child"
      :show-path="true"
      :render-label="renderLabel"
      @update:value="handleUpdateValue"
    />
  </n-card>
  <n-card :title="`Phenotype: ${titleCard}`">
    <n-space vertical>
      <div class="flex justify-end">
        <n-button :disabled="loading" @click="test" type="info"> Export </n-button>
      </div>

      <v-chart class="chart" ref="chart" manual-update :loading="loading" autoresize />
    </n-space>
  </n-card>
</template>

<script lang="ts" setup>
const props = defineProps({
  modelValue: { type: String, required: true },
  min: Number,
  experiment: Number
})

const emit = defineEmits(['update:modelValue', 'update:min', 'update:experiment'])
import { use } from 'echarts/core'
import { useDebounceFn } from '@vueuse/core'

import { useLoadingBar, NCard, NRadio, NRadioGroup, NSpace, NButton, NCascader } from 'naive-ui'
import type { CascaderOption } from 'naive-ui'

import { useFetch } from '@/composables/fetch'

const loadingBar = useLoadingBar()

import { ScatterChart } from 'echarts/charts'
import {
  DatasetComponent,
  GridComponent,
  LegendComponent,
  TooltipComponent,
  TransformComponent,
  DataZoomComponent,
  VisualMapComponent,
  TitleComponent,
  MarkLineComponent
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import type { ComposeOption } from 'echarts/core'
import type { ScatterSeriesOption } from 'echarts/charts'
import type {
  DatasetComponentOption,
  GridComponentOption,
  LegendComponentOption,
  TooltipComponentOption
} from 'echarts/components'

use([
  DatasetComponent,
  GridComponent,
  TooltipComponent,
  TransformComponent,
  ScatterChart,
  CanvasRenderer,
  DataZoomComponent,
  VisualMapComponent,
  LegendComponent,
  TitleComponent,
  MarkLineComponent
])

type EChartsOption = ComposeOption<
  | DatasetComponentOption
  | GridComponentOption
  | TooltipComponentOption
  | ScatterSeriesOption
  | LegendComponentOption
>

import { ref, onMounted, watch, shallowRef } from 'vue'
import VChart from 'vue-echarts'
import { color } from 'echarts'
import { map } from 'lodash'
const chart: any = shallowRef(null)
const phenotypes = [
  {
    value: 'daysToFlowering',
    label: 'Days to flowering'
  },
  {
    value: 'grainLength',
    label: 'Grain Length'
  },
  {
    value: 'plantHeight',
    label: 'Plant Height'
  },
  {
    value: 'seedLength',
    label: 'Seed Length'
  },
  {
    value: 'shootDryWeight',
    label: 'Shoot Dry Weight'
  }
]
const titleCard = ref('test / Grain length')
const selectValue = ref(`${props.experiment}${props.modelValue}`)
const getTitle = (val: string) => {
  const found = phenotypes.find((element) => element.value === val)
  return found ? found.label : undefined
}
const value = ref('GL')
const loading = ref(false)

const img1: any = ref('')

const renderLabel = (option: { value?: string | number; label?: string }) => {
  return 'children' in option ? `Experiment ${option.label}` : ` ${option.label}`
}
async function fetchData(experiment = 1, phenotype = 'GL') {
  let data = []
  loadingBar.start()
  loading.value = true
  if (chart.value) {
    chart.value.clear()
    const res = await fetch(
      `${import.meta.env.VITE_ENDPOINT_URL}/gwas/${experiment}/${phenotype}`,
      {
        credentials: 'include'
      }
    )
    data = await res.json()
    chart.value.setOption(getOption(data))
  }
  loadingBar.finish()
  loading.value = false
}
const app: any = {}

const axisColors: any = {
  xAxisLeft: '#2A8339',
  xAxisRight: '#367DA6',
  xAxisRight2: '#367DA6',
  xAxisRight3: '#367DA6',
  xAxisRight4: '#367DA6',
  xAxisRight5: '#367DA6',
  xAxisRight6: '#367DA6',
  xAxisRight7: '#367DA6',
  xAxisRight8: '#367DA6',
  xAxisRight9: '#367DA6',
  xAxisRight10: '#367DA6',
  xAxisRight11: '#367DA6',
  yAxis: '#A68B36',
  yAxisBottom: '#BD5692'
}
const colorBySchema: any = {}

const groupCategories = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']
const groupColors = []
let hStep = Math.round(300 / (groupCategories.length - 1))
for (let i = 0; i < groupCategories.length; i++) {
  groupColors.push(color.modifyHSL('#5A94DF', hStep * i))
}
function makeAxis(
  dimIndex: number,
  id: string,
  name: string,
  nameLocation: string,
  show = true,
  type = 'value',
  axisShow = false
) {
  let axisColor = '#2A8339'
  colorBySchema[name] = axisColor
  return {
    id: id,
    type: 'value',
    name: name,
    nameLocation: nameLocation,
    nameGap: nameLocation === 'middle' ? 30 : 10,
    gridId: id,
    splitLine: { show: false },
    axisLine: {
      lineStyle: {
        color: axisColor
      }
    },
    nameTextStyle: {
      fontSize: 14
    },
    show: show,
    axisLabel: {
      color: axisColor,
      show: axisShow
    },
    axisTick: {
      lineStyle: {
        color: axisColor
      },
      show: false
    },
    axisPointer: {
      handle: {
        show: axisShow
      },
      label: {
        show: axisShow
      }
    }
  }
}
function makeYAxis(
  dimIndex: number,
  id: string,
  name: string,
  nameLocation: string,
  show = true,
  type = 'value',
  axisShow = false
) {
  let axisColor = '#A68B36'

  colorBySchema[name] = axisColor

  return {
    id: id,
    type: 'value',
    name: name,
    nameLocation: nameLocation,
    nameGap: nameLocation === 'middle' ? 30 : 10,
    gridId: id,
    splitLine: { show: false },
    axisLine: {
      lineStyle: {
        color: axisColor
      }
    },
    nameTextStyle: {
      fontSize: 14
    },
    show: show,
    axisLabel: {
      color: axisColor,
      show: axisShow
    },
    axisTick: {
      lineStyle: {
        color: axisColor
      },
      show: false
    },
    axisPointer: {
      handle: {
        show: axisShow
      },
      label: {
        show: axisShow
      }
    },
    max: 12
  }
}

function makeSeries(xLeftOrRight: string, yTopOrBottom: string, idx: number) {
  let id = xLeftOrRight + '-' + yTopOrBottom
  return {
    type: 'scatter',
    name: 'SNP',
    xAxisId: id,
    yAxisId: id,

    encode: { x: 'position', y: 'pValue' },
    datasetIndex: idx,
    symbolSize: 3,
    itemStyle: {
      opacity: 0.4
    },
    blendMode: 'source-over',
    large: true
  }
}
const dataTransformOption = groupCategories.map((value) => {
  return {
    transform: {
      type: 'filter',
      config: { dimension: 'chromosome', value: value }
    }
  }
})

function getOption(dataAtr: any) {
  let gridWidth = '8.33%'
  let gridHeight = '70%'
  let gridLeft = 8
  let gridRight = '10%'
  let gridTop = 80

  return {
    title: {
      text: `MLM.${headMLM.value}`,
      left: 'center'
    },
    dataset: [
      {
        dimensions: ['SNP', 'chromosome', 'position', 'pValue'],
        source: dataAtr
      },
      ...dataTransformOption
    ],
    // tooltip: {
    //   trigger: 'none',
    //   padding: [10, 20, 10, 20],
    //   backgroundColor: 'rgba(0,0,0,0.7)',
    //   transitionDuration: 0,
    //   extraCssText: 'width: 300px; white-space: normal',
    //   textStyle: {
    //     color: '#fff',
    //     fontSize: 12
    //   },
    //   position: function (pos, params, el, elRect, size) {
    //     let obj = {}
    //     obj[['left', 'right'][+(pos[0] < size.viewSize[0] / 2)]] = 60

    //     return obj
    //   },
    //   formatter: tooltipFormatter
    // },

    visualMap: [
      {
        show: false,
        type: 'piecewise',

        calculable: true,
        realtime: false,
        dimension: 3,
        splitNumber: 2,
        inRange: {
          color: ['#313695', '#a50026']
        }
      }
    ],
    axisPointer: {
      value: 2,

      triggerOn: 'none',
      show: true,
      snap: false,
      lineStyle: {
        type: 'dashed',
        color: '#f22731'
      },
      axis: 'y',
      label: {
        show: true,
        margin: 20,
        formatter: function (params: { value: number }) {
          num.value = params.value
          debouncedFn()

          return `cut-off at ${(Math.round(params.value * 100) / 100).toFixed(4)}`
        },
        backgroundColor: '#f22731'
      },
      handle: {
        show: true,
        color: '#f22731',
        size: 30,
        margin: 0
      },

      link: [
        {
          yAxisId: [
            'xAxis1-yAxis',
            'xAxis2-yAxis',
            'xAxis3-yAxis',
            'xAxis4-yAxis',
            'xAxis5-yAxis',
            'xAxis6-yAxis',
            'xAxis7-yAxis',
            'xAxis8-yAxis',
            'xAxis9-yAxis',
            'xAxis10-yAxis',
            'xAxis11-yAxis',
            'xAxis12-yAxis'
          ]
        }
      ]
    },
    xAxis: [
      makeAxis(0, 'xAxis1-yAxis', '1', 'middle', true),

      makeAxis(0, 'xAxis2-yAxis', '2', 'middle', true),
      makeAxis(0, 'xAxis3-yAxis', '3', 'middle', true),
      makeAxis(0, 'xAxis4-yAxis', '4', 'middle', true),
      makeAxis(0, 'xAxis5-yAxis', '5', 'middle', true),
      makeAxis(0, 'xAxis6-yAxis', '6', 'middle', true),
      makeAxis(0, 'xAxis7-yAxis', '7', 'middle', true),
      makeAxis(0, 'xAxis8-yAxis', '8', 'middle', true),
      makeAxis(0, 'xAxis9-yAxis', '9', 'middle', true),
      makeAxis(0, 'xAxis10-yAxis', '10', 'middle', true),
      makeAxis(0, 'xAxis11-yAxis', '11', 'middle', true),
      makeAxis(0, 'xAxis12-yAxis', '12', 'middle', true)
    ],
    yAxis: [
      makeYAxis(1, 'xAxis1-yAxis', '-log10(p)', 'middle', true, 'log', true),

      makeYAxis(1, 'xAxis2-yAxis', 'log', 'end', false, 'log'),
      makeYAxis(1, 'xAxis3-yAxis', 'log', 'end', false, 'log'),
      makeYAxis(1, 'xAxis4-yAxis', 'log', 'end', false, 'log'),
      makeYAxis(1, 'xAxis5-yAxis', 'log', 'end', false, 'log'),
      makeYAxis(1, 'xAxis6-yAxis', 'log', 'end', false, 'log'),
      makeYAxis(1, 'xAxis7-yAxis', 'log', 'end', false, 'log'),
      makeYAxis(1, 'xAxis8-yAxis', 'log', 'end', false, 'log'),
      makeYAxis(1, 'xAxis9-yAxis', 'log', 'end', false, 'log'),
      makeYAxis(1, 'xAxis10-yAxis', 'log', 'end', false, 'log'),
      makeYAxis(1, 'xAxis11-yAxis', 'log', 'end', false, 'log'),
      makeYAxis(1, 'xAxis12-yAxis', 'log', 'end', false, 'log')
    ],
    grid: [
      {
        id: 'xAxis1-yAxis',
        left: '4%',
        top: gridTop,
        width: gridWidth,
        height: gridHeight
      },

      {
        id: 'xAxis2-yAxis',
        right: 0,
        left: `${8 + 4}%`,
        top: gridTop,
        width: gridWidth,
        height: gridHeight
      },
      {
        id: 'xAxis3-yAxis',
        right: 0,
        left: `${gridLeft * 2 + 4}%`,
        top: gridTop,
        width: gridWidth,
        height: gridHeight
      },
      {
        id: 'xAxis4-yAxis',
        right: 0,
        left: `${gridLeft * 3 + 4}%`,
        top: gridTop,
        width: gridWidth,
        height: gridHeight
      },
      {
        id: 'xAxis5-yAxis',
        right: 0,
        left: `${gridLeft * 4 + 4}%`,
        top: gridTop,
        width: gridWidth,
        height: gridHeight
      },
      {
        id: 'xAxis6-yAxis',
        right: 0,
        left: `${gridLeft * 5 + 4}%`,
        top: gridTop,
        width: gridWidth,
        height: gridHeight
      },
      {
        id: 'xAxis7-yAxis',
        right: 0,
        left: `${gridLeft * 6 + 4}%`,
        top: gridTop,
        width: gridWidth,
        height: gridHeight
      },
      {
        id: 'xAxis8-yAxis',
        right: 0,
        left: `${gridLeft * 7 + 4}%`,
        top: gridTop,
        width: gridWidth,
        height: gridHeight
      },
      {
        id: 'xAxis9-yAxis',
        right: 0,
        left: `${gridLeft * 8 + 4}%`,
        top: gridTop,
        width: gridWidth,
        height: gridHeight
      },
      {
        id: 'xAxis10-yAxis',
        right: 0,
        left: `${gridLeft * 9 + 4}%`,
        top: gridTop,
        width: gridWidth,
        height: gridHeight
      },
      {
        id: 'xAxis11-yAxis',
        right: 0,
        left: `${gridLeft * 10 + 4}%`,
        top: gridTop,
        width: gridWidth,
        height: gridHeight
      },
      {
        id: 'xAxis12-yAxis',
        right: 0,
        left: `${gridLeft * 11 + 4}%`,
        top: gridTop,
        width: gridWidth,
        height: gridHeight
      }
    ],

    series: [
      makeSeries('xAxis1', 'yAxis', 1),
      makeSeries('xAxis2', 'yAxis', 2),
      makeSeries('xAxis3', 'yAxis', 3),
      makeSeries('xAxis4', 'yAxis', 4),
      makeSeries('xAxis5', 'yAxis', 5),
      makeSeries('xAxis6', 'yAxis', 6),
      makeSeries('xAxis7', 'yAxis', 7),
      makeSeries('xAxis8', 'yAxis', 8),
      makeSeries('xAxis9', 'yAxis', 9),
      makeSeries('xAxis10', 'yAxis', 10),
      makeSeries('xAxis11', 'yAxis', 11),
      makeSeries('xAxis12', 'yAxis', 12)
    ],
    animation: false,
    backgroundColor: 'white'
  }
}

// onMounted(() => {
//   fetchData()
// })
function loadImage(src: string): any {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}
function getChartImage(): any {
  if (chart.value) return loadImage(chart.value.getDataURL())
}
async function test() {
  img1.value = await getChartImage()
  var link = document.createElement('a')
  link.download = 'chart.png'
  link.href = img1.value.src
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
// watch(value, fetchData)
const num = ref(0)
const headMLM = ref('Grain length')
const debouncedFn = useDebounceFn(() => {
  // chart.value.setOption({
  //   visualMap: [{ pieces: [{ min: 0, max: num.value }, { min: num.value }] }]
  // })
  emit('update:min', num.value)
}, 1000)
function handleUpdateValue(value: string, option: any) {
  console.log(option)
  titleCard.value = `${option.name} / ${option.label}`
  headMLM.value = option.label ? option.label : ''
  fetchData(option.parent, option.realValue)
  emit('update:modelValue', option.realValue)
  emit('update:experiment', option.parent)
}
onMounted(async () => {
  fetchData(props.experiment, props.modelValue)
  const res = await useFetch('experiment-list-create')
  if (res.ok) {
    res.data.forEach((item: any) => {
      if (item.gwas_phenotype.length > 0) {
        options.value.push({
          value: item.id,
          key: item.id,
          label: item.name,
          children: item.gwas_phenotype.map((x: any) => {
            return {
              value: x.experiment + x.phenotype,
              label: x.phenotype_display,
              parent: x.experiment,
              realValue: x.phenotype,
              name: item.name
            }
          })
        })
      }
    })
  }
})
// const options: CascaderOption[] = [
//   {
//     value: 1,
//     label: '1',

//     children: [{ value: 2, label: '2', parent: '1' }]
//   }
// ]
const options = ref<CascaderOption[]>([])
</script>

<style scoped>
.chart {
  height: 600px;
}
</style>
