<template>
  <div v-show="checkAuth !== null">
    <div v-show="checkAuth" ref="element"></div>
    <ForbiddenPage v-if="!checkAuth" />
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import igv from 'igv'
import ForbiddenPage from '@/views/ForbiddenPage.vue'
import { useAuthStore } from '@/stores/AuthStore'
import { storeToRefs } from 'pinia'
import { getPermissionData } from '@/utils/helper'
const element = ref(null)
const authStore = useAuthStore()
const { isAuthenticated } = storeToRefs(authStore)
const checkAuth = ref<boolean | null>(null)

var options = {
  reference: {
    name: 'FASTA',
    cytobandURL: 'https://s3.amazonaws.com/igv.broadinstitute.org/genomes/seq/b37/b37_cytoband.txt',
    fastaURL: `${import.meta.env.VITE_ENDPOINT_URL}/file/rice_irgsp_1_0_Sorted.fasta`,
    indexURL: `${import.meta.env.VITE_ENDPOINT_URL}/file/rice_irgsp_1_0_Sorted.fasta.fai`
  },
  locus: 'chr3:31390000-31410000',
  tracks: [
    {
      type: 'variant',
      format: 'vcf',
      indexURL: `${import.meta.env.VITE_ENDPOINT_URL}/file/filteredMAF05Miss30_nogeno.vcf.gz.gz`,
      url: `${import.meta.env.VITE_ENDPOINT_URL}/file/filteredMAF05Miss30_nogeno.vcf.gz`,
      name: 'VCF',
      order: 1
    },
    {
      name: 'GFF3',
      color: 'blue',
      altColor: 'red',
      url: `${import.meta.env.VITE_ENDPOINT_URL}/file/Oryza_sativa.IRGSP-1.0.49chrv2.gff3`,
      order: 2,
      format: 'gff3',
      type: 'annotation'
    }
  ],
  promisified: false,
  minimumBases: 40,
  showIdeogram: true,
  showTrackLabelButton: true,
  showTrackLabels: true,
  showCursorTrackingGuideButton: true,
  showCursorTrackingGuide: false,
  showCenterGuideButton: true,
  showCenterGuide: false,
  showSampleNames: false,
  showSVGButton: true,
  showControls: true,
  showNavigation: true,
  showRuler: true,
  flanking: 1000,
  pairsSupported: true,
  showChromosomeWidget: true
}

onMounted(async () => {
  const data = await getPermissionData('igv')

  await authStore.verifyAuth()
  if (data.ok && data.data.requires_authentication && !isAuthenticated.value) {
    checkAuth.value = false
  } else {
    checkAuth.value = true
    igv.createBrowser(element.value, options)
  }
})
</script>
