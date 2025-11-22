import { ref, computed, reactive } from 'vue'
import { defineStore } from 'pinia'
import { useRouter } from 'vue-router'

interface User {
  username: string
  email: string
  firstName: string
  lastName: string
  id: number | null
  isActive: boolean
  isAdmin: boolean
}

export const useAuthStore = defineStore('AuthStore', () => {
  const router = useRouter()
  const authId = ref('')
  const isAuthenticated = ref(false)

  const user = ref<User>({
    username: '',
    email: '',
    firstName: '',
    lastName: '',
    id: null,
    isActive: false,
    isAdmin: false
  })

  async function verifyAuth() {
    const res = await fetch(`${import.meta.env.VITE_ENDPOINT_URL}/auth/jwt/verify/`, {
      method: 'post',
      credentials: 'include'
    })
    if (res.ok) {
      isAuthenticated.value = true
      await getUser()
    } else {
      isAuthenticated.value = false
    }
  }
  async function logout() {
    const res = await fetch(`${import.meta.env.VITE_ENDPOINT_URL}/auth/jwt/destory/`, {
      method: 'post',
      credentials: 'include'
    })
    user.value = {
      username: '',
      email: '',
      firstName: '',
      lastName: '',
      id: null,
      isActive: false,
      isAdmin: false
    }
    isAuthenticated.value = false
    router.push({ name: 'home' })
  }
  async function getUser(): Promise<
    { ok: true } | { ok: false; error: 'InvalidJson' | 'RequestFailed' }
  > {
    try {
      const response = await fetch(`${import.meta.env.VITE_ENDPOINT_URL}/auth/users/me`, {
        credentials: 'include'
      })
      if (!response.ok) throw new Error('Not OK!')
      try {
        const data = await response.json()
        user.value.username = data['username']
        user.value.firstName = data['first_name']
        user.value.lastName = data['last_name']
        user.value.email = data['email']
        user.value.isActive = data['is_active']
        user.value.isAdmin = data['is_staff']
        user.value.id = data['id']
        return { ok: true }
      } catch (jsonError) {
        return { ok: false, error: 'InvalidJson' }
      }
    } catch (error) {
      return { ok: false, error: 'RequestFailed' }
    }
  }
  return { authId, isAuthenticated, verifyAuth, logout, user, getUser }
})
