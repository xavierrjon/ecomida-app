import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const firebaseConfig = {
  apiKey:
    Constants.expoConfig?.extra?.firebaseApiKey ?? process.env.FIREBASE_API_KEY,
  authDomain:
    Constants.expoConfig?.extra?.firebaseAuthDomain ??
    process.env.FIREBASE_AUTH_DOMAIN,
  projectId:
    Constants.expoConfig?.extra?.firebaseProjectId ??
    process.env.FIREBASE_PROJECT_ID,
  storageBucket:
    Constants.expoConfig?.extra?.firebaseStorageBucket ??
    process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId:
    Constants.expoConfig?.extra?.firebaseMessagingSenderId ??
    process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId:
    Constants.expoConfig?.extra?.firebaseAppId ?? process.env.FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

let auth: any;

if (Platform.OS === 'web') {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { getAuth } = require('firebase/auth');
  auth = getAuth(app);
} else {
  const { initializeAuth, getAuth, getReactNativePersistence } =
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require('firebase/auth');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const AsyncStorageModule = require('@react-native-async-storage/async-storage');
  const AsyncStorage = AsyncStorageModule.default ?? AsyncStorageModule;

  auth =
    typeof getReactNativePersistence === 'function'
      ? initializeAuth(app, {
          persistence: getReactNativePersistence(AsyncStorage),
        })
      : getAuth(app);
}

if (process.env.EXPO_PUBLIC_USE_FIREBASE_EMULATORS === 'true') {
  const authHost =
    process.env.EXPO_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST || '127.0.0.1';
  const authPort = Number(
    process.env.EXPO_PUBLIC_FIREBASE_AUTH_EMULATOR_PORT || 9099,
  );
  const firestoreHost =
    process.env.EXPO_PUBLIC_FIREBASE_FIRESTORE_EMULATOR_HOST || '127.0.0.1';
  const firestorePort = Number(
    process.env.EXPO_PUBLIC_FIREBASE_FIRESTORE_EMULATOR_PORT || 8080,
  );

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { connectAuthEmulator } = require('firebase/auth');
  connectAuthEmulator(auth, `http://${authHost}:${authPort}`, {
    disableWarnings: true,
  });

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { connectFirestoreEmulator } = require('firebase/firestore');
  connectFirestoreEmulator(db, firestoreHost, firestorePort);
}

export { auth };
