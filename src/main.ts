import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { setupNaiveDiscreteApi } from '@/plugins'
import App from './App.vue'
import router from './router'
import { createRouterGuards } from './router/guards'
import { VueRecaptchaPlugin } from 'vue-recaptcha'
import { createHead } from '@unhead/vue'
import VueGtag from 'vue-gtag'
const app = createApp(App)
setupNaiveDiscreteApi()
app.use(createPinia())
app.use(router)

createRouterGuards(router)
const head = createHead()
app.use(head)
app.use(VueRecaptchaPlugin, {
  v3SiteKey: '6LctbqMpAAAAAMYOVKVWYLY7hbPwNuXg029pgTY1'
})

app.use(
  VueGtag,
  {
    config: {
      id: 'G-KYLVX4RTL4'
    }
  },
  router
)
// https://www.naiveui.com/en-US/os-theme/docs/style-conflict#About-Tailwind's-Preflight-Style-Override
const meta = document.createElement('meta')
meta.name = 'naive-ui-style'
document.head.appendChild(meta)

app.mount('#app')
