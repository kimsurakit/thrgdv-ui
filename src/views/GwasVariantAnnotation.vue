<template>
  <n-tabs type="segment" size="large">
    <n-tab-pane name="gwas" tab="GWAS explorer">
      <n-grid :cols="1">
        <n-gi>
          <n-loading-bar-provider :to="loadingBarTargetRef" container-style="position: absolute;">
            <n-card :bordered="false">
              <div
                ref="loadingBarTargetRef"
                style="
                  position: absolute;
                  inset: 0;

                  overflow: hidden;
                  pointer-events: none;
                  z-index: 99;
                "
              />
              <ManhanttanPlot
                v-if="experiment"
                v-model="phenotype"
                v-model:min="min"
                v-model:experiment="experiment"
              />
            </n-card>
          </n-loading-bar-provider>
        </n-gi>
        <n-gi>
          <DataTableSNP
            v-if="experiment"
            v-model="phenotype"
            v-model:min="min"
            v-model:experiment="experiment"
          />
        </n-gi>
      </n-grid>
    </n-tab-pane>
    <n-tab-pane name="variant-annotation" tab="Variant annotation">
      <div
        class="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 pt-20 sm:pt-24 lg:pt-28 pb-32 lg:grid lg:gap-8 lg:grid-cols-12 lg:items-center"
      >
        <form
          @submit.prevent="searchData"
          class="flex flex-col items-center flex-grow w-4/5 mx-auto gap-y-4 col-span-12"
        >
          <div
            classtyle="display:inline-block;max-width:100%;overflow:hidden;position:relative;box-sizing:border-box;margin:0"
          >
            <h1
              class="text-slate-900 font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight text-center"
            >
              Thai Rice SNP Dataset
            </h1>
          </div>

          <n-input
            size="large"
            round
            v-model:value="search"
            placeholder="Examples - Os03g0407400; chr:376002; S1_376002"
          />
          <n-button type="primary" attr-type="submit"> Search </n-button>
        </form>
      </div>
    </n-tab-pane>
  </n-tabs>
</template>
<script lang="ts" setup>
import { ref, h, reactive, onMounted } from 'vue'
import DataTableSNP from '@/components/DataTableSNP.vue'
import ManhanttanPlot from '@/components/ManhanttanPlot.vue'
import {
  NTabPane,
  NTabs,
  NInput,
  NCard,
  NGrid,
  NGi,
  NLoadingBarProvider,
  NButton,
  NAlert
} from 'naive-ui'
import type { MessageRenderMessage } from 'naive-ui'
import router from '@/router'
import { useMessage } from 'naive-ui'
import { useFetch } from '@/composables/fetch'

const message = useMessage()

const min: any = ref(null)
const experiment: any = ref(null)

const renderMessage: MessageRenderMessage = (props) => {
  const { type } = props
  return h(
    NAlert,
    {
      closable: props.closable,
      onClose: props.onClose,
      type: type === 'loading' ? 'default' : type,
      title: 'Not Found',
      style: {
        boxShadow: 'var(--n-box-shadow)',
        maxWidth: 'calc(100vw - 32px)',
        width: '480px'
      }
    },
    {
      default: () => props.content
    }
  )
}
const loadingBarTargetRef = ref<undefined | HTMLElement>(undefined)

const phenotype = ref('GL')

const search: any = ref(null)

const pagination = reactive({
  page: 1,
  pageSize: 10,
  showSizePicker: true,
  pageSizes: [5, 10, 25, 50, 100],
  onChange: (page: number) => {
    pagination.page = page
  },
  onUpdatePageSize: (pageSize: number) => {
    pagination.pageSize = pageSize
    pagination.page = 1
  }
})

async function searchData() {
  if (search.value) {
    const res = await fetch(
      `${import.meta.env.VITE_ENDPOINT_URL}/search_variant_view?q=${search.value}`
    )
    console.log(res.ok)

    if (res.ok) {
      const data = await res.json()
      console.log(data.type)

      if (data.type === 'variant') router.push({ name: 'variant', params: { id: data.ID } })
      if (data.type === 'gene') router.push({ name: 'gene', params: { id: data.ID } })
    } else {
      message.error('No results found', {
        render: renderMessage,
        closable: true
      })
    }
  }
}

onMounted(async () => {
  const res = await useFetch('experiment-list-create')
  if (res.ok) {
    experiment.value = res.data[0].id
    phenotype.value = res.data[0]?.gwas_phenotype[0]?.phenotype
  }
})
</script>
