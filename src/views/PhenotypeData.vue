<template>
  <div v-if="checkAuth !== null">
    <div v-if="checkAuth">
      <n-grid x-gap="12" :cols="4">
        <n-gi>
          <n-card>
            <n-statistic label="RECORDS">
              <n-number-animation
                :from="0"
                :to="recordCount"
                :active="true"
                :duration="1000"
                show-separator
              />
            </n-statistic>
          </n-card>
        </n-gi>
        <n-gi>
          <n-card>
            <n-statistic label="PHENOTYPES">
              <n-number-animation
                :from="0"
                :to="phenotypesCount"
                :active="true"
                :duration="1000"
                show-separator
              />
            </n-statistic>
          </n-card>
        </n-gi>
        <n-gi>
          <n-card>
            <n-statistic label="VARIANTS">
              <n-number-animation
                :from="0"
                :to="200_000"
                :active="true"
                :duration="1000"
                show-separator
              />
            </n-statistic>
          </n-card>
        </n-gi>
      </n-grid>
      <n-card title="Phenotype table" class="mt-4">
        <n-form ref="formRef" inline :label-width="80" :model="formValue" size="medium">
          <n-form-item label="Phenotype ID">
            <n-input v-model:value="formValue.id" placeholder="Input ID" />
          </n-form-item>
          <n-form-item label="Phenotype Name">
            <n-input v-model:value="formValue.name" placeholder="Input NAME" />
          </n-form-item>
          <n-form-item label="Abbreviation">
            <n-input v-model:value="formValue.abbre" placeholder="Input Abbreviation" />
          </n-form-item>
          <n-form-item>
            <n-button @click="clearFilters">Clear Filters</n-button>
          </n-form-item>
        </n-form>

        <n-data-table
          ref="tablePheno"
          :columns="columns"
          :duration="1000"
          :pagination="pagination"
          striped
          :loading="loading"
          :data="filterData"
        />
      </n-card>
      <n-card title="Accession info" class="mt-4">
        <n-form ref="formAccRef" inline :label-width="80" :model="formValueAcc" size="medium">
          <n-form-item label="Accesssion Number">
            <n-input v-model:value="formValueAcc.id" placeholder="Input Accesssion Number" />
          </n-form-item>
          <n-form-item label="Name (EN)">
            <n-input v-model:value="formValueAcc.nameEN" placeholder="Input Name (EN)" />
          </n-form-item>
          <n-form-item label="Name (TH)">
            <n-input v-model:value="formValueAcc.nameTH" placeholder="Input Name (TH)" />
          </n-form-item>
          <n-form-item label="Genotype id">
            <n-input v-model:value="formValueAcc.genoId" placeholder="Input Genotype id" />
          </n-form-item>
          <n-form-item>
            <n-button @click="clearFiltersAcc">Clear Filters</n-button>
          </n-form-item>
        </n-form>
        <n-data-table
          ref="tableAcc"
          :columns="columnsAccession"
          :data="filterDataAcc"
          :duration="1000"
          :pagination="pagination"
          :loading="loading"
          striped
        />
      </n-card>
    </div>
    <div v-else><ForbiddenPage /></div>
  </div>
</template>

<script lang="ts" setup>
import ForbiddenPage from '@/views/ForbiddenPage.vue'
import { ref, h, computed, onMounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import {
  NCard,
  NDataTable,
  NGrid,
  NGi,
  NNumberAnimation,
  NStatistic,
  NButton,
  NForm,
  NFormItem,
  NInput
} from 'naive-ui'
const router = useRouter()
const loading = ref(true)
const columns: any = [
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

    sorter: 'default',
    filterOptions: [
      {
        label: 'Characterization',
        value: 'Characterization'
      },
      {
        label: 'Evaluation',
        value: 'Evaluation'
      }
    ],
    filter(value: any, row: any) {
      return ~row.catergory.indexOf(value)
    }
  },
  {
    title: 'Subcategory',
    key: 'subcategory',

    sorter: 'default',
    filterOptions: [
      {
        label: 'Agronomical',
        value: 'Agronomical'
      },
      {
        label: 'Morphological',
        value: 'Morphological'
      },
      {
        label: 'biotic stress',
        value: 'biotic stress'
      }
    ],
    filter(value: any, row: any) {
      return ~row.subcategory.indexOf(value)
    }
  },

  {
    title: 'Number of records',
    key: 'count',
    align: 'right',
    sorter: (row1: any, row2: any) => row1.count - row2.count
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
            router.push({
              name: 'PheneotypeDetail',
              params: { name: row['phenotype_abbreviation'] }
            })
          }
        },
        { default: () => 'View' }
      )
    }
  }
]

