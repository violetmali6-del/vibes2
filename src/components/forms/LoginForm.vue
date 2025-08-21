<!-- LoginForm.vue -->
<template>
  <div class="w-full">
    <div
      class="container mx-auto flex flex-col md:flex-row items-start justify-between gap-6 py-6 md:mt-36"
    >
      <div class="md:w-1/2 space-y-6 md:text-tight text-left">
        <h2 class="text-green-900 text-4xl font-bold tracking-left">Find the best area to live!</h2>
        <p class="text-green-900 text-lg">Rate your neighborhood and share your experience.</p>
        <img
          src="/src/assets/images/city.png"
          alt="City illustration"
          class="w-full max-w-xs md:max-w-md"
        />
      </div>

      <div class="md:w-1/2 space-y-6 md:text-tight text-left">
        <div
          class="w-10 h-10 bg-green-900 rounded-full p-2 flex items-center justify-center text-center mx-auto"
        >
          <i class="fa-solid fa-user text-white text-2xl cursor-pointer text-center"></i>
        </div>
        <h1 class="text-4xl font-bold text-dark-green-900 text-center">Welcome Back!</h1>
        <h2 class="text-2xl text-dark-green-900 mt-1 text-center">
          Log in to continue discovering the best neighborhoods.
        </h2>

        <form
          @submit.prevent="submitForm"
          class="bg-light-yellow p-6 w-full max-w-3xl mx-auto mt-12 rounded-lg shadow-lg"
        >
          <div class="mb-4" v-if="props.mode === 'signup'">
            <label for="name" class="block text-gray-700 font-semibold mb-2">Name</label>
            <input
              type="name"
              id="name"
              v-model.trim="name"
              class="w-full border p-2 rounded focus:outline-none focus:ring-2"
              :class="
                nameIsValid
                  ? 'border-gray-300 focus:ring-purple-500'
                  : 'border-red-500 focus:ring-red-500'
              "
              @input="nameTouched = true"
            />
            <p v-if="!nameIsValid && nameTouched" class="text-red-500 text-sm mt-1">
              Please enter a valid name (letters, optional numbers, spaces, hyphens, apostrophes).
            </p>
          </div>
          <div class="mb-4">
            <label for="email" class="block text-gray-700 font-semibold mb-2">E-Mail</label>
            <input
              type="email"
              id="email"
              v-model.trim="email"
              class="w-full border p-2 rounded focus:outline-none focus:ring-2"
              :class="
                emailIsValid
                  ? 'border-gray-300 focus:ring-purple-500'
                  : 'border-red-500 focus:ring-red-500'
              "
              @input="emailTouched = true"
            />
            <p v-if="!emailIsValid && emailTouched" class="text-red-500 text-sm mt-1">
              Invalid email format.
            </p>
          </div>

          <div class="mb-4">
            <label for="password" class="block text-gray-700 font-semibold mb-2">Password</label>
            <input
              type="password"
              id="password"
              v-model.trim="password"
              class="w-full border p-2 rounded focus:outline-none focus:ring-2"
              :class="
                passwordIsValid
                  ? 'border-gray-300 focus:ring-purple-500'
                  : 'border-red-500 focus:ring-red-500'
              "
              @input="passwordTouched = true"
            />
            <p v-if="passwordError && passwordTouched" class="text-red-500 text-sm mt-1">
              {{ passwordError }}
            </p>
          </div>

          <p v-if="!formIsValid" class="text-red-500 mb-4">Please enter a valid information.</p>

          <!-- Buttons -->
          <base-button type="submit" :disabled="isLoading" class="btn btn-purple">
            {{ submitButtonCaption }}
          </base-button>

          <base-button
            type="button"
            mode="flat"
            @click="switchAuthMode"
            :disabled="isLoading"
            class="btn btn-purple"
          >
            {{ switchModeButtonCaption }}
          </base-button>

          <google-button />
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, defineProps, defineEmits, watch } from 'vue'
import BaseButton from '../widgets/BaseButton.vue'
import GoogleButton from '@/components/forms/GoogleButton.vue'

const props = defineProps<{ mode: string; isLoading: boolean }>()
const emit = defineEmits(['submit', 'switchMode'])

const email = ref<string>('')
const name = ref<string>('')
const password = ref<string>('')

const emailTouched = ref(false)
const passwordTouched = ref(false)
const nameTouched = ref(false)

const passwordError = ref<string>('')
const formIsValid = ref<boolean>(true)

const nameRegex = /^(?!\d+$)[a-zA-ZÀ-ÿ0-9\s'-]+$/

const passwordRules = [
  {
    regex: /^[a-zA-Z0-9!@#$%^&*(),.?":{}|<>]{8,}$/,
    message: 'Use a mix of letters, numbers, and symbols.'
  },
  { regex: /[A-Z]/, message: 'One uppercase letter.' },
  { regex: /[a-z]/, message: 'One lowercase letter.' },
  { regex: /[0-9]/, message: 'One number.' }
]

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const emailIsValid = computed(() => !emailTouched.value || emailPattern.test(email.value))

const passwordIsValid = computed(() => {
  if (!passwordTouched.value) return true
  return passwordRules.every((rule) => rule.regex.test(password.value))
})

const nameIsValid = computed(
  () => !nameTouched.value || (name.value.trim().length >= 2 && nameRegex.test(name.value))
)

watch(password, (newValue) => {
  passwordTouched.value = true
  for (const rule of passwordRules) {
    if (!rule.regex.test(newValue)) {
      passwordError.value = rule.message
      return
    }
  }
  passwordError.value = ''
  formIsValid.value = emailIsValid.value && passwordIsValid.value
})

const submitButtonCaption = computed(() => (props.mode === 'login' ? 'Login' : 'Signup'))
const switchModeButtonCaption = computed(() =>
  props.mode === 'login' ? 'you do not have account' : 'Login instead'
)

const submitForm = () => {
  emailTouched.value = true
  passwordTouched.value = true
  nameTouched.value = true

  if (props.mode === 'login') {
    if (!email.value || !password.value) {
      formIsValid.value = false
      return
    }
  } else {
    if (!emailIsValid.value || !passwordIsValid.value || !nameIsValid.value) {
      formIsValid.value = false
      return
    }
  }

  emit('submit', { name: name.value, email: email.value, password: password.value })

  name.value = ''
  email.value = ''
  password.value = ''
  emailTouched.value = false
  passwordTouched.value = false
  nameTouched.value = false
}

const switchAuthMode = () => {
  emit('switchMode')
}
</script>
