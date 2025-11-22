<template>
  <div v-if="pagePermission">
    <div
      v-if="
        (pagePermission.requires_authentication && isAuthenticated) ||
        !pagePermission.requires_authentication
      "
    >
      <div class="">
        <div class="bg-indigo-200 rounded-lg border text-center p-2" role="alert">
          Variant Types
        </div>
        <div class="form-inline" style="font-size: 12px; font-weight: 700">
          <v-chart class="chart" :option="optionvt" autoresize />
        </div>
      </div>
      <div class="">
        <div class="bg-indigo-200 rounded-lg text-center p-2" role="alert">
          Allele Frequency (AF)
        </div>
        <div class="form-inline" style="font-size: 12px; font-weight: 700">
          <v-chart class="chart" :option="optionaf" autoresize />
        </div>
      </div>
      <div class="">
        <div class="bg-indigo-200 rounded-lg text-center p-2" role="alert">Missingness</div>
        <div class="flex" style="font-size: 12px; font-weight: 700">
          <div class="w-1/2">
            <h6 class="text-center">Original VCF</h6>
            <hr />
            <v-chart class="chart" :option="optionovb" autoresize />
          </div>
          <div class="w-1/2">
            <h6 class="text-center">Filtered VCF</h6>
            <hr />
            <v-chart class="chart" :option="optionfvb" autoresize />
          </div>
        </div>
      </div>
      <div class="">
        <div class="bg-indigo-200 rounded-lg text-center p-2" role="alert">
          Base Changes & Transition (Ts)/Transversion (Tv) ratio
        </div>
        <div class="flex" style="font-size: 12px; font-weight: 700">
          <div class="w-1/2">
            <h6 class="text-center">Original VCF</h6>
            <hr />
            <v-chart class="chart" :option="optionpie" autoresize />
          </div>
          <div class="w-1/2">
            <h6 class="text-center">Filtered VCF</h6>
            <hr />
            <v-chart class="chart" :option="optionpie" autoresize />
          </div>
        </div>
      </div>
    </div>
    <ForbiddenPage v-else />
  </div>
</template>

<script setup lang="ts">
import ForbiddenPage from '@/views/ForbiddenPage.vue'
import { use } from 'echarts/core'
import { BarChart, PieChart } from 'echarts/charts'
import { useFetch } from '@vueuse/core'
import {
  LegendComponent,
  TooltipComponent,
  DatasetComponent,
  TitleComponent,
  GridComponent
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import VChart from 'vue-echarts'
import { ref, onBeforeMount } from 'vue'
import { getPermissionData } from '@/utils/helper'
import { useAuthStore } from '@/stores/AuthStore'
import { storeToRefs } from 'pinia'
import { useFetchPermission } from '@/composables/useFetchPermission'
use([
  LegendComponent,
  TooltipComponent,
  DatasetComponent,
  GridComponent,
  BarChart,
  PieChart,
  TitleComponent,
  CanvasRenderer
])
interface Data {
  legend: string[]
  data_inside: DataInside[]
  data_outside: DataInside[]
}
interface DataInside {
  value: number
  name: string
  itemStyle?: ItemStyle
}
type ItemStyle = { color: string }

const authStore = useAuthStore()
const { isAuthenticated } = storeToRefs(authStore)
const optionvt = ref({
  legend: {},
  tooltip: {},
  dataset: {
    source: [
      ['Variant_Types', 'Original', 'Filtered'],
      ['SNPs', 2370233, 180252],
      ['deletion', 633099, 62180],
      ['insertion', 434980, 18080]
    ]
  },
  xAxis: {
    type: 'category',
    name: 'Variants types',
    nameLocation: 'middle',
    nameGap: 30
  },
  yAxis: {
    name: 'Numbrt of variants',
    nameLocation: 'middle',
    nameGap: 80
  },

  series: [{ type: 'bar' }, { type: 'bar' }]
})
const optionaf = ref({
  legend: {},
  tooltip: {},
  dataset: {
    source: [
      ['VCFfile', 'original', 'filtered'],
      ['0.00-0.05', 14.15055535, 8.742095196],
      ['0.05-0.10', 11.7796571, 10.27367085],
      ['0.10-0.15', 11.2506642, 9.704121561],
      ['0.15-0.20', 11.16373672, 9.381010986],
      ['0.20-0.25', 10.92872237, 9.153875835],
      ['0.25-0.30', 10.30075246, 8.986446539],
      ['0.30-0.35', 10.93839653, 8.845777255],
      ['0.35-0.40', 10.38631486, 8.728749873],
      ['0.40-0.45', 10.05207996, 8.650674583],
      ['0.45-0.50', 11.32680069, 8.542860938],
      ['0.50-0.55', 9.711782104, 8.562931083],
      ['0.55-0.60', 10.2156305, 8.572817095],
      ['0.60-0.65', 9.879348537, 8.617400452],
      ['0.65-0.70', 10.49601297, 8.813735892],
      ['0.70-0.75', 10.35274624, 9.090542809],
      ['0.75-0.80', 10.25611431, 9.474932921],
      ['0.80-0.85', 10.29809392, 9.676524215],
      ['0.85-0.90', 10.12978612, 9.175645402],
      ['0.90-0.95', 9.897871814, 8.661812881],
      ['0.95-1.00', 12.1964717, 0]
    ]
  },
  grid: {
    bottom: '30%'
  },
  xAxis: {
    type: 'category',
    name: 'none-reference allele frequency',
    nameLocation: 'middle',
    nameGap: 70,
    axisLabel: { interval: 0, rotate: 90 }
  },
  yAxis: {
    name: 'log(Numbrt of variants)',
    nameLocation: 'middle',
    nameGap: 30
  },
  series: [{ type: 'bar' }, { type: 'bar' }]
})
const optionovb = ref({
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow'
    }
  },
  grid: {
    left: '10%',
    right: '4%',
    bottom: '10%',
    containLabel: true
  },
  xAxis: [
    {
      type: 'category',
      data: ['0.1', '0.2', '0.3', '0.4', '0.5', '0.6', '0.7', '0.8', '0.9', '1.0'],
      axisTick: {
        alignWithLabel: true
      },
      name: 'Fraction of missing data',
      nameLocation: 'middle',
      nameGap: 30
    }
  ],
  yAxis: [
    {
      type: 'value',
      name: 'Number of variants',
      nameLocation: 'middle',
      nameGap: 70
    }
  ],
  series: [
    {
      type: 'bar',
      barCategoryGap: '1%',
      data: [300309, 432957, 285449, 243749, 167468, 162763, 179795, 230349, 360875, 1002777],
      itemStyle: {
        color: '#5470c6'
      }
    }
  ]
})
const optionfvb = ref({
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow'
    }
  },
  grid: {
    left: '10%',
    right: '4%',
    bottom: '10%',
    containLabel: true
  },
  xAxis: [
    {
      type: 'category',
      data: ['0.1', '0.2', '0.3', '0.4', '0.5', '0.6', '0.7', '0.8', '0.9', '1.0'],
      axisTick: {
        alignWithLabel: true
      },
      name: 'Fraction of missing data',
      nameLocation: 'middle',
      nameGap: 30
    }
  ],
  yAxis: [
    {
      type: 'value',
      name: 'Number of variants',
      nameLocation: 'middle',
      nameGap: 70
    }
  ],
  series: [
    {
      type: 'bar',
      barCategoryGap: '1%',
      data: [23349, 36552, 44958, 47232, 33423, 33350, 38995, 1160],
      itemStyle: {
        color: '#91cc75'
      }
    }
  ]
})

