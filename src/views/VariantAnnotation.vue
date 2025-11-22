<template>
  <n-grid v-if="data" x-gap="12" y-gap="12" :cols="3">
    <n-gi span="3">
      <n-card>
        <div class="px-4 sm:px-0">
          <h3 class="text-lg font-semibold leading-7 text-gray-900">
            GENE ID: <span>{{ data.GeneId }}</span>
          </h3>
        </div>
        <div class="mt-6 border-t border-gray-100">
          <dl class="divide-y divide-gray-100">
            <div class="px-4 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
              <dt class="text-sm font-medium leading-6 text-gray-900">Gene name</dt>
              <dd class="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                {{ data.GeneName }}
              </dd>
            </div>
            <div class="px-4 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
              <dt class="text-sm font-medium leading-6 text-gray-900">Biotype</dt>
              <dd class="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                {{ data.BioType }}
              </dd>
            </div>
            <div v-if="data.IC4R_ID" class="px-4 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
              <dt class="text-sm font-medium leading-6 text-gray-900">RAP-DB Locus info</dt>
              <dd class="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                {{ data.IC4R_ID }}, {{ data.MSU_ID }}, {{ data.RAP_ID }}
              </dd>
            </div>
            <div class="px-4 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
              <dt class="text-sm font-medium leading-6 text-gray-900">
                IC4R Functional Annotation
              </dt>
              <dd class="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                <a
                  class="font-medium text-blue-600 dark:text-blue-500 hover:underline"
                  :href="`https://rapdb.dna.affrc.go.jp/locus/?name=${data.GeneId}`"
                  target="_blank"
                  >{{ data.IC4R_ID }}</a
                >
              </dd>
            </div>
            <div class="px-4 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
              <div class="col-span-3">
                <n-data-table
                  :columns="columns"
                  :data="dataIC4R"
                  :pagination="pagination"
                  :bordered="false"
                  :max-height="400"
                  :scroll-x="1800"
                >
                  <template #empty>
                    <n-empty description="Unaccessible to http://ic4r.org"> </n-empty>
                  </template>
                </n-data-table>
              </div>
            </div>
          </dl>
        </div>
      </n-card>
    </n-gi>
    <n-gi span="3">
      <n-card title="SNPEFF Info">
        <n-data-table
          :columns="columnsSnp"
          :data="dataSnp"
          :pagination="pagination"
          :bordered="false"
          :max-height="400"
          :scroll-x="1800"
        />
      </n-card>
    </n-gi>
    <n-gi>
      <n-card>
        <n-space vertical>
          <div class="flex justify-end">
            <n-button :disabled="!chart1" @click="downloadImg(chart1)" type="info">
              Export
            </n-button>
          </div>
          <v-chart class="chart" ref="chart1" :option="option" autoresize /></n-space
      ></n-card>
    </n-gi>
    <n-gi span="2">
      <n-card
        ><n-space vertical>
          <div class="flex justify-end">
            <n-button :disabled="!chart2" @click="downloadImg(chart2)" type="info">
              Export
            </n-button>
          </div>
          <v-chart class="chart" ref="chart2" :option="option2" autoresize /></n-space
      ></n-card>
    </n-gi>
    <n-gi span="3">
      <n-card>
        <igv-gene />
      </n-card>
    </n-gi>
  </n-grid>
