<template>
  <n-form ref="formRef" :model="modelRef" :rules="rules" :disabled="loading">
    <n-grid :cols="16" :x-gap="16">
      <n-form-item-gi :span="16" label="Username" path="username">
        <n-input v-model:value="modelRef.username" />
      </n-form-item-gi>
      <n-form-item-gi :span="16" label="Email" path="email">
        <n-input v-model:value="modelRef.email" />
      </n-form-item-gi>
      <n-form-item-gi :span="8" label="First Name" path="first_name">
        <n-input v-model:value="modelRef.first_name" />
      </n-form-item-gi>
      <n-form-item-gi :span="8" label="Last Name" path="last_name">
        <n-input v-model:value="modelRef.last_name" />
      </n-form-item-gi>
      <n-form-item-gi :span="16" label="Institute" path="institute">
        <n-input v-model:value="modelRef.institute" />
      </n-form-item-gi>
      <n-gi :span="16" class="mb-4">
        <ul class="list-disc list-inside">
          <li v-for="item in passwordRule" :class="item.class" :key="item.title">
            {{ item.title }}
          </li>
        </ul>
      </n-gi>

      <n-form-item-gi :span="16" label="Password" path="password">
        <n-input
          type="password"
          v-model:value="modelRef.password"
          show-password-on="click"
          @input="handlePasswordInput"
        />
      </n-form-item-gi>

      <n-form-item-gi
        :span="16"
        ref="rPasswordFormItemRef"
        label="Confirm Password"
        path="re_password"
      >
        <n-input type="password" v-model:value="modelRef.re_password" show-password-on="click" />
      </n-form-item-gi>
      <n-form-item-gi :span="16">
        <n-button
          @click.prevent="handleValidateButtonClick"
          type="primary"
          block
          secondary
          strong
          :disabled="loading"
        >
          Sign Up
        </n-button>
      </n-form-item-gi>
    </n-grid>
  </n-form>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import type { FormInst, FormItemInst, FormItemRule, FormValidationError, FormRules } from 'naive-ui'
import { NForm, NButton, NInput, useMessage, NFormItemRow, NGrid, NFormItemGi, NGi } from 'naive-ui'
import { diff_match_patch, DIFF_EQUAL } from 'diff-match-patch'
const dmp = new diff_match_patch()
interface ModelType {
  username: string | null
  password: string | null
  re_password: string | null
  first_name: string | null
  last_name: string | null
  institute: string | null
  email: string | null
}
const router = useRouter()
const formRef = ref<FormInst | null>(null)
const rPasswordFormItemRef = ref<FormItemInst | null>(null)
const message = useMessage()
const loading = ref(false)
const modelRef: any = ref<ModelType>({
  username: '',
  password: '',
  email: '',
  re_password: '',
  first_name: '',
  last_name: '',
  institute: ''
})
const userNameError: any = ref([])
const emailError: any = ref([])
const firstNameError: any = ref([])
const lastNameError: any = ref([])
const instituteError: any = ref([])
const passwordError: any = ref([])
const passwordRule = computed(() => {
  return [
    {
      title: ' Your password can’t be too similar to your other personal information.',
      class: validateSimilarity(modelRef.value.password) ? 'text-red-500' : 'text-green-700'
    },
    {
      title: ' Your password must contain at least 8 characters.',
      class: modelRef.value.password?.length < 8 ? 'text-red-500' : 'text-green-700'
    },
    {
      title: ' Your password can’t be entirely numeric.',
      class: modelRef.value.password
        ? isDigit(modelRef.value.password)
          ? 'text-red-500'
          : 'text-green-700'
        : 'text-red-500'
    },
    {
      title: ' Your password must contain at least one uppercase letter.',
      class: modelRef.value.password
        ? hasNoUpperCase(modelRef.value.password)
          ? 'text-red-500'
          : 'text-green-700'
        : 'text-red-500'
    }
  ]
})
function validatePasswordStartWith(rule: FormItemRule, value: string): boolean {
  return (
    !!modelRef.value.password &&
    modelRef.value.password.startsWith(value) &&
    modelRef.value.password.length >= value.length
  )
}
function validatePasswordSame(rule: FormItemRule, value: string): boolean {
  return value === modelRef.value.password
}

const rules = {
  username: [
    {
      required: true,
      message: 'username is required',
      trigger: ['input', 'blur']
    },
    {
      key: 'username',
      validator: (rule: FormItemRule, value: number) => {
        return userNameError.value.length === 0
      },
      message: () => userNameError.value.toString()
    }
  ],
  email: [
    {
      required: true,
      message: 'email is required',
      trigger: ['input', 'blur']
    },
    {
      key: 'email',
      validator: (rule: FormItemRule, value: number) => {
        return emailError.value.length === 0
      },
      message: () => emailError.value.toString()
    }
  ],
  first_name: [
    {
      required: true,
      message: 'first name is required',
      trigger: ['input', 'blur']
    },
    {
      key: 'firstName',
      validator: (rule: FormItemRule, value: number) => {
        return firstNameError.value.length === 0
      },
      message: () => firstNameError.value.toString()
    }
  ],
  last_name: [
    {
      required: true,
      message: 'last name is required',
      trigger: ['input', 'blur']
    },
    {
      key: 'lastName',
      validator: (rule: FormItemRule, value: number) => {
        return lastNameError.value.length === 0
      },
      message: () => lastNameError.value.toString()
    }
  ],
  institute: [
    {
      required: true,
      message: 'institute is required',
      trigger: ['input', 'blur']
    },
    {
      key: 'institute',
      validator: (rule: FormItemRule, value: number) => {
        return instituteError.value.length === 0
      },
      message: () => instituteError.value.toString()
    }
  ],
  password: [
    {
      required: true,
      message: 'password is required',
      trigger: ['input', 'blur']
    },
    {
      key: 'password',
      validator: (rule: FormItemRule, value: number) => {
        return passwordError.value.length === 0
      },
      message: () => passwordError.value.toString()
    }
  ],
  re_password: [
    {
      required: true,
      message: 'Re-entered password is required',
      trigger: ['input', 'blur']
    },
    {
      validator: validatePasswordStartWith,
      message: 'Password is not same as re-entered password!',
      trigger: 'input'
    },
    {
      validator: validatePasswordSame,
      message: 'Password is not same as re-entered password!',
      trigger: ['blur', 'password-input']
    }
  ]
}

