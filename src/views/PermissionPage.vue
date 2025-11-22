<template>
  <n-card title=" Data Management ">
    <n-card>
      <n-space vertical>
        <n-data-table :columns="columns" :data="data" :pagination="false" :bordered="false" />
      </n-space>
    </n-card>
  </n-card>
</template>
<script lang="ts" setup>
import { ref, h } from 'vue'
import type { CSSProperties } from 'vue'
import { useMessage } from 'naive-ui'
import { NCard, NSpace, NDataTable, NSwitch, NIcon } from 'naive-ui'
import { LockClosed, LockOpen } from '@vicons/ionicons5'
const message = useMessage()
const columns = [
  {
    title: 'DataId',
    key: 'id'
  },
  {
    title: 'Name',
    key: 'name'
  },
  {
    title: 'Description',
    key: 'description'
  },
  {
    title: 'Accesss control',
    key: 'requires_authentication',
    render(row: any) {
      return h(
        NSwitch,
        {
          defaultValue: row.requires_authentication,
          onUpdateValue: (value) => {
            updatePermission(row.id, value)
          },
          size: 'large',
          railStyle: railStyle
        },
        {
          'checked-icon': () => h(NIcon, { color: '#1c1c1c' }, { default: () => h(LockClosed) }),
          'unchecked-icon': () => h(NIcon, { color: '#636363' }, { default: () => h(LockOpen) })
        }
      )
    }
  }
]
const data = ref([])
const railStyle = ({ focused, checked }: { focused: boolean; checked: boolean }) => {
  const style: CSSProperties = {}
  if (checked) {
    style.background = '#2080f0'
    if (focused) {
      style.boxShadow = '0 0 0 2px #2080f040'
    }
  } else {
    if (focused) {
      style.boxShadow = '0 0 0 2px #636363'
    }
  }
  return style
}

async function getTodo(): Promise<
  { ok: true } | { ok: false; error: 'InvalidJson' | 'RequestFailed' }
> {
  try {
    const response = await fetch(`${import.meta.env.VITE_ENDPOINT_URL}/page-permission`, {
      credentials: 'include'
    })
    if (!response.ok) throw new Error('Not OK!')
    try {
      data.value = await response.json()
      return { ok: true }
    } catch (jsonError) {
      return { ok: false, error: 'InvalidJson' }
    }
  } catch (error) {
    return { ok: false, error: 'RequestFailed' }
  }
}
async function updatePermission(
  id: number,
  value: boolean
): Promise<{ ok: true; data: any } | { ok: false; error: 'InvalidJson' | 'RequestFailed' }> {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_ENDPOINT_URL}/page-permission/${id}/update/`,
      {
        credentials: 'include',

        method: 'PATCH', // Use PATCH method for partial updates
        headers: {
          'Content-Type': 'application/json' // Specify JSON content type
        },
        body: JSON.stringify({
          requires_authentication: value
        })
      }
    )
    if (!response.ok) {
      message.error('Error')
      throw new Error('Not OK!')
    }
    try {
      const data = await response.json()
      message.success('Updated')
      return { ok: true, data }
    } catch (jsonError) {
      message.error('Error')
      return { ok: false, error: 'InvalidJson' }
    }
  } catch (error) {
    message.error('Error')
    return { ok: false, error: 'RequestFailed' }
  }
}

getTodo()
</script>
