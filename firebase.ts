import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyB9uLFCkLGZF0-sbrWFVfgYlaYCCKbRAao",
  authDomain: "linecherch.firebaseapp.com",
  projectId: "linecherch",
  storageBucket: "linecherch.firebasestorage.app",
  messagingSenderId: "61114776287",
  appId: "1:61114776287:web:366c28d2dc87e2b7fec76a"
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

export const db = getFirestore(app);
