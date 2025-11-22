<template>
  <div v-if="!error401">
    <v-chart v-for="n in 5" :key="`k_${n}`" class="chart" :option="createGraph(n + 1)" autoresize />
  </div>
  <ForbiddenPage v-else />
</template>

<script setup lang="ts">
import ForbiddenPage from '@/views/ForbiddenPage.vue'
import { use } from 'echarts/core'
import { BarChart } from 'echarts/charts'
import { TooltipComponent, TitleComponent, GridComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { ref, onMounted } from 'vue'
import VChart from 'vue-echarts'

use([TooltipComponent, TitleComponent, GridComponent, CanvasRenderer, BarChart])
const xAxis: any = []
for (var i = 0; i < 300; i++) {
  xAxis.push(i)
}
const data: any = ref({})
const error401: any = ref(null)
function createGraph(num: number) {
  if (Object.keys(data.value).length) {
    const series = []
    for (const [key, value] of Object.entries(data.value[`k_${num}`])) {
      series.push({
        name: 'K' + key,
        type: 'bar',
        stack: 'test',
        data: value,
        barCategoryGap: '0%'
      })
    }
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      title: {
        text: `K = ${num}`,
        left: '3%',
        textStyle: {
          fontSize: 12,
          fontWeight: '500',
          color: '#848896'
        }
      },
      grid: {
        top: '20%',
        left: '3%',
        right: '0%',
        bottom: '10%',
        containLabel: true
      },
      xAxis: [
        {
          type: 'category',
          data: xAxis,
          show: false
        }
      ],
      yAxis: [
        {
          type: 'value',
          splitNumber: 1,
          max: 1
        }
      ],
      series: series
    }
  }
  return {}
}
async function getData(): Promise<
  { ok: true; data: any } | { ok: false; error: 'InvalidJson' | 'RequestFailed' }
> {
  try {
    const response = await fetch(`${import.meta.env.VITE_ENDPOINT_URL}/admixture`, {
      credentials: 'include'
    })
    if (!response.ok) throw new Error('Not OK!')
    try {
      const data = await response.json()
      return { ok: true, data }
    } catch (jsonError) {
      return { ok: false, error: 'InvalidJson' }
    }
  } catch (error) {
    return { ok: false, error: 'RequestFailed' }
  }
}
onMounted(async () => {
  const res = await getData()
  if (res.ok) {
    data.value = res.data
    error401.value = false
  } else {
    error401.value = true
  }
})
</script>

<style scoped>
.chart {
  height: 300px;
  width: 100%;
}
</style>
