import { createFetch } from '@vueuse/core'
import { useAuthStore } from '@/stores/AuthStore'
const authStore = useAuthStore()

export const useFetchPermission = createFetch({
  baseUrl: `${import.meta.env.VITE_ENDPOINT_URL}`,
  options: {
    async beforeFetch({ options }) {
      if (authStore.isAuthenticated) {
        await authStore.verifyAuth()
      }

      options.headers['ngrok-skip-browser-warning'] = 1

      return { options }
    }
  },
  fetchOptions: {
    mode: 'cors'
  }
})
