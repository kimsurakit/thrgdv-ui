<template>
  <div ref="element"></div>
</template>
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import igv from 'igv'
import { useRoute } from 'vue-router'
const route = useRoute()
const element = ref(null)
async function fetchData() {
  let result

  const res = await fetch(`${import.meta.env.VITE_ENDPOINT_URL}/igv_view/${route.params.id}`, {
    credentials: 'include'
  })
  result = await res.json()
  result = result[0]

  const options = {
    locus: `${result.chromosome}:${result.start}-${result.stop}`,
    reference: {
      cytobandURL:
        'https://s3.amazonaws.com/igv.broadinstitute.org/genomes/seq/b37/b37_cytoband.txt',
      fastaURL: `${import.meta.env.VITE_ENDPOINT_URL}/file/rice_irgsp_1_0_Sorted.fasta`,
      indexURL: `${import.meta.env.VITE_ENDPOINT_URL}/file/rice_irgsp_1_0_Sorted.fasta.fai`,
      name: 'FASTA'
    },
    // tracks: [
    //   {
    //     type: 'gwas',
    //     format: 'gwas',
    //     name: 'GWAS Data',
    //     url: 'http://127.0.0.1:8000/static/Oryza_sativa.IRGSP-1.0.49chr_geneonly_header.bed',
    //     indexed: false
    //   }
    // ]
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
