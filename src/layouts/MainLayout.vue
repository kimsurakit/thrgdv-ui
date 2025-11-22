<template>
  <n-layout has-sider position="absolute">
    <n-layout-sider
      bordered
      collapse-mode="width"
      :collapsed-width="64"
      :width="260"
      :collapsed="collapsed"
      show-trigger
      @collapse="collapsed = true"
      @expand="collapsed = false"
      :theme-overrides="layoutSiderThemeOverrides"
      :native-scrollbar="false"
    >
      <n-scrollbar>
        <div
          v-show="!collapsed"
          class="flex items-center justify-center h-16 overflow-hidden leading-10 whitespace-nowrap"
        >
          <img class="mr-2 h-8 w-auto" :src="imgUrl" alt="" />
          <h2 class="text-white text-md">THRice GDVis</h2>
        </div>
        <n-menu
          :collapsed="collapsed"
          :collapsed-width="64"
          :collapsed-icon-size="22"
          :options="menuOptions"
          :expand-icon="expandIcon"
          :theme-overrides="menuThemeOverrides"
        />
      </n-scrollbar>
    </n-layout-sider>
    <n-layout>
      <n-layout-header position="absolute" style="top: 0; left: 0; right: 0; z-index: 999">
        <nav class="bg-saffron">
          <div class="mx-auto max-w-8xl px-2 sm:px-6 lg:px-8">
            <div class="flex flex-1 items-center justify-center sm:items-stretch sm:justify-start">
              <div class="flex flex-shrink-0 items-center">
                <span class="text-white rounded-md px-3 py-2 text-lg font-bold">
                  Thai Rice Genetic Diversity Visualization</span
                >
              </div>
              <router-link
                v-if="!isAuthenticated"
                :to="{ name: 'login' }"
                class="relative flex h-16 items-center justify-end ml-auto"
              >
                <n-button strong secondary>
                  <span>Login</span>

                  <n-icon size="40">
                    <log-in />
                  </n-icon>
                </n-button>
              </router-link>
              <div v-else class="relative flex h-16 items-center justify-end ml-auto">
                <n-dropdown trigger="click" :options="options" @select="handleSelect">
                  <n-button strong secondary>
                    <span>{{ user.username }}</span>

                    <n-icon class="ml-2" size="30" :component="PersonCircleSharp"
                  /></n-button>
                </n-dropdown>
              </div>
            </div>
          </div>
        </nav>
      </n-layout-header>
      <n-scrollbar ref="scrollBar">
        <n-layout-content
          :theme-overrides="layoutContentThemeOverrides"
          style="min-height: 100vh; padding-top: 64px"
          id="main"
        >
          <n-breadcrumb class="px-6 py-5 bg-white">
            <template
              v-for="routeItem in breadcrumbList"
              :key="routeItem.name === 'Redirect' ? void 0 : routeItem.name"
            >
              <n-breadcrumb-item v-if="routeItem.meta.title" @click="goBack(routeItem.name)">
                {{ routeItem.meta.title }}
              </n-breadcrumb-item>
            </template>
          </n-breadcrumb>

          <div class="layout-content-main">
            <div class="main-view">
              <RouterView />
            </div>
          </div>
        </n-layout-content>
        <n-layout-footer bordered style="height: 64px; padding: 24px">
          <n-number-animation show-separator :from="0" :to="num" :active="true" />
          <span class="label">{{
            num <= 1 ? '&#32;Visitor' : '&#32;Visitors'
          }}</span></n-layout-footer
        >
      </n-scrollbar>
    </n-layout>
  </n-layout>
</template>

<script lang="ts" setup>
import imgUrl from '@/assets/logo2.png'
import {
  NLayout,
  NLayoutSider,
  NLayoutHeader,
  NLayoutContent,
  NLayoutFooter,
  NMenu,
  NButton,
  NBreadcrumb,
  NBreadcrumbItem,
  NNumberAnimation
} from 'naive-ui'

import { h, ref, onUpdated, computed, onMounted } from 'vue'
import { NIcon, NScrollbar, NDropdown } from 'naive-ui'
import type {
  MenuOption,
  MenuProps,
  LayoutSiderProps,
  LayoutContentProps,
  LayoutProps,
  ScrollbarInst
} from 'naive-ui'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { LogIn, CaretDownOutline, HomeOutline, PersonCircleSharp } from '@vicons/ionicons5'
import {
  DataScatter20Regular,
  DataLine20Regular,
  DataHistogram20Regular,
  DataPie20Regular,
  DataUsage24Regular
} from '@vicons/fluent'
import { useAuthStore } from '@/stores/AuthStore'
import { storeToRefs } from 'pinia'
const show = ref(true)
const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const { isAuthenticated, user } = storeToRefs(authStore)

type MenuThemeOverrides = NonNullable<MenuProps['themeOverrides']>
const layoutSiderThemeOverrides = {
  siderColor: '#264653',
  textColor: 'rgba(24, 127, 231, 1)'
}
const layoutContentThemeOverrides = {
  color: '#ebecf0'
}
const menuThemeOverrides: MenuThemeOverrides = {
  itemTextColor: 'rgba(255, 255, 255, 0.82)',
  arrowColor: 'rgba(255, 255, 255, 0.82)',
  itemIconColor: 'rgba(255, 255, 255, 0.9)',
  itemIconColorCollapsed: 'rgba(255, 255, 255, 0.9)',
  itemTextColorActive: 'rgba(255, 255, 255, 0.9)',
  itemTextColorActiveHover: 'rgba(255, 255, 255, 0.9)',
  itemColorActive: '#0f1c22',
  itemColorActiveHover: '#172b32',
  itemIconColorActive: 'rgba(255, 255, 255, 0.9)',
  itemIconColorActiveHover: 'rgba(255, 255, 255, 0.9)',
  fontSize: '13px'
}
const collapsed = ref(false)

