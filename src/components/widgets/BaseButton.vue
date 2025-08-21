<template>
  <component
    :is="link ? 'router-link' : 'button'"
    :to="to"
    :class="[
      'cursor-pointer rounded-full mr-2 inline-block px-6 py-3 transition duration-200',
      mode === 'flat' ? 'border-none hover:bg-[#edd2ff]' : 'border border-[#c8ddcb]'
    ]"
  >
    <slot></slot>
  </component>
</template>

<script setup lang="ts">
defineProps({
  mode: {
    type: String,
    required: false,
    default: null
  },
  link: {
    type: Boolean,
    required: false,
    default: false
  },
  to: {
    type: String,
    required: false,
    default: '/'
  }
})
</script>