function handlePasswordInput() {
  if (modelRef.value.re_password) {
    rPasswordFormItemRef.value?.validate({ trigger: 'password-input' })
  }
}
async function handleValidateButtonClick(e: MouseEvent) {
  e.preventDefault()
  await formRef.value?.validate(async (errors: Array<FormValidationError> | undefined) => {
    if (!errors) {
      loading.value = true
      const messageReactive = message.loading('Verifying', {
        duration: 0
      })
      try {
        const response = await fetch(`${import.meta.env.VITE_ENDPOINT_URL}/auth/users/`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(modelRef.value)
        })

        if (!response.ok) {
          // Handle non-OK responses
          const result = await response.json()

          if ('username' in result) {
            userNameError.value = [...result['username']]
            formRef.value?.validate(
              (errors) => {
                if (errors) {
                  console.error(errors)
                }
              },
              (rule) => {
                return rule?.key === 'username'
              }
            )
            userNameError.value = []
          }
          if ('email' in result) {
            emailError.value = [...result['email']]
            formRef.value?.validate(
              (errors) => {
                if (errors) {
                  console.error(errors)
                }
              },
              (rule) => {
                return rule?.key === 'email'
              }
            )
            emailError.value = []
          }
          if ('password' in result) {
            passwordError.value = [...result['password']]
            formRef.value?.validate(
              (errors) => {
                if (errors) {
                  console.error(errors)
                }
              },
              (rule) => {
                return rule?.key === 'password'
              }
            )
            passwordError.value = []
          }
          if ('first_name' in result) {
            firstNameError.value = [...result['first_name']]
            formRef.value?.validate(
              (errors) => {
                if (errors) {
                  console.error(errors)
                }
              },
              (rule) => {
                return rule?.key === 'firstName'
              }
            )
            firstNameError.value = []
          }
          if ('last_name' in result) {
            lastNameError.value = [...result['last_name']]
            formRef.value?.validate(
              (errors) => {
                if (errors) {
                  console.error(errors)
                }
              },
              (rule) => {
                return rule?.key === 'lastName'
              }
            )
            lastNameError.value = []
          }
          if ('institute' in result) {
            instituteError.value = [...result['institute']]
            formRef.value?.validate(
              (errors) => {
                if (errors) {
                  console.error(errors)
                }
              },
              (rule) => {
                return rule?.key === 'institute'
              }
            )
            instituteError.value = []
          }
          message.error('Invalid')
        } else {
          message.success('Valid')
          const result = await response.json()
          router.push({ name: 'register' })
        }

        // Optionally, you can return or further process the result here
      } catch (error: any) {
        console.error('Error:', error.message)
        // Handle other errors, such as network issues or parsing errors
      } finally {
        loading.value = false
        messageReactive.destroy()
      }
    } else {
      message.error('Invalid')
    }
  })
}
function isDigit(str: string) {
  return /^\d+$/.test(str)
}
function hasNoUpperCase(password: string) {
  return ![...password].some((char) => char >= 'A' && char <= 'Z')
}

function exceedsMaximumLengthRatio(password: any, maxSimilarity: any, value: any) {
  const pwdLen = password.length
  const lengthBoundSimilarity = (maxSimilarity / 2) * pwdLen
  const valueLen = value.length
  return pwdLen >= 10 * valueLen && valueLen < lengthBoundSimilarity
}
const userAttributes = ['username', 'first_name', 'last_name', 'email']
function validateSimilarity(password: any) {
  if (!password) {
    return true
  }
  const passwordLower = password.toLowerCase()
  for (const attributeName of userAttributes) {
    const value = modelRef.value[attributeName]
    console.log(value)

    if (!value || typeof value !== 'string') {
      continue
    }
    const valueLower = value.toLowerCase()
    const valueParts = valueLower.split(/\W+/).concat([valueLower])

    for (const valuePart of valueParts) {
      if (exceedsMaximumLengthRatio(passwordLower, 0.7, valuePart)) {
        continue
      }
      const similarity = getQuickRatio(passwordLower, valuePart)
      if (similarity >= 0.7) {
        return true
      }
    }
  }
}
function getQuickRatio(a: any, b: any) {
  const diffs = dmp.diff_main(a, b)
  dmp.diff_cleanupSemantic(diffs)
  let totalLength = 0
  let commonLength = 0

  for (const [op, text] of diffs) {
    totalLength += text.length
    if (op === DIFF_EQUAL) {
      commonLength += text.length
    }
  }

  return commonLength / totalLength
}
</script>
