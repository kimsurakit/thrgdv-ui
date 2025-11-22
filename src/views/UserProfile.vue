<template>
  <div>
    <n-grid :x-gap="24">
      <n-grid-item span="6">
        <n-card :bordered="false" size="small" class="proCard">
          <n-thing
            class="thing-cell"
            v-for="item in typeTabList"
            :key="item.key"
            :class="{ 'thing-cell-on': type === item.key }"
            @click="switchType(item)"
          >
            <template #header>{{ item.name }}</template>
            <template #description>{{ item.desc }}</template>
          </n-thing>
        </n-card>
      </n-grid-item>
      <n-grid-item span="18">
        <n-card :bordered="false" size="small" :title="typeTitle" class="proCard">
          <UserSetting v-if="type === 1" />
          <UserPassword v-if="type === 2" />
        </n-card>
      </n-grid-item>
    </n-grid>
  </div>
</template>
<script lang="ts" setup>
import { ref } from 'vue'
import { NGrid, NThing, NCard, NGridItem } from 'naive-ui'
import UserSetting from './UserSetting.vue'
import UserPassword from './UserPassword.vue'
const typeTabList: any = [
  {
    name: 'Edit User',

    key: 1
  },
  {
    name: 'Change Password',

    key: 2
  }
]

const type = ref(1)
const typeTitle = ref('Edit User')

function switchType(e: any) {
  type.value = e.key
  typeTitle.value = e.name
}
</script>
<style scoped>
.thing-cell {
  margin: 0 -16px 10px;
  padding: 5px 16px;
}
.thing-cell:hover {
  background: #f3f3f3;
  cursor: pointer;
}
.thing-cell-on {
  background: #f0faff;
  color: #2d8cf0;
}
.thing-cell-on:hover {
  background: #f0faff;
}
</style>
