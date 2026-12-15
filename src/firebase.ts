import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Configuración web pública del proyecto Firebase "ecoapp-jmr".
// Estos valores no son secretos: el acceso real lo controlan las reglas de Firestore (firestore.rules).
const firebaseConfig = {
  apiKey: 'AIzaSyB_7Jl5_1QqjlvYr069Hzchbid1hHWxFgc',
  authDomain: 'ecoapp-jmr.firebaseapp.com',
  projectId: 'ecoapp-jmr',
  storageBucket: 'ecoapp-jmr.firebasestorage.app',
  messagingSenderId: '503112697966',
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });
