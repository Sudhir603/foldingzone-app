import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from 'firebase/app';
// @ts-ignore: missing from Firebase's TypeScript types
import { getAuth, getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { Platform } from 'react-native';

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCPdVBY4zTlrxuWyOIrDkzGj6UVixQjObA",
  authDomain: "foldingzone.firebaseapp.com",
  projectId: "foldingzone",
  storageBucket: "foldingzone.firebasestorage.app",
  messagingSenderId: "406254846712",
  appId: "1:406254846712:web:a751495f4080743d72710d",
  measurementId: "G-VZSMEX9FEZ"
};

const app = initializeApp(firebaseConfig);

export const auth =
  Platform.OS === 'web'
    ? getAuth(app)
    : initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });