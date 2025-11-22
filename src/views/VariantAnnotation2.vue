<template>
  <n-grid x-gap="12" y-gap="12" :cols="3">
    <n-gi span="3">
      <n-skeleton v-if="!data" width="100%" :sharp="false" :height="380" />
      <n-card v-else>
        <div class="px-4 sm:px-0">
          <h3 class="text-3xl font-semibold leading-7 text-gray-900">
            Variant ID: <span>{{ data.ID }}</span>
          </h3>
        </div>
        <div class="mt-6 border-t border-gray-100">
          <dl class="divide-y divide-gray-100">
            <div class="px-4 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
              <dt class="text-md font-medium leading-6 text-gray-900">Position</dt>
              <dd class="mt-1 text-md leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                chr{{ data.CHROM }}: {{ data.POS }}
              </dd>
            </div>
            <div class="px-4 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
              <dt class="text-md font-medium leading-6 text-gray-900">REF Allele</dt>
              <dd class="mt-1 text-md leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                {{ data.REF }}
              </dd>
            </div>
            <div class="px-4 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
              <dt class="text-md font-medium leading-6 text-gray-900">ALT Allele</dt>
              <dd class="mt-1 text-md leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                {{ data.ALT }}
              </dd>
            </div>
            <div class="px-4 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
              <dt class="text-md font-medium leading-6 text-gray-900">Variant Class</dt>
              <dd class="mt-1 text-md leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                {{ data.VARTYPE }}
              </dd>
            </div>
            <div class="px-4 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
              <dt class="text-md font-medium leading-6 text-gray-900">Genome Assembly</dt>
              <dd class="mt-1 text-md leading-6 text-gray-700 sm:col-span-2 sm:mt-0">IRGSP1.0</dd>
            </div>
            <div class="px-4 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
              <dt class="text-md font-medium leading-6 text-gray-900">Allele Count</dt>
              <dd class="mt-1 text-md leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                {{ data.AC }}
              </dd>
            </div>
            <div class="px-4 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
              <dt class="text-md font-medium leading-6 text-gray-900">Allele Frequency</dt>
              <dd class="mt-1 text-md leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                {{ data.AF }}
              </dd>
            </div>
            <div class="px-4 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
              <dt class="text-md font-medium leading-6 text-gray-900">Allele Number</dt>
              <dd class="mt-1 text-md leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                {{ data.AN }}
              </dd>
            </div>
          </dl>
        </div>
      </n-card>
    </n-gi>
    <n-gi span="3">
      <n-card title="SNPEFF Info">
        <n-data-table
          :loading="loading"
          :columns="columnsSnp"
          :data="dataSnp"
          :bordered="false"
          :max-height="400"
          :scroll-x="1800"
          :pagination="pagination"
        />
      </n-card>
    </n-gi>

    <n-gi span="3">
      <n-card v-if="data">
        <igv-variant :chro="+data.CHROM" :pos="+data.POS" />
      </n-card>
    </n-gi>
    <n-gi>
      <n-skeleton v-if="!gwasStatic" width="100%" :sharp="false" :height="549" />
      <n-card v-else title="GWAS Statistics" class="h-full">
        <n-table :bordered="false" :single-line="false">
          <thead>
            <tr>
              <th>Phenotypes</th>
              <th>
                <math xmlns="http://www.w3.org/1998/Math/MathML"
                  ><mo>-</mo><mi>l</mi><mi>o</mi><msub><mi>g</mi><mn>10</mn></msub
                  ><mo>(</mo><mi>P-value</mi><mo>)</mo>
                </math>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Day to Flower</td>
              <td>{{ gwasStatic.daysToFlowering }}</td>
            </tr>
            <tr>
              <td>Grain Length</td>
              <td>{{ gwasStatic.grainLength }}</td>
            </tr>
            <tr>
              <td>Plant Height</td>
              <td>{{ gwasStatic.plantHeight }}</td>
            </tr>
            <tr>
              <td>Seed Length</td>
              <td>{{ gwasStatic.seedLength }}</td>
            </tr>
            <tr>
              <td>Shoot Dry Weight</td>
              <td>{{ gwasStatic.shootDryWeight }}</td>
            </tr>
          </tbody>
        </n-table>
      </n-card>
    </n-gi>
    <n-gi span="2">
      <n-skeleton v-if="!gwasStatic" width="100%" :sharp="false" :height="549" />
      <n-card v-else>
        <n-space vertical>
          <div class="flex justify-end">
            <n-button @click="downloadImg(chart1)" type="info"> Export </n-button>
          </div>
          <v-chart ref="chart1" class="chart" :option="option" autoresize
        /></n-space> </n-card
    ></n-gi>
    <n-gi span="3"
      ><n-card v-if="dataSite" title="Site Quality Matrices">
        <div class="mt-6 border-t border-gray-100">
          <dl class="divide-y divide-gray-100">
            <div class="px-4 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
              <dt class="text-md font-medium leading-6 text-gray-900">BaseQRankSum:</dt>
              <dd class="mt-1 text-md leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                {{ dataSite.BaseQRankSum }}
              </dd>
            </div>
            <div class="px-4 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
              <dt class="text-md font-medium leading-6 text-gray-900">ExcessHet:</dt>
              <dd class="mt-1 text-md leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                {{ dataSite.ExcessHet }}
              </dd>
            </div>
            <div class="px-4 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
              <dt class="text-md font-medium leading-6 text-gray-900">FS:</dt>
              <dd class="mt-1 text-md leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                {{ dataSite.FS }}
              </dd>
            </div>
            <div class="px-4 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
              <dt class="text-md font-medium leading-6 text-gray-900">InbreedingCoeff:</dt>
              <dd class="mt-1 text-md leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                {{ dataSite.InbreedingCoeff }}
              </dd>
            </div>
            <div class="px-4 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
              <dt class="text-md font-medium leading-6 text-gray-900">MLEAC:</dt>
              <dd class="mt-1 text-md leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                {{ dataSite.MLEAC }}
              </dd>
            </div>
            <div class="px-4 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
              <dt class="text-md font-medium leading-6 text-gray-900">MLEAF</dt>
              <dd class="mt-1 text-md leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                {{ dataSite.MLEAF }}
              </dd>
            </div>
            <div class="px-4 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
              <dt class="text-md font-medium leading-6 text-gray-900">MQ:</dt>
              <dd class="mt-1 text-md leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                {{ dataSite.MQ }}
              </dd>
            </div>
            <div class="px-4 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
              <dt class="text-md font-medium leading-6 text-gray-900">MQRankSum:</dt>
              <dd class="mt-1 text-md leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                {{ dataSite.MQRankSum }}
              </dd>
            </div>
            <div class="px-4 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
              <dt class="text-md font-medium leading-6 text-gray-900">QD:</dt>
              <dd class="mt-1 text-md leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                {{ dataSite.QD }}
              </dd>
            </div>
            <div class="px-4 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
              <dt class="text-md font-medium leading-6 text-gray-900">ReadPosRankSum:</dt>
              <dd class="mt-1 text-md leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                {{ dataSite.ReadPosRankSum }}
              </dd>
            </div>
            <div class="px-4 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
              <dt class="text-md font-medium leading-6 text-gray-900">SOR:</dt>
              <dd class="mt-1 text-md leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                {{ dataSite.SOR }}
              </dd>
            </div>
            <div class="px-4 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
              <dt class="text-md font-medium leading-6 text-gray-900">DP:</dt>
              <dd class="mt-1 text-md leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                {{ dataSite.DP }}
              </dd>
            </div>
          </dl>
        </div>
      </n-card>
    </n-gi>
    <n-gi span="3">
      <n-card v-if="data">
        <SNP :chro="+data.CHROM" :pos="+data.POS" :filterAble="true" />
      </n-card>
    </n-gi>
  </n-grid>
