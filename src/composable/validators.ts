//  useValidation.ts
export function useValidation(email: string, password: string, name: string, mode: string) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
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

  const emailIsValid = emailPattern.test(email)
  const nameIsValid = name.trim().length >= 2 && nameRegex.test(name)

  let passwordError = ''
  let passwordIsValid = true

  for (const rule of passwordRules) {
    if (!rule.regex.test(password)) {
      passwordError = rule.message
      passwordIsValid = false
      break
    }
  }

  const formIsValid = emailIsValid && passwordIsValid && (mode === 'login' || nameIsValid)

  return {
    emailIsValid,
    passwordIsValid,
    nameIsValid,
    passwordError,
    formIsValid
  }
}
