<!-- MobileMenu -->
<template>
  <header
    class="fixed top-0 left-0 right-0 bg-white shadow-md z-50 flex items-center justify-between px-4 py-3 md:hidden"
  >
    <button @click="toggleMainMenu" aria-label="Toggle menu" class="text-green-900 text-2xl">
      <i class="fa-solid fa-bars"></i>
    </button>

    <router-link to="/" class="text-green-900 font-bold text-lg">Vibe Zone</router-link>

    <!-- User Profile Button -->
    <div>
      <div v-if="isLoggedIn" @click="toggleProfileMenu" class="cursor-pointer">
        <div class="w-8 h-8 bg-green-900 rounded-full flex items-center justify-center">
          <i class="fa-solid fa-user text-white"></i>
        </div>
      </div>
      <router-link v-else to="/auth" class="text-green-900 font-semibold">Login</router-link>
    </div>
  </header>

  <!-- Main Menu -->
  <transition name="fade">
    <nav
      v-show="showMainMenu"
      class="fixed top-14 left-0 right-0 bg-white shadow-md border-t border-gray-300 p-4 z-40"
    >
      <ul class="space-y-4">
        <li>
          <router-link
            to="/"
            @click="closeAllMenus"
            class="block px-4 py-2 text-gray-700 rounded hover:bg-light-yellow"
          >
            Main Page
          </router-link>
        </li>
        <li>
          <router-link
            to="/about"
            @click="closeAllMenus"
            class="block px-4 py-2 text-gray-700 rounded hover:bg-light-yellow"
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
      class="fixed top-14 left-0 right-0 bg-white shadow-md border-t border-gray-300 p-4 z-40"
    >
      <ul class="space-y-4">
        <UserProfile :username="username" />
        <li>
          <router-link
            to="/change-password"
            @click="closeAllMenus"
            class="block px-4 py-2 text-gray-700 rounded hover:bg-light-yellow"
          >
            Change Password
          </router-link>
        </li>
        <li>
          <button
            class="w-full text-left px-4 py-2 text-green-900 hover:bg-light-yellow"
            @click="handleLogout"
          >
            Logout
          </button>
        </li>
      </ul>
    </nav>
  </transition>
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
