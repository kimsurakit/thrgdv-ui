<template>
  <div v-if="checkAuth !== null">
    <div v-if="checkAuth">
      <n-space vertical>
        <n-radio-group v-model:value="value" name="radiobuttongroup1">
          <n-radio-button value="2D" label="2D" />
          <n-radio-button value="3D" label="3D" />
        </n-radio-group>
      </n-space>
      <n-card>
        <div>
          <v-chart v-show="value === '3D'" class="chart" ref="chart1" autoresize />
          <v-chart v-show="value === '2D'" class="chart" ref="chart2" autoresize />
        </div>
      </n-card>
    </div>
    <div v-else>
      <ForbiddenPage />
    </div>
  </div>
</template>

<script setup lang="ts">
import ForbiddenPage from '@/views/ForbiddenPage.vue'
import { NSpace, NRadioGroup, NRadioButton, NCard } from 'naive-ui'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { Scatter3DChart } from 'echarts-gl/charts'
import { Grid3DComponent } from 'echarts-gl/components'
import VChart from 'vue-echarts'
import { ref, onBeforeMount } from 'vue'
import { ScatterChart } from 'echarts/charts'
import ecStat from 'echarts-stat'
import { getPermissionData } from '@/utils/helper'
import * as echarts from 'echarts'
import {
  DatasetComponent,
  TooltipComponent,
  VisualMapComponent,
  GridComponent,
  TransformComponent
} from 'echarts/components'
import { useAuthStore } from '@/stores/AuthStore'
import { storeToRefs } from 'pinia'
echarts.registerTransform((ecStat as any)['transform'].histogram)
use([
  DatasetComponent,
  TooltipComponent,
  VisualMapComponent,
  GridComponent,
  TransformComponent,
  ScatterChart,
  CanvasRenderer,
  Grid3DComponent,
  Scatter3DChart
])

const authStore = useAuthStore()
const { isAuthenticated } = storeToRefs(authStore)
const CLUSTER_COUNT = 6
const DIENSIION_CLUSTER_INDEX = 2
const COLOR_ALL = ['#37A2DA', '#e06343', '#37a354', '#b55dba', '#b5bd48', '#8378EA', '#96BFFF']
const pieces: any = []
for (let i = 0; i < CLUSTER_COUNT; i++) {
  pieces.push({
    value: i,
    label: 'cluster ' + i,
    color: COLOR_ALL[i]
  })
}
const data = ref([])
const chart1: any = ref(null)
const chart2: any = ref(null)

const value = ref('3D')

async function fetchData() {
  try {
    const res = await fetch(`${import.meta.env.VITE_ENDPOINT_URL}/pca`, {
      credentials: 'include'
    })
    data.value = await res.json()

    chart1.value.setOption({
      grid3D: {},
      xAxis3D: {},
      tooltip: {},
      yAxis3D: {},
      zAxis3D: {},
      dataset: {
        dimensions: ['PC1', 'PC2', 'PC3', 'cluster'],
        source: data.value
      },
      visualMap: {
        type: 'piecewise',
        dimension: 'cluster', // Use the 'name' dimension for color mapping

        calculable: true,
        pieces: pieces
      },
      series: [
        {
          type: 'scatter3D',
          symbolSize: 5
        }
      ]
    })
    chart2.value.setOption({
      dataset: [
        {
          dimensions: ['PC1', 'PC2', 'PC3', 'cluster'],
          source: data.value
        }
      ],
      tooltip: {
        position: 'top'
      },
      visualMap: {
        type: 'piecewise',
        dimension: 3,

        calculable: true,
        pieces: pieces
      },
      grid: {
        left: 120
      },
      xAxis: {},
      yAxis: {},
      series: {
        type: 'scatter',
        encode: { x: 'PC3', y: 'PC2', tooltip: [0, 1, 2, 3] },
        symbolSize: 10,
        itemStyle: {
          borderColor: '#555'
        }
      }
    })
  } catch (error) {
    console.log(error)
  }
}
const checkAuth = ref<boolean | null>(null)
onBeforeMount(async () => {
  const data = await getPermissionData('pca')
  await authStore.verifyAuth()
  if (data.ok && data.data.requires_authentication && !isAuthenticated.value) {
    checkAuth.value = false
  } else {
    checkAuth.value = true
    fetchData()
  }
})
</script>

<style scoped>
.chart {
  height: 500px;
  width: 100%;
}
</style>
