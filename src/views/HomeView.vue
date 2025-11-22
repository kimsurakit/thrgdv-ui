<template>
  <div class="grid grid-rows-auto grid-cols-3 gap-y-4">
    <div class="row-span-1 col-span-2 my-auto prose prose-slate lg:prose-lg max-w-none mx-8">
      <h2>Thai Rice Genetic Diversity Visualization</h2>

      <p class="lead">
        An interactive report for genetic diversity and population structure analysis of nation-wide
        rice in Thailand.
      </p>
    </div>
    <div class="row-span-1 col-span-1">
      <div class="flex flex-col items-center justify-center gap-y-3">
        <img class="w-5/6" :src="imgUrl" />

        <router-link :to="{ name: 'VariantVisualization' }">
          <button
            class="bg-[#c6a015] px-4 py-2 font-semibold text-sm text-white rounded-md shadow-sm hover:scale-125 ease-in duration-100"
          >
            Explore &gt;&gt;
          </button>
        </router-link>
      </div>
    </div>
    <div class="row-span-1 col-span-3">
      <div class="prose prose-slate mx-8 max-w-none">
        <p class="indent-8">
          Rice Department researchers and colleagues performed analysis of Genotyping-By-Sequencing
          data for 300 rice accessions selected from across four regions in Thailand to investigate
          genetic diversity and population structure in Thai rice germplasm.
        </p>
        <p>
          This interactive report provides visualization tools to explore variants called against
          the Nipponbare IRGSP-1.0 reference genome and inferred subpopulations that were identified
          in the dataset using PCA, ADMIXTURE and Phylogenetic tree
        </p>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import imgUrl from '@/assets/logo2.png'
</script>