</template>
<script lang="ts" setup>
import { ref, h, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { NCard, NDataTable, NGrid, NGi, NSkeleton, NButton, NSpace, NTable } from 'naive-ui'
import { use } from 'echarts/core'
import { BarChart } from 'echarts/charts'
import { GridComponent, TitleComponent, TooltipComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import type { ComposeOption } from 'echarts/core'
import type { BarSeriesOption } from 'echarts/charts'
import type { GridComponentOption } from 'echarts/components'
import VChart from 'vue-echarts'
import IgvVariant from '@/components/IgvVariant.vue'
import SNP from '@/components/SNP.vue'
import { RouterLink } from 'vue-router'
use([GridComponent, BarChart, CanvasRenderer, TitleComponent, TooltipComponent])

type EChartsOption = ComposeOption<GridComponentOption | BarSeriesOption>
const data: any = ref(null)
const dataSnp: any = ref()
const gwasStatic: any = ref()

const dataSite: any = ref()
const option = ref<EChartsOption>({})

const pagination = {
  pageSize: 10
}
const columnsSnp = [
  {
    title: 'Gene ID',
    key: 'ANN[*].GENEID',
    render(row: any) {
      return h(
        RouterLink,
        {
          to: {
            name: 'gene',
            params: {
              id: row['ANN[*].GENEID']
            }
          },
          class: 'font-medium text-blue-600 dark:text-blue-500 hover:underline'
        },
        { default: () => row['ANN[*].GENEID'] }
      )
    }
  },
  {
    title: 'Transcript ID',
    key: 'ANN[*].FEATUREID'
  },
  {
    title: 'EFFECT',
    key: 'ANN[*].EFFECT'
  },
  {
    title: 'IMPACT',
    key: 'ANN[*].IMPACT'
  },
  {
    title: 'Annotation Allele',
    key: 'ANN[*].ALLELE'
  },
  {
    title: 'HGVSc',
    key: 'ANN[*].HGVS_C'
  },
  {
    title: 'HGVSp',
    key: 'ANN[*].HGVS_P'
  },
  {
    title: 'cDNA Position',
    key: 'ANN[*].CDNA_POS'
  },
  {
    title: 'CDS Position',
    key: 'ANN[*].CDS_POS'
  },
  {
    title: 'Protein Position',
    key: 'ANN[*].AA_POS'
  }
]
const route = useRoute()
const chart1 = ref(null)
const loading = ref(true)
const img1 = ref(null)

async function fetchData() {
  try {
    // Parallelize fetch requests using Promise.all
    const [variantListResponse, gwasStaticResponse, siteQualityResponse] = await Promise.all([
      fetch(`${import.meta.env.VITE_ENDPOINT_URL}/variant_list_view/${route.params.id}/`),
      fetch(`${import.meta.env.VITE_ENDPOINT_URL}/gwas_static/${route.params.id}/`),
      fetch(`${import.meta.env.VITE_ENDPOINT_URL}/site_quality_matrices/${route.params.id}/`)
    ])

    // Handle responses
    const [variantList, gwasStaticResult, siteQuality] = await Promise.all([
      variantListResponse.json(),
      gwasStaticResponse.json(),
      siteQualityResponse.json()
    ])

    // Set values
    dataSnp.value = variantList
    data.value = variantList[0]
    gwasStatic.value = gwasStaticResult
    dataSite.value = siteQuality[0]
    option.value = {
      title: {
        text: 'GWAS Statistics'
      },
      xAxis: {
        type: 'category',
        name: 'Phenotype',
        nameLocation: 'middle',
        nameGap: 50,
        data: [
          'Days To Flowering',
          'Grain Length',
          'Plant Height',
          'Seed Length',
          'Shoot Dry Weight'
        ],
        axisLabel: {
          interval: 0,
          rotate: 30
        }
      },
      yAxis: {
        type: 'value',
        name: '-log10(P-value)',
        nameLocation: 'middle',
        nameGap: 50
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      series: [
        {
          data: [
            gwasStatic.value.daysToFlowering,
            gwasStatic.value.grainLength,
            gwasStatic.value.plantHeight,
            gwasStatic.value.seedLength,
            gwasStatic.value.shootDryWeight
          ],
          type: 'bar'
        }
      ],
      backgroundColor: 'white'
    }
    loading.value = false
  } catch (error) {
    console.error('Error fetching data:', error)
    // Handle errors as needed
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
  height: 450px;
}
</style>
