import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import '@/assets/main.scss'
import '@fortawesome/fontawesome-free/css/all.css'
import 'leaflet/dist/leaflet.css'
import './assets/tailwind.css'
import { createPinia } from 'pinia'

import { useAuthService } from '@/composable/auth/useAuthService'
const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

const { initializeAuth } = useAuthService()

initializeAuth().then(() => {
  app.mount('#app')
})
