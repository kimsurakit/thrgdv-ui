<template>
  <n-card title="Variant Visualization ">
    <div class="p-3">
      <n-menu mode="horizontal" :options="menuOptions" :theme-overrides="menuThemeOverrides" />
    </div>
    <RouterView />
  </n-card>
</template>

<script lang="ts" setup>
import { h, ref } from 'vue'
import { NCard, NMenu } from 'naive-ui'

import { RouterLink } from 'vue-router'
import type { MenuProps } from 'naive-ui'

type MenuThemeOverrides = NonNullable<MenuProps['themeOverrides']>
const menuThemeOverrides: MenuThemeOverrides = {
  borderColorHorizontal: 'rgba(34, 34, 170, 1)',

  color: '#F7F7FA'
}

const menuOptions = [
  {
    label: () =>
      h(
        RouterLink,
        {
          to: {
            name: 'VCF'
          }
        },
        { default: () => 'VCF' }
      ),
    key: 'VCF'
  },
  {
    label: () =>
      h(
        RouterLink,
        {
          to: {
            name: 'IGV'
          }
        },
        { default: () => 'IGV' }
      ),
    key: 'IGV'
  },
  {
    label: () =>
      h(
        RouterLink,
        {
          to: {
            name: 'SNP'
          }
        },
        { default: () => 'SNP' }
      ),

    key: 'SNP'
  }
]
</script>
