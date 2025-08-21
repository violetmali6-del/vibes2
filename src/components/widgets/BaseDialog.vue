<!-- BaseDialog.vue -->
<template>
  <teleport to="body">
    <div v-if="show" @click="tryClose" class="fixed inset-0 bg-black/30 backdrop-blur-sm z-40" />

    <transition
      name="fade"
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="opacity-0 scale-95"
      enter-to-class="opacity-100 scale-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="opacity-100 scale-100"
      leave-to-class="opacity-0 scale-95"
    >
      <div
        v-if="show"
        class="fixed top-1/2 left-1/2 z-50 w-full max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white ring-1 ring-black/10"
      >
        <header
          class="flex items-center justify-between px-6 py-4"
          style="background-color: #aacebc"
        >
          <slot name="header">
            <h2 class="text-lg font-bold text-gray-800">{{ title }}</h2>
          </slot>
          <button @click="tryClose" class="text-gray-600 hover:text-black text-xl font-bold">
            &times;
          </button>
        </header>

        <section class="px-6 py-5 text-gray-700">
          <slot />
        </section>

        <menu v-if="!fixed" class="px-6 py-4 text-right bg-white">
          <slot name="actions">
            <BaseButton @click="tryClose">Close</BaseButton>
          </slot>
        </menu>
      </div>
    </transition>
  </teleport>
</template>

<script setup lang="ts">
import BaseButton from './BaseButton.vue'

const props = defineProps({
  show: { type: Boolean, required: true },
  title: { type: String, default: '' },
  fixed: { type: Boolean, default: false }
})

const emit = defineEmits(['close'])

const tryClose = () => {
  if (!props.fixed) emit('close')
}
</script>
