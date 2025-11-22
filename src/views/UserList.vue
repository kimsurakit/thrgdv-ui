<template>
  <n-card title="User Management">
    <n-p>
      You have selected {{ checkedRowKeys.length }} row{{ checkedRowKeys.length < 2 ? '' : 's' }}.
    </n-p>
    <n-space vertical>
      <n-data-table
        :columns="columns"
        :data="data"
        :pagination="pagination"
        :bordered="false"
        :row-key="rowKey"
        @update:checked-row-keys="handleCheck"
      />
    </n-space>
    <n-space>
      <n-popconfirm @positive-click="rejectUsers">
        <template #trigger>
          <n-button :disabled="!checkedRowKeys.length" type="error">Deactivate User</n-button>
        </template>
        Are you sure you want to unactive these users?
      </n-popconfirm>
    </n-space>
  </n-card>
</template>
<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import { useMessage } from 'naive-ui'
import { NCard, NSpace, NDataTable, NP, NButton, NPopconfirm } from 'naive-ui'
const show = ref(false)
const checkedRowKeys = ref([])
const rowKey = (row: any) => row.id
const pagination = { pageSize: 10 }
const message = useMessage()
const columns: any = [
  {
    type: 'selection'
  },
  {
    title: 'ID',
    key: 'id'
  },
  {
    title: 'First name',
    key: 'first_name'
  },
  {
    title: 'Last name',
    key: 'last_name'
  },
  {
    title: 'Email',
    key: 'email'
  },
  {
    title: 'Institute',
    key: 'institute'
  },
  {
    title: 'Approved Date ',
    key: 'approved_date_formated'
  }
]
const data = ref([])
async function getUsers(): Promise<
  { ok: true } | { ok: false; error: 'InvalidJson' | 'RequestFailed' }
> {
  try {
    const response = await fetch(`${import.meta.env.VITE_ENDPOINT_URL}/api/user-active-list/`, {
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
async function rejectUsers(): Promise<
  { ok: true; data: any } | { ok: false; error: 'InvalidJson' | 'RequestFailed' }
> {
  try {
    const response = await fetch(`${import.meta.env.VITE_ENDPOINT_URL}/api/user-active-list/`, {
      credentials: 'include',

      method: 'POST', // Use PATCH method for partial updates
      headers: {
        'Content-Type': 'application/json' // Specify JSON content type
      },
      body: JSON.stringify({
        user_ids: checkedRowKeys.value
      })
    })
    if (!response.ok) {
      message.error('Error')
      throw new Error('Not OK!')
    }
    try {
      message.success('Updated')
      await getUsers()
      checkedRowKeys.value = []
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

function handleCheck(rowKeys: any) {
  checkedRowKeys.value = rowKeys
}
onMounted(() => {
  getUsers()
})
</script>
