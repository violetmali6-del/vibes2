//firebaseConfig.ts
// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app'
import { getAnalytics } from 'firebase/analytics'
import { getDatabase } from 'firebase/database'
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

const firebaseConfig = {
  apiKey: 'AIzaSyBfqKft0ujgPpUIlPZ4PW4vmJAPtLTgPXI',
  authDomain: 'vibe-zone-multiple-rating.firebaseapp.com',
  databaseURL: 'https://vibe-zone-multiple-rating-default-rtdb.firebaseio.com',
  projectId: 'vibe-zone-multiple-rating',
  storageBucket: 'vibe-zone-multiple-rating.firebasestorage.app',
  messagingSenderId: '1087175654193',
  appId: '1:1087175654193:web:69a859f19c68ce7403ce10'
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)
const analytics = getAnalytics(app)
const database = getDatabase(app)

export { app, analytics, database }
