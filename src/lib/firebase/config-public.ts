/**
 * Twibbon Firebase Configuration (Public)
 * Used for: Events, Twibbon, Public Archives
 * This connects to the public-facing Firebase project (twibbon-bbpjb)
 * 
 * SECURITY NOTE: Variables use NEXT_PUBLIC_ prefix - safe for client-side
 * These credentials have read-only restrictions in Firebase Security Rules
 */

import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';
import { getDatabase, Database } from 'firebase/database';

// Twibbon Firebase Configuration (Public)
const firebasePublicConfig = {
  apiKey: process.env.NEXT_PUBLIC_TWIBBON_FIREBASE_API_KEY || 'AIzaSyAFpGCSDtADBw5_MdDp21a1nmn0YghxjtE',
  authDomain: process.env.NEXT_PUBLIC_TWIBBON_FIREBASE_AUTH_DOMAIN || 'twibbon-bbpjb.firebaseapp.com',
  projectId: process.env.NEXT_PUBLIC_TWIBBON_FIREBASE_PROJECT_ID || 'twibbon-bbpjb',
  storageBucket: process.env.NEXT_PUBLIC_TWIBBON_FIREBASE_STORAGE_BUCKET || 'twibbon-bbpjb.firebasestorage.app',
  messagingSenderId: process.env.NEXT_PUBLIC_TWIBBON_FIREBASE_MESSAGING_SENDER_ID || '594751786451',
  appId: process.env.NEXT_PUBLIC_TWIBBON_FIREBASE_APP_ID || '1:594751786451:web:c2fa0f4c2d58dd3a257326',
  databaseURL: process.env.NEXT_PUBLIC_TWIBBON_FIREBASE_DATABASE_URL || 'https://twibbon-bbpjb-default-rtdb.asia-southeast1.firebasedatabase.app',
};

// Initialize Public Firebase App with unique name
const PUBLIC_APP_NAME = 'sedasa-public';

function initPublicApp(): FirebaseApp {
  const existingApp = getApps().find(app => app.name === PUBLIC_APP_NAME);
  
  if (existingApp) {
    return existingApp;
  }
  
  return initializeApp(firebasePublicConfig, PUBLIC_APP_NAME);
}

// Export initialized instances
export const publicApp: FirebaseApp = initPublicApp();
export const publicDb: Firestore = getFirestore(publicApp);
export const publicStorage: FirebaseStorage = getStorage(publicApp);
export const publicRTDB: Database = getDatabase(publicApp);

// Type exports for consumers
export type { FirebaseApp, Firestore, FirebaseStorage, Database };
