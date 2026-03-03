/**
 * Firebase SEDASA Configuration
 * Used for: SEDASA User Accounts, Website Storage, User Data
 * This connects to the SEDASA dedicated Firebase project
 */

import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';
import { getAuth, Auth } from 'firebase/auth';
import { getDatabase, Database } from 'firebase/database';

// SEDASA Firebase Configuration
const firebaseSedasaConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_SEDASA_API_KEY || 'AIzaSyC3ZET5XhAhk4uj8eSz5GIFhumO3tKu0U4',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_SEDASA_AUTH_DOMAIN || 'sedasa-bbpjb.firebaseapp.com',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_SEDASA_PROJECT_ID || 'sedasa-bbpjb',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_SEDASA_STORAGE_BUCKET || 'sedasa-bbpjb.firebasestorage.app',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_SEDASA_MESSAGING_SENDER_ID || '242713745603',
  appId: process.env.NEXT_PUBLIC_FIREBASE_SEDASA_APP_ID || '1:242713745603:web:dd33be43c350d671046a76',
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_SEDASA_DATABASE_URL || 'https://sedasa-bbpjb-default-rtdb.asia-southeast1.firebasedatabase.app',
};

// Initialize SEDASA Firebase App with unique name
const SEDASA_APP_NAME = 'sedasa-accounts';

function initSedasaApp(): FirebaseApp {
  const existingApp = getApps().find(app => app.name === SEDASA_APP_NAME);
  
  if (existingApp) {
    return existingApp;
  }
  
  return initializeApp(firebaseSedasaConfig, SEDASA_APP_NAME);
}

// Export initialized instances
export const sedasaApp: FirebaseApp = initSedasaApp();
export const sedasaDb: Firestore = getFirestore(sedasaApp);
export const sedasaStorage: FirebaseStorage = getStorage(sedasaApp);
export const sedasaAuth: Auth = getAuth(sedasaApp);
export const sedasaRTDB: Database = getDatabase(sedasaApp);

// Type exports for consumers
export type { FirebaseApp, Firestore, FirebaseStorage, Auth, Database };