const columnsAccession: any = [
  {
    title: 'Accesssion Number',
    key: 'accesssionNumber',
    defaultSortOrder: 'ascend',
    sorter: 'default'
  },
  {
    title: 'Name (EN)',
    key: 'name_en',

    sorter: 'default'
  },
  {
    title: 'Name (TH)',
    key: 'name_th',

    sorter: 'default'
  },
  {
    title: 'Genotype id',
    key: 'genotypeid',

    sorter: 'default'
  },
  {
    title: 'Inferred cluster',
    key: 'inferred_cluster',
    align: 'right',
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
            router.push({
              name: 'AccessionInfo',
              params: { id: row['accesssionNumber'] }
            })
          }
        },
        { default: () => 'View' }
      )
    }
  }
]

const data = ref([])
const dataAccession = ref([])
const recordCount = ref(0)
const phenotypesCount = ref(0)
const tablePheno: any = ref(null)

const pagination = { pageSize: 10 }

async function fetchData(): Promise<
  { ok: true; data: any } | { ok: false; error: 'InvalidJson' | 'RequestFailed' }
> {
  try {
    const response = await fetch(`${import.meta.env.VITE_ENDPOINT_URL}/phenotype`, {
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
  } finally {
    loading.value = false
  }
}
const formValue = ref({
  id: '',
  name: '',
  abbre: ''
})
const formValueAcc = ref({
  id: '',
  nameTH: '',
  nameEN: '',
  genoId: ''
})
const filterData = computed(() => {
  if (formValue.value.id !== '' || formValue.value.name !== '' || formValue.value.abbre !== '') {
    return data.value.filter((item: any) => {
      const idCondition =
        !formValue.value.id ||
        (item.phenotype_id && ~item.phenotype_id.toString().indexOf(formValue.value.id))
      const nameCondition =
        !formValue.value.name || (item.name && ~item.name.toString().indexOf(formValue.value.name))
      const abbreCondition =
        !formValue.value.abbre ||
        (item.phenotype_abbreviation &&
          ~item.phenotype_abbreviation.toString().indexOf(formValue.value.abbre))

      return idCondition && nameCondition && abbreCondition
    })
  } else {
    return data.value
  }
})
const filterDataAcc = computed(() => {
  if (
    formValueAcc.value.id !== '' ||
    formValueAcc.value.nameTH !== '' ||
    formValueAcc.value.nameEN !== '' ||
    formValueAcc.value.genoId !== ''
  ) {
    return dataAccession.value.filter((item: any) => {
      const idCondition =
        !formValueAcc.value.id ||
        (item.accesssionNumber && ~item.accesssionNumber.toString().indexOf(formValueAcc.value.id))
      const nameTHCondition =
        !formValueAcc.value.nameTH ||
        (item.name_th && ~item.name_th.toString().indexOf(formValueAcc.value.nameTH))
      const nameENCondition =
        !formValueAcc.value.nameEN ||
        (item.name_en && ~item.name_en.toString().indexOf(formValueAcc.value.nameEN))
      const genoIdCondition =
        !formValueAcc.value.genoId ||
        (item.genotypeid && ~item.genotypeid.toString().indexOf(formValueAcc.value.genoId))

      return idCondition && nameTHCondition && nameENCondition && genoIdCondition
    })
  } else {
    return dataAccession.value
  }
})
const tableAcc: any = ref(null)
function clearFilters() {
  tablePheno.value.filter(null)
  formValue.value = { id: '', name: '', abbre: '' }
}
function clearFiltersAcc() {
  tableAcc.value.filter(null)
  formValueAcc.value = { id: '', nameEN: '', nameTH: '', genoId: '' }
}
const checkAuth = ref<boolean | null>(null)
onMounted(async () => {
  const res = await fetchData()
  if (res.ok) {
    recordCount.value = res.data['count_coll']
    phenotypesCount.value = res.data['count_pheno']
    data.value = res.data['data']
    dataAccession.value = res.data['data_geno']
    checkAuth.value = true
  } else checkAuth.value = false
})
</script>
