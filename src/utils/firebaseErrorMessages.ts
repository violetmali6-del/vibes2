// firebaseErrorMessages.ts

export function getFirebaseErrorMessage(code: string): string {
  const errorMap: Record<string, string> = {
    'auth/invalid-email': 'The entered email is not valid.',
    'auth/user-not-found': 'No user found with the provided credentials.',
    'auth/wrong-password': 'The password is incorrect.',
    'auth/email-already-in-use': 'This email is already registered.',
    'auth/weak-password': 'The password must be at least 6 characters long.',
    // Default message
    default: 'An error occurred. Please try again.'
  }

  return errorMap[code] || errorMap.default
}