const data: Data = {
  legend: ['A>G', 'C>T', 'G>A', 'T>C', 'A>C', 'A>T', 'C>A', 'C>G', 'G>C', 'G>T', 'T>A', 'T>G'],
  data_inside: [
    { value: 542623, name: 'A>G' },
    { value: 392733, name: 'C>T' },
    { value: 397409, name: 'G>A' },
    { value: 546645, name: 'T>C' },
    { value: 57393, name: 'A>C' },
    { value: 73393, name: 'A>T' },
    { value: 70019, name: 'C>A' },
    { value: 54179, name: 'C>G' },
    { value: 53896, name: 'G>C' },
    { value: 68965, name: 'G>T' },
    { value: 73822, name: 'T>A' },
    { value: 57456, name: 'T>G' }
  ],
  data_outside: [
    { value: 1879410, name: 'Ts' },
    { value: 509123, name: 'Tv' }
  ]
}
data.data_outside[0]['itemStyle'] = { color: '#8ca9db' }
data.data_outside[1]['itemStyle'] = { color: '#f4b081' }
data.data_inside.forEach((value) => {
  if (value.name == 'A>G') {
    value['itemStyle'] = { color: '#d8e3f2' }
  } else if (value.name == 'C>T') {
    value['itemStyle'] = { color: '#b4c6e7' }
  } else if (value.name == 'G>A') {
    value['itemStyle'] = { color: '#8ca9db' }
  } else if (value.name == 'T>C') {
    value['itemStyle'] = { color: '#2f5495' }
  } else if (value.name == 'A>C') {
    value['itemStyle'] = { color: '#fbe4d4' }
  } else if (value.name == 'A>T') {
    value['itemStyle'] = { color: '#f7cbac' }
  } else if (value.name == 'C>A') {
    value['itemStyle'] = { color: '#f4b081' }
  } else if (value.name == 'C>G') {
    value['itemStyle'] = { color: '#ce7848' }
  } else if (value.name == 'G>C') {
    value['itemStyle'] = { color: '#c55911' }
  } else if (value.name == 'G>T') {
    value['itemStyle'] = { color: '#ae8570' }
  } else if (value.name == 'T>A') {
    value['itemStyle'] = { color: '#9b6545' }
  } else if (value.name == 'T>G') {
    value['itemStyle'] = { color: '#833c0b' }
  }
})
const optionpie = ref({
  title: {
    text: `Ts/Tv = ${(data.data_outside[0].value / data.data_outside[1].value).toFixed(2)}`,
    x: 'center',
    y: '190',
    textStyle: {
      fontSize: 12,
      fontWeight: '200',
      color: ['#333'],
      lineHeight: 20
    }
  },
  tooltip: {
    trigger: 'item',
    formatter: (params: any, ticket: any, callback: any) => `${params.name} : ${params.percent}%`
  },
  legend: {
    data: data.legend
  },
  series: [
    {
      name: 'name1',
      type: 'pie',
      radius: ['30%', '65%'],
      center: ['50%', '65%'],
      bottom: '10%',
      label: {
        position: 'inner',
        fontSize: 8
      },
      data: data.data_inside
    },
    {
      name: 'name2',
      type: 'pie',
      radius: ['90%', '70%'],
      center: ['50%', '65%'],
      bottom: '10%',
      label: {
        position: 'inner',
        fontSize: 8
      },
      data: data.data_outside
    }
  ]
})

const {
  isFetching,
  error,
  data: pagePermission
} = useFetchPermission('page-permission/vcf').get().json()
</script>

<style scoped>
.chart {
  height: 300px;
  width: 100%;
}
</style>
