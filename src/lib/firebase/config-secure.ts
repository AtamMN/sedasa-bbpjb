/**
 * Firebase Secure Configuration
 * Used for: Finance, Employee Data, Internship Records
 * This connects to a separate, secured Firebase project
 */

import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';
import { getAuth, Auth } from 'firebase/auth';

// Secure Firebase Configuration
// Replace these with your actual secure Firebase project credentials
const firebaseSecureConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_SECURE_API_KEY || 'your-secure-api-key',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_SECURE_AUTH_DOMAIN || 'your-secure-project.firebaseapp.com',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_SECURE_PROJECT_ID || 'your-secure-project-id',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_SECURE_STORAGE_BUCKET || 'your-secure-project.appspot.com',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_SECURE_MESSAGING_SENDER_ID || 'your-secure-sender-id',
  appId: process.env.NEXT_PUBLIC_FIREBASE_SECURE_APP_ID || 'your-secure-app-id',
};

// Initialize Secure Firebase App with unique name
const SECURE_APP_NAME = 'sedasa-secure';

function initSecureApp(): FirebaseApp {
  const existingApp = getApps().find(app => app.name === SECURE_APP_NAME);
  
  if (existingApp) {
    return existingApp;
  }
  
  return initializeApp(firebaseSecureConfig, SECURE_APP_NAME);
}

// Export initialized instances
export const secureApp: FirebaseApp = initSecureApp();
export const secureDb: Firestore = getFirestore(secureApp);
export const secureStorage: FirebaseStorage = getStorage(secureApp);
export const secureAuth: Auth = getAuth(secureApp);

// Type exports for consumers
export type { FirebaseApp, Firestore, FirebaseStorage, Auth };