const menuOptions = computed(() => [
  {
    label: 'Admin',
    key: 'admin',
    show: user.value.isAdmin,
    icon: () => h(NIcon, null, { default: () => h(DataUsage24Regular) }),
    children: [
      {
        label: 'User Management',
        key: 'users-management',
        children: [
          {
            label: () =>
              h(
                RouterLink,
                {
                  to: {
                    name: 'UserList'
                  }
                },
                { default: () => 'Approved Users ' }
              ),
            key: 'users-management'
          },
          {
            label: () =>
              h(
                RouterLink,
                {
                  to: {
                    name: 'ApprovedUsers'
                  }
                },
                { default: () => 'Waiting For Approval ' }
              ),
            key: 'approved-users'
          }
        ]
      },
      {
        label: 'Data management',
        key: 'data-management',
        children: [
          {
            label: () =>
              h(
                RouterLink,
                {
                  to: {
                    name: 'Permission'
                  }
                },
                { default: () => 'Access control' }
              ),
            key: 'permission'
          },
          {
            label: () =>
              h(
                RouterLink,
                {
                  to: {
                    name: 'phenotypeDataManage'
                  }
                },
                { default: () => 'Phenotype Data Management ' }
              ),
            key: 'phenotype-data-management'
          },
          {
            label: () =>
              h(
                RouterLink,
                {
                  to: {
                    name: 'gwasDataManagement'
                  }
                },
                { default: () => 'GWAS Data Management' }
              ),
            key: 'gwas-data-management'
          }
        ]
      }
    ]
  },
  {
    label: () =>
      h(
        RouterLink,
        {
          to: {
            name: 'home'
          }
        },
        { default: () => 'Home' }
      ),
    key: 'home',
    icon: () => h(NIcon, null, { default: () => h(HomeOutline) })
  },
  {
    label: () =>
      h(
        RouterLink,
        {
          to: {
            name: 'VariantVisualization'
          }
        },
        { default: () => 'Variant Visualization' }
      ),
    key: 'variant-visualization',
    icon: () => h(NIcon, null, { default: () => h(DataHistogram20Regular) })
  },
  {
    label: () =>
      h(
        RouterLink,
        {
          to: {
            name: 'PopulationGenetics'
          }
        },
        { default: () => 'Population Genetics' }
      ),

    key: 'population-genetics',
    icon: () => h(NIcon, null, { default: () => h(DataLine20Regular) })
  },
  {
    label: () =>
      h(
        RouterLink,
        {
          to: {
            name: 'PhenotypeData'
          }
        },
        { default: () => 'Phenotype Data' }
      ),
    key: 'phenotype-data',
    icon: () => h(NIcon, null, { default: () => h(DataPie20Regular) })
  },
  {
    label: () =>
      h(
        RouterLink,
        {
          to: {
            name: 'gwas'
          }
        },
        { default: () => 'GWAS & variant annotation' }
      ),
    key: 'gwas-variant-anontation',
    icon: () => h(NIcon, null, { default: () => h(DataScatter20Regular) })
  }
])
const generator: any = (routerMap: any) => {
  return routerMap.map((item: any) => {
    const currentMenu = {
      ...item,
      label: item.meta.title,
      key: item.name,
      disabled: item.path === '/'
    }
    if (item.name === 'PheneotypeDetail') {
      currentMenu.meta.title = route.params.name
    }
    if (
      item.name === 'AccessionInfo' ||
      item.name === 'gene' ||
      item.name === 'ExperimentsDetail' ||
      item.name === 'ExperimentsPhenotype' ||
      item.name === 'variant'
    ) {
      currentMenu.meta.title = route.params.id
    }

    return currentMenu
  })
}

const breadcrumbList = computed(() => {
  return generator(route.matched)
})

const scrollBar = ref<ScrollbarInst | null>(null)

const options = [
  {
    label: 'Profile',
    key: 'profile'
  },
  {
    label: 'Logout',
    key: 'logout'
  }
]

const num = ref(0)

function handleSelect(key: string | number) {
  if (key === 'logout') logout()
  else router.push({ name: 'UserProfile' })
}

function expandIcon() {
  return h(NIcon, null, { default: () => h(CaretDownOutline) })
}
function logout() {
  authStore.logout()
  router.push({ name: 'home' })
}
function goBack(key: string) {
  router.push({ name: key })
}
onUpdated(() => {
  console.log(scrollBar.value)
  if (scrollBar.value) scrollBar.value.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
})
async function getVisitorNumber() {
  const response = await fetch(`${import.meta.env.VITE_ENDPOINT_URL}/sample_run_report`)

  if (response.ok) {
    const res = await response.json()
    num.value = res.activeUsers
  }
}
onMounted(() => {
  getVisitorNumber()
})
</script>
<style scoped>
.layout-content-main {
  margin: 0 10px 80px 10px;
  position: relative;
  padding-top: 24px;
}

.main-view-fix {
  padding-top: 44px;
}
</style>
