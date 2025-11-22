<template>
  <n-card title="Select Phenotypes" class="mb-5">
    <n-radio-group
      :disabled="loading"
      v-model:value="value"
      @input="$emit('update:modelValue', $event.target.value)"
      name="radiogroup"
    >
      <n-space>
        <n-radio
          v-for="phenotype in phenotypes"
          :key="phenotype.value"
          :value="phenotype.value"
          :label="phenotype.label"
        />
      </n-space>
    </n-radio-group>
  </n-card>
  <n-card :title="`Phenotype: ${getTitle(modelValue)}`">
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
  min: Number
})

const emit = defineEmits(['update:modelValue', 'update:min'])
import { use } from 'echarts/core'
import { useDebounceFn } from '@vueuse/core'

import { useLoadingBar, NCard, NRadio, NRadioGroup, NSpace, NButton } from 'naive-ui'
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

const getTitle = (val: string) => {
  const found = phenotypes.find((element) => element.value === val)
  return found ? found.label : undefined
}
const value = ref('daysToFlowering')
const loading = ref(false)

const img1: any = ref('')
async function fetchData() {
  let data = []
  loadingBar.start()
  loading.value = true
  if (chart.value) {
    chart.value.clear()
    const res = await fetch(`${import.meta.env.VITE_ENDPOINT_URL}/gwas/${props.modelValue}`, {
      credentials: 'include'
    })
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
  yAxisTop: '#A68B36',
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
  let axisColor: any
  axisColor = axisColors[id.split('-')[dimIndex]]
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
  let axisColor: any
  axisColor = axisColors[id.split('-')[dimIndex]]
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
    zlevel: 1,
    type: 'scatter',
    name: 'SNP',
    xAxisId: id,
    yAxisId: id,

    emphasis: {
      itemStyle: {
        color: '#fff'
      }
    },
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

function getOption(dataAtr: any) {
  let gridWidth = '8.33%'
  let gridHeight = '70%'
  let gridLeft = 8
  let gridRight = '10%'
  let gridTop = 80

  return {
    title: {
      text: `MLM.${props.modelValue}`,
      left: 'center'
    },
    dataset: [
      {
        dimensions: ['SNP', 'chromosome', 'position', 'pValue'],
        source: dataAtr
      },
      {
        transform: {
          type: 'filter',
          config: { dimension: 'chromosome', value: '1' }
        }
      },
      {
        transform: {
          type: 'filter',
          config: { dimension: 'chromosome', value: '2' }
        }
      },
      {
        transform: {
          type: 'filter',
          config: { dimension: 'chromosome', value: '3' }
        }
      },
      {
        transform: {
          type: 'filter',
          config: { dimension: 'chromosome', value: '4' }
        }
      },
      {
        transform: {
          type: 'filter',
          config: { dimension: 'chromosome', value: '5' }
        }
      },
      {
        transform: {
          type: 'filter',
          config: { dimension: 'chromosome', value: '6' }
        }
      },
      {
        transform: {
          type: 'filter',
          config: { dimension: 'chromosome', value: '7' }
        }
      },
      {
        transform: {
          type: 'filter',
          config: { dimension: 'chromosome', value: '8' }
        }
      },
      {
        transform: {
          type: 'filter',
          config: { dimension: 'chromosome', value: '9' }
        }
      },
      {
        transform: {
          type: 'filter',
          config: { dimension: 'chromosome', value: '10' }
        }
      },
      {
        transform: {
          type: 'filter',
          config: { dimension: 'chromosome', value: '11' }
        }
      },
      {
        transform: {
          type: 'filter',
          config: { dimension: 'chromosome', value: '12' }
        }
      }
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
      value: 0,
      triggerOn: 'none',
      show: true,
      snap: false,
      lineStyle: {
        type: 'dashed'
      },
      axis: 'y',
      label: {
        show: true,
        formatter: function (params: { value: number }) {
          num.value = params.value
          debouncedFn()

          return params.value
        },
        backgroundColor: '#7581BD'
      },
      handle: {
        show: true,
        color: '#7581BD',
        size: 30
      },
      link: [
        {
          xAxisId: ['xAxisLeft-yAxisTop']
        },
        {
          xAxisId: ['xAxisRight-yAxisTop']
        },
        {
          xAxisId: ['xAxisRight2-yAxisTop']
        },
        {
          xAxisId: ['xAxisRight3-yAxisTop']
        },
        {
          xAxisId: ['xAxisRight4-yAxisTop']
        },
        {
          xAxisId: ['xAxisRight5-yAxisTop']
        },
        {
          xAxisId: ['xAxisRight6-yAxisTop']
        },
        {
          xAxisId: ['xAxisRight7-yAxisTop']
        },
        {
          xAxisId: ['xAxisRight8-yAxisTop']
        },
        {
          xAxisId: ['xAxisRight9-yAxisTop']
        },
        {
          xAxisId: ['xAxisRight10-yAxisTop']
        },
        {
          xAxisId: ['xAxisRight11-yAxisTop']
        },

        {
          yAxisId: [
            'xAxisLeft-yAxisTop',
            'xAxisRight-yAxisTop',
            'xAxisRight2-yAxisTop',
            'xAxisRight3-yAxisTop',
            'xAxisRight4-yAxisTop',
            'xAxisRight5-yAxisTop',
            'xAxisRight6-yAxisTop',
            'xAxisRight7-yAxisTop',
            'xAxisRight8-yAxisTop',
            'xAxisRight9-yAxisTop',
            'xAxisRight10-yAxisTop',
            'xAxisRight11-yAxisTop'
          ]
        }
      ]
    },
    xAxis: [
      makeAxis(0, 'xAxisLeft-yAxisTop', '1', 'middle', true),

      makeAxis(0, 'xAxisRight-yAxisTop', '2', 'middle', true),
      makeAxis(0, 'xAxisRight2-yAxisTop', '3', 'middle', true),
      makeAxis(0, 'xAxisRight3-yAxisTop', '4', 'middle', true),
      makeAxis(0, 'xAxisRight4-yAxisTop', '5', 'middle', true),
      makeAxis(0, 'xAxisRight5-yAxisTop', '6', 'middle', true),
      makeAxis(0, 'xAxisRight6-yAxisTop', '7', 'middle', true),
      makeAxis(0, 'xAxisRight7-yAxisTop', '8', 'middle', true),
      makeAxis(0, 'xAxisRight8-yAxisTop', '9', 'middle', true),
      makeAxis(0, 'xAxisRight9-yAxisTop', '10', 'middle', true),
      makeAxis(0, 'xAxisRight10-yAxisTop', '11', 'middle', true),
      makeAxis(0, 'xAxisRight11-yAxisTop', '12', 'middle', true)
    ],
    yAxis: [
      makeYAxis(1, 'xAxisLeft-yAxisTop', '-log10(p)', 'middle', true, 'log', true),

      makeYAxis(1, 'xAxisRight-yAxisTop', 'log', 'end', false, 'log'),
      makeYAxis(1, 'xAxisRight2-yAxisTop', 'log', 'end', false, 'log'),
      makeYAxis(1, 'xAxisRight3-yAxisTop', 'log', 'end', false, 'log'),
      makeYAxis(1, 'xAxisRight4-yAxisTop', 'log', 'end', false, 'log'),
      makeYAxis(1, 'xAxisRight5-yAxisTop', 'log', 'end', false, 'log'),
      makeYAxis(1, 'xAxisRight6-yAxisTop', 'log', 'end', false, 'log'),
      makeYAxis(1, 'xAxisRight7-yAxisTop', 'log', 'end', false, 'log'),
      makeYAxis(1, 'xAxisRight8-yAxisTop', 'log', 'end', false, 'log'),
      makeYAxis(1, 'xAxisRight9-yAxisTop', 'log', 'end', false, 'log'),
      makeYAxis(1, 'xAxisRight10-yAxisTop', 'log', 'end', false, 'log'),
      makeYAxis(1, 'xAxisRight11-yAxisTop', 'log', 'end', false, 'log')
    ],
    grid: [
      {
        id: 'xAxisLeft-yAxisTop',
        left: '4%',
        top: gridTop,
        width: gridWidth,
        height: gridHeight
      },

      {
        id: 'xAxisRight-yAxisTop',
        right: 0,
        left: `${8 + 4}%`,
        top: gridTop,
        width: gridWidth,
        height: gridHeight
      },
      {
        id: 'xAxisRight2-yAxisTop',
        right: 0,
        left: `${gridLeft * 2 + 4}%`,
        top: gridTop,
        width: gridWidth,
        height: gridHeight
      },
      {
        id: 'xAxisRight3-yAxisTop',
        right: 0,
        left: `${gridLeft * 3 + 4}%`,
        top: gridTop,
        width: gridWidth,
        height: gridHeight
      },
      {
        id: 'xAxisRight4-yAxisTop',
        right: 0,
        left: `${gridLeft * 4 + 4}%`,
        top: gridTop,
        width: gridWidth,
        height: gridHeight
      },
      {
        id: 'xAxisRight5-yAxisTop',
        right: 0,
        left: `${gridLeft * 5 + 4}%`,
        top: gridTop,
        width: gridWidth,
        height: gridHeight
      },
      {
        id: 'xAxisRight6-yAxisTop',
        right: 0,
        left: `${gridLeft * 6 + 4}%`,
        top: gridTop,
        width: gridWidth,
        height: gridHeight
      },
      {
        id: 'xAxisRight7-yAxisTop',
        right: 0,
        left: `${gridLeft * 7 + 4}%`,
        top: gridTop,
        width: gridWidth,
        height: gridHeight
      },
      {
        id: 'xAxisRight8-yAxisTop',
        right: 0,
        left: `${gridLeft * 8 + 4}%`,
        top: gridTop,
        width: gridWidth,
        height: gridHeight
      },
      {
        id: 'xAxisRight9-yAxisTop',
        right: 0,
        left: `${gridLeft * 9 + 4}%`,
        top: gridTop,
        width: gridWidth,
        height: gridHeight
      },
      {
        id: 'xAxisRight10-yAxisTop',
        right: 0,
        left: `${gridLeft * 10 + 4}%`,
        top: gridTop,
        width: gridWidth,
        height: gridHeight
      },
      {
        id: 'xAxisRight11-yAxisTop',
        right: 0,
        left: `${gridLeft * 11 + 4}%`,
        top: gridTop,
        width: gridWidth,
        height: gridHeight
      }
    ],

    series: [
      makeSeries('xAxisLeft', 'yAxisTop', 1),
      makeSeries('xAxisRight', 'yAxisTop', 2),
      makeSeries('xAxisRight2', 'yAxisTop', 3),
      makeSeries('xAxisRight3', 'yAxisTop', 4),
      makeSeries('xAxisRight4', 'yAxisTop', 5),
      makeSeries('xAxisRight5', 'yAxisTop', 6),
      makeSeries('xAxisRight6', 'yAxisTop', 7),
      makeSeries('xAxisRight7', 'yAxisTop', 8),
      makeSeries('xAxisRight8', 'yAxisTop', 9),
      makeSeries('xAxisRight9', 'yAxisTop', 10),
      makeSeries('xAxisRight10', 'yAxisTop', 11),
      makeSeries('xAxisRight11', 'yAxisTop', 12)
    ],
    animation: false,
    backgroundColor: 'white'
  }
}

app.config = {
  xAxisLeft: 'position',
  yAxisTop: 'pValue',
  xAxisRight: 'position',
  xAxisRight2: 'position',
  xAxisRight3: 'position',
  xAxisRight4: 'position',
  xAxisRight5: 'position',
  xAxisRight6: 'position',
  xAxisRight7: 'position',
  xAxisRight8: 'position',
  xAxisRight9: 'position',
  xAxisRight10: 'position',
  xAxisRight11: 'position'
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
watch(value, fetchData)
const num = ref(0)

const debouncedFn = useDebounceFn(() => {
  // chart.value.setOption({
  //   visualMap: [{ pieces: [{ min: 0, max: num.value }, { min: num.value }] }]
  // })
  emit('update:min', num.value)
}, 1000)
onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.chart {
  height: 600px;
}
</style>
