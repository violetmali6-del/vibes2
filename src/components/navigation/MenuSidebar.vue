<!-- MenuSidebar -->
<template>
  <aside class="fixed top-0 left-0 h-full flex z-50">
    <!-- Sidebar Toggle Button -->
    <div class="w-12 bg-white shadow-md flex flex-col items-center space-y-10 py-6">
      <button class="text-green-900 text-2xl" @click="toggleMainMenu">
        <i class="fa-solid fa-bars"></i>
      </button>

      <!-- User Profile Button -->
      <div class="relative">
        <div v-if="isLoggedIn" class="cursor-pointer" @click="toggleProfileMenu">
          <div class="w-10 h-10 bg-green-900 rounded-full p-2 flex items-center justify-center">
            <i class="fa-solid fa-user text-white text-xl"></i>
          </div>
          <div class="cursor-pointer text-green-900 text-center">Me</div>
        </div>
        <div v-else>
          <router-link to="/auth" class="flex flex-col items-center space-y-1 text-green-900">
            <div class="w-10 h-10 bg-green-900 rounded-full p-2 flex items-center justify-center">
              <i class="fa-solid fa-user text-white text-xl"></i>
            </div>
            <span class="text-sm">Login</span>
          </router-link>
        </div>
      </div>
    </div>

    <!-- Main Menu -->
    <transition name="fade">
      <nav
        v-show="showMainMenu"
        class="w-64 bg-white h-full shadow-lg border-l border-gray-300 p-4 flex flex-col absolute left-12 top-0 menu-sidebar"
      >
        <button @click="toggleMainMenu" class="mb-4 text-green-900 font-bold self-end">✕</button>
        <ul class="space-y-4">
          <li>
            <router-link
              to="/"
              class="block px-4 py-2 text-gray-700 hover:bg-light-yellow submenu-item"
              @click="closeAllMenus"
            >
              Main Page
            </router-link>
          </li>
          <li>
            <router-link
              to="/about"
              class="block px-4 py-2 text-gray-700 hover:bg-light-yellow submenu-item"
              @click="closeAllMenus"
            >
              About Vibe Zone
            </router-link>
          </li>
        </ul>
      </nav>
    </transition>

    <!-- Profile Menu -->
    <transition name="fade">
      <nav
        v-show="showProfileMenu"
        class="w-64 bg-white h-full shadow-lg border-l border-gray-300 p-4 flex flex-col absolute left-12 top-0 menu-sidebar"
      >
        <button @click="toggleProfileMenu" class="mb-4 text-green-900 font-bold self-end">✕</button>
        <ul class="space-y-4">
          <UserProfile :username="username" />
          <li>
            <router-link
              to="/change-password"
              class="block px-4 py-2 text-gray-700 hover:bg-light-yellow submenu-item"
              @click="closeAllMenus"
            >
              Change Password
            </router-link>
          </li>
          <li class="-mt-4">
            <button
              class="text-left px-4 py-2 text-green-900 hover:bg-light-yellow submenu-item w-full"
              @click="handleLogout"
            >
              Logout
            </button>
          </li>
        </ul>
      </nav>
    </transition>
  </aside>
</template>
<script setup lang="ts">
import { useNavigation } from '@/composable/navigation/useNavigation'
import UserProfile from '@/components/navigation/UserInfo.vue'

const {
  showMainMenu,
  showProfileMenu,
  username,
  isLoggedIn,
  toggleMainMenu,
  toggleProfileMenu,
  closeAllMenus,
  handleLogout
} = useNavigation()
</script>