</template>
<script lang="ts" setup>
import { ref, h, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { NCard, NDataTable, NGrid, NGi, NSpace, NButton, NEmpty } from 'naive-ui'
import { use } from 'echarts/core'
import { BarChart } from 'echarts/charts'
import { GridComponent, TitleComponent, TooltipComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import type { ComposeOption } from 'echarts/core'
import type { BarSeriesOption } from 'echarts/charts'
import type { GridComponentOption } from 'echarts/components'
import VChart from 'vue-echarts'
import IgvGene from '@/components/IgvGene.vue'
import { RouterLink } from 'vue-router'
use([GridComponent, BarChart, CanvasRenderer, TitleComponent, TooltipComponent])

type EChartsOption = ComposeOption<GridComponentOption | BarSeriesOption>
const data = ref()
const dataSnp = ref()
const dataIC4R = ref()
const dataSnpEff = ref()
const chart1 = ref(null)
const chart2 = ref(null)
const img1 = ref()
const img2 = ref()
const option = ref<EChartsOption>({})
const option2 = ref<EChartsOption>({})
const pagination = {
  pageSize: 10
}
const columns = [
  {
    title: 'Description',
    key: 'description'
  },
  {
    title: 'Functional Category',
    key: 'functionalCategory'
  },
  {
    title: 'Functional ID',
    key: 'functionalId'
  }
]
const columnsSnp = [
  {
    title: 'Variant ID',
    key: 'ID',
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
    title: 'Position',
    key: 'POS',
    render: (row: any, index: any) => {
      return `Chr${row.CHROM}:${row.POS}`
    }
  },
  {
    title: 'REF',
    key: 'REF'
  },
  {
    title: 'ALT',
    key: 'ALT'
  },
  {
    title: 'AC',
    key: 'AC'
  },
  {
    title: 'AF',
    key: 'AF'
  },
  {
    title: 'AN',
    key: 'AN'
  },
  {
    title: 'Trnscript ID',
    key: 'ANN[*].FEATUREID'
  },
  {
    title: 'EFFECT',
    key: 'ANN[*].EFFECT'
  },
  {
    title: 'IMPACT',
    key: 'ANN[*].IMPACT'
  }
]
const route = useRoute()
async function fetchData() {
  let result, result2, result3
  const res = await fetch(`${import.meta.env.VITE_ENDPOINT_URL}/gene/${route.params.id}/`, {
    credentials: 'include'
  })
  result = await res.json()
  data.value = result[0]
  const res2 = await fetch(
    `${import.meta.env.VITE_ENDPOINT_URL}/gene_list_view/${route.params.id}/`
  )
  result2 = await res2.json()
  dataSnp.value = result2
  const res3 = await fetch(
    `${import.meta.env.VITE_ENDPOINT_URL}/snpEff_genes/${route.params.id}/`,
    {
      credentials: 'include'
    }
  )
  result3 = await res3.json()
  dataSnpEff.value = result3[0]
  const count = [0, 0, 0, 0]
  const valuesWithPrefix = [
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
  ]
  const keysWithPrefix = []

  for (let key in dataSnpEff.value) {
    // Check if the key starts with the specified prefix
    if (key.startsWith('variants_effect_')) {
      // Get the value corresponding to the key

      const value = dataSnpEff.value[key]
      keysWithPrefix.push(key)
    }
  }
  result3.forEach((element: any) => {
    count[0] += element['variants_impact_HIGH']
    count[1] += element['variants_impact_LOW']
    count[2] += element['variants_impact_MODERATE']
    count[3] += element['variants_impact_MODIFIER']
    valuesWithPrefix[0] += element['variants_effect_3_prime_UTR_variant']
    valuesWithPrefix[1] += element['variants_effect_5_prime_UTR_premature_start_codon_gain_variant']
    valuesWithPrefix[2] += element['variants_effect_5_prime_UTR_truncation']
    valuesWithPrefix[3] += element['variants_effect_5_prime_UTR_variant']
    valuesWithPrefix[4] += element['variants_effect_conservative_inframe_deletion']
    valuesWithPrefix[5] += element['variants_effect_conservative_inframe_insertion']
    valuesWithPrefix[6] += element['variants_effect_disruptive_inframe_deletion']
    valuesWithPrefix[7] += element['variants_effect_disruptive_inframe_insertion']
    valuesWithPrefix[8] += element['variants_effect_downstream_gene_variant']
    valuesWithPrefix[9] += element['variants_effect_exon_loss_variant']
    valuesWithPrefix[10] += element['variants_effect_frameshift_variant']
    valuesWithPrefix[11] += element['variants_effect_initiator_codon_variant']
    valuesWithPrefix[12] += element['variants_effect_intron_variant']
    valuesWithPrefix[13] += element['variants_effect_missense_variant']
    valuesWithPrefix[14] += element['variants_effect_non_coding_transcript_exon_variant']
    valuesWithPrefix[15] += element['variants_effect_non_coding_transcript_variant']
    valuesWithPrefix[16] += element['variants_effect_splice_acceptor_variant']
    valuesWithPrefix[17] += element['variants_effect_splice_donor_variant']
    valuesWithPrefix[18] += element['variants_effect_splice_region_variant']
    valuesWithPrefix[19] += element['variants_effect_start_lost']
    valuesWithPrefix[20] += element['variants_effect_start_retained_variant']
    valuesWithPrefix[21] += element['variants_effect_stop_gained']
    valuesWithPrefix[22] += element['variants_effect_stop_lost']
    valuesWithPrefix[23] += element['variants_effect_stop_retained_variant']
    valuesWithPrefix[24] += element['variants_effect_synonymous_variant']
    valuesWithPrefix[25] += element['variants_effect_upstream_gene_variant']
  })

  option.value = {
    title: {
      text: `${route.params.id} - Number of Variant Impact Types`,
      textStyle: {
        fontSize: 14
      }
    },
    xAxis: {
      type: 'category',
      data: ['HIGH', 'LOW', 'MODERATE', 'MODIFIER'],
      axisLabel: {
        interval: 0,
        rotate: 30
      },
      name: 'Variant Impact Types',
      nameLocation: 'middle',
      nameGap: 100
    },
    yAxis: {
      type: 'value',
      name: 'Number',
      nameLocation: 'middle',
      nameGap: 30
    },
    grid: {
      height: '75%'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    series: [
      {
        data: count,
        type: 'bar'
      }
    ],
    backgroundColor: 'white'
  }

  option2.value = {
    title: {
      text: `${route.params.id} - Number of Variant Effect Types`,
      textStyle: {
        fontSize: 14
      }
    },
    xAxis: {
      type: 'category',
      data: keysWithPrefix,
      axisLabel: {
        interval: 0,
        rotate: 30,
        fontSize: 8
      },
      name: 'Variant Effect Types',
      nameLocation: 'middle',
      nameGap: 100
    },
    grid: {
      left: 200,
      height: '75%'
    },
    yAxis: {
      type: 'value',
      name: 'Number',
      nameLocation: 'middle',
      nameGap: 30
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    series: [
      {
        data: valuesWithPrefix,
        type: 'bar',
        itemStyle: { color: '#fac858' }
      }
    ],
    backgroundColor: 'white'
  }
  if (data.value['IC4R_ID']) {
    let result1
    const res1 = await fetch(
      `${import.meta.env.VITE_ENDPOINT_URL}/annotation_ic4r/${data.value['IC4R_ID']}`
    )
    result1 = await res1.json()

    dataIC4R.value = result1
  }
}
function loadImage(src: any) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}
function getChartImage(chart: any) {
  return loadImage(chart.getDataURL())
}
async function downloadImg(chart: any) {
  const img1: any = await getChartImage(chart)

  var link = document.createElement('a')
  link.download = 'chart.png'
  link.href = img1.src
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
onMounted(() => {
  fetchData()
})
</script>
<style scoped>
.chart {
  height: 700px;
}
</style>
