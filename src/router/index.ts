import { createRouter, createWebHistory } from 'vue-router'
const HomeView = () => import('../views/HomeView.vue')
const useAuthentication = () => import('@/views/auth/AuthenticationView.vue')
const NotFound = () => import('@/views/NotFound.vue')
const AboutView = () => import('../views/AboutView.vue')
const EditRating = () => import('@/components/rating/EditRating.vue')
const ChangePassword = () => import('@/components/forms/ChangePassword.vue')
import { useAuthStore } from '@/stores/authStore'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: {
        pageTitle: 'Vibe Zone'
      }
    },
    {
      path: '/about',
      name: 'about',
      component: AboutView,
      meta: { pageTitle: 'About Us - Vibe Zone' }
    },
    {
      path: '/auth',
      name: 'auth',
      component: useAuthentication,
      meta: {
        requiresUnAuth: true,
        pageTitle: 'Authentication'
      }
    },

    {
      path: '/change-password',
      name: 'change-password',
      component: ChangePassword,
      meta: {
        requiresAuth: true,
        pageTitle: 'Change Password'
      }
    },
    {
      path: '/:notFound(.*)',
      component: NotFound,
      name: 'NotFound',
      meta: {
        pageTitle: 'Page Not Found'
      }
    }
  ]
})

router.beforeEach((to, _, next) => {
  const authStore = useAuthStore()
  const isLoggedIn = authStore.isLoggedIn

  if (to.meta.requiresAuth && !isLoggedIn) {
    next({ path: 'auth', query: { redirect: to.fullPath } })
  } else if (to.meta.requiresUnAuth && isLoggedIn) {
    next('/')
  } else {
    document.title = typeof to.meta.pageTitle === 'string' ? to.meta.pageTitle : 'Default Title'
    next()
  }
})

export default router
