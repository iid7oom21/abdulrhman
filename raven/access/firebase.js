// Pinned official modular web SDK. This module is loaded only by an enabled installation.
export { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js'
export {
  getAuth, GoogleAuthProvider, signInWithPopup, signOut, onIdTokenChanged, getIdTokenResult
} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js'
export { getDatabase, ref, onValue, update, increment } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js'
