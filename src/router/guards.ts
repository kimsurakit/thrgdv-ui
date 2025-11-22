import type { Router } from 'vue-router'
import { useAuthStore } from '@/stores/AuthStore'
import { getPermissionData } from '@/utils/helper'
import { storeToRefs } from 'pinia'
export function createRouterGuards(router: Router) {
  const authStore = useAuthStore()
  const { isAuthenticated, user } = storeToRefs(authStore)
  router.beforeEach(async (to, from, next) => {
    const Loading = window['$loading'] || null
    const adminPage = ['Admin', 'gwasDataManagement', 'phenotypeDataManage']
    Loading && Loading.start()

    if (
      // make sure the user is authenticated
      to.name === 'login'
    ) {
      await authStore.verifyAuth()
      if (isAuthenticated.value) next({ name: 'home' })
    }
    if (to.name === 'PopulationGenetics') {
      const data = await getPermissionData('pca')
      await authStore.verifyAuth()
      if (data.ok && data.data.requires_authentication && !isAuthenticated.value) {
        next({ name: '401' })
      } else {
        next()
      }
    }
    if (to.name === 'gwas') {
      const data = await getPermissionData('gwas')
      await authStore.verifyAuth()
      if (data.ok && data.data.requires_authentication && !isAuthenticated.value) {
        next({ name: '401' })
      } else {
        next()
      }
    }
    if (adminPage.includes(to.matched[0].name as string)) {
      await authStore.verifyAuth()

      if (!isAuthenticated.value || !user.value.isAdmin) {
        next({ name: '401' })
      }
    }
    next()
  })

  router.afterEach((to, _, failure) => {
    const Loading = window['$loading'] || null
    Loading && Loading.finish()
  })
}
