import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useCompareStore = defineStore('compare', () => {
  const accessionNumbers = ref([])

  return { accessionNumbers }
})
