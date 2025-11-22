<template>
  <div ref="element"></div>
</template>
<script setup lang="ts">
const props = defineProps({
  pos: { type: Number, required: true },
  chro: { type: Number, required: true }
})
import { ref, onMounted } from 'vue'
import igv from 'igv'
import { useRoute } from 'vue-router'
const route = useRoute()
const element = ref(null)
async function fetchData() {
  const options = {
    reference: {
      cytobandURL:
        'https://s3.amazonaws.com/igv.broadinstitute.org/genomes/seq/b37/b37_cytoband.txt',
      fastaURL: `${import.meta.env.VITE_ENDPOINT_URL}/file/rice_irgsp_1_0_Sorted.fasta`,
      indexURL: `${import.meta.env.VITE_ENDPOINT_URL}/file/rice_irgsp_1_0_Sorted.fasta.fai`,
      name: 'FASTA'
    },
    locus: `chr${props.chro}:${props.pos - 10}-${props.pos + 10}`,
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
  igv.createBrowser(element.value, options)
}
onMounted(() => {
  fetchData()
})
</script>
